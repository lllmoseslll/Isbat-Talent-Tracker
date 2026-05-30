import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/database';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { UnauthorizedError, ConflictError, ValidationError } from '../utils/ApiError';
import { sendEmail } from './email.service';
import { generateWelcomeMessage } from './ai.service';
import { env } from '../config/env';
import { User } from '@prisma/client';

interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: 'student' | 'counselor';
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface AuthResult {
  user: Omit<User, 'password' | 'emailVerificationToken' | 'emailVerificationExpires' | 'passwordResetToken' | 'passwordResetExpires'>;
  tokens: TokenPair;
}

function buildTokens(user: User): TokenPair {
  const payload = { userId: user.id, role: user.role, email: user.email };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

function safeUser(user: User) {
  const { password, emailVerificationToken, emailVerificationExpires, passwordResetToken, passwordResetExpires, ...safe } = user;
  return safe;
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new ConflictError('Email already registered');

  const hashedPassword = await bcrypt.hash(input.password, 12);
  const role = input.role ?? 'student';

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        password: hashedPassword,
        role,
        isEmailVerified: true,
      },
    });

    if (newUser.role === 'student') {
      await tx.studentProfile.create({ data: { userId: newUser.id } });
    }

    return newUser;
  });

  const nextStepByRole: Record<string, string> = {
    student:   'Head to your dashboard to complete your profile and take the onboarding assessments — the more you share, the better your career recommendations will be.',
    counselor: 'Log into your dashboard to review student profiles and start providing guidance.',
    admin:     'Log into the admin panel to manage the platform.',
  };

  generateWelcomeMessage(user.firstName, role)
    .then((aiMessage) =>
      sendEmail({
        to: user.email,
        subject: `Welcome to TalentTracker, ${user.firstName}!`,
        template: 'welcome',
        context: {
          name: user.firstName,
          aiMessage,
          nextStep: nextStepByRole[role] ?? nextStepByRole.student,
        },
      })
    )
    .catch(() => {});

  const tokens = buildTokens(user);
  await prisma.refreshToken.create({ data: { token: tokens.refreshToken, userId: user.id } });

  return { user: safeUser(user), tokens };
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email, isActive: true } });
  if (!user) throw new UnauthorizedError('Invalid email or password');

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw new UnauthorizedError('Invalid email or password');

  const tokens = buildTokens(user);

  await prisma.$transaction(async (tx) => {
    await tx.refreshToken.create({ data: { token: tokens.refreshToken, userId: user.id } });
    await tx.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });

    // Keep at most 5 refresh tokens per user — fetch AFTER insert so the new one is included
    const keep = await tx.refreshToken.findMany({
      where:   { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take:    5,
      select:  { id: true },
    });
    await tx.refreshToken.deleteMany({
      where: { userId: user.id, id: { notIn: keep.map((t) => t.id) } },
    });
  });

  return { user: safeUser(user), tokens };
}

export async function refreshTokens(token: string): Promise<TokenPair> {
  const payload = verifyRefreshToken(token);
  const stored = await prisma.refreshToken.findUnique({ where: { token } });

  if (!stored || stored.userId !== payload.userId) {
    await prisma.refreshToken.deleteMany({ where: { userId: payload.userId } });
    throw new UnauthorizedError('Refresh token reuse detected — all sessions revoked');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId, isActive: true } });
  if (!user) throw new UnauthorizedError('User not found');

  const newTokens = buildTokens(user);
  await prisma.$transaction([
    prisma.refreshToken.delete({ where: { token } }),
    prisma.refreshToken.create({ data: { token: newTokens.refreshToken, userId: user.id } }),
  ]);

  return newTokens;
}

export async function logoutUser(userId: string, refreshToken: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { userId, token: refreshToken } });
}

export async function verifyEmail(token: string): Promise<void> {
  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await prisma.user.findFirst({
    where: {
      emailVerificationToken: hashed,
      emailVerificationExpires: { gt: new Date() },
    },
  });

  if (!user) throw new ValidationError('Invalid or expired verification token');

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null,
    },
  });
}

export async function forgotPassword(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;

  const resetToken = crypto.randomBytes(32).toString('hex');
  const hashed = crypto.createHash('sha256').update(resetToken).digest('hex');

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetToken: hashed,
      passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000),
    },
  });

  sendEmail({
    to: user.email,
    subject: 'Reset your password - TalentTracker',
    template: 'password-reset',
    context: {
      name: user.firstName,
      resetUrl: `${env.CLIENT_URL}/auth/reset-password?token=${resetToken}`,
    },
  }).catch(() => {});
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: hashed,
      passwordResetExpires: { gt: new Date() },
    },
  });

  if (!user) throw new ValidationError('Invalid or expired reset token');

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    }),
    prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
  ]);
}
