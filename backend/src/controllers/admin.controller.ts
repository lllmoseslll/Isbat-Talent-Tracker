import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated, buildPaginationMeta } from '../utils/ApiResponse';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/ApiError';

const USER_SELECT = {
  id: true, firstName: true, lastName: true, email: true,
  role: true, isActive: true, isEmailVerified: true,
  lastLogin: true, createdAt: true, updatedAt: true,
};

// GET /admin/users
export async function getUsers(req: AuthRequest, res: Response): Promise<void> {
  const page  = parseInt(req.query.page  as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const role  = req.query.role   as string | undefined;
  const search= req.query.search as string | undefined;
  const skip  = (page - 1) * limit;

  const where = {
    ...(role ? { role: role as never } : {}),
    ...(search ? {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' as const } },
        { lastName:  { contains: search, mode: 'insensitive' as const } },
        { email:     { contains: search, mode: 'insensitive' as const } },
      ],
    } : {}),
  };

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({ where, select: USER_SELECT, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.user.count({ where }),
  ]);

  sendPaginated(res, users, buildPaginationMeta(page, limit, total));
}

// POST /admin/users — create student or counselor account
export async function createUser(req: AuthRequest, res: Response): Promise<void> {
  const { firstName, lastName, email, password, role } = req.body;

  if (!['student', 'counselor', 'admin'].includes(role)) {
    throw new BadRequestError('Role must be student, counselor, or admin');
  }
  if (!password || password.length < 8) {
    throw new BadRequestError('Password must be at least 8 characters');
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new BadRequestError('Email already in use');

  const hashed = await bcrypt.hash(password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({
      data: { firstName, lastName, email, password: hashed, role, isEmailVerified: true, isActive: true },
      select: USER_SELECT,
    });
    if (role === 'student') {
      await tx.studentProfile.create({
        data: { userId: u.id, interests: [], careerGoals: [], preferredCareerFields: [] },
      });
    }
    return u;
  });

  sendSuccess(res, user, 'Account created successfully', 201);
}

// PATCH /admin/users/:id — update name / email
export async function updateUser(req: AuthRequest, res: Response): Promise<void> {
  const { firstName, lastName, email } = req.body;

  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new NotFoundError('User not found');

  if (email && email !== user.email) {
    const conflict = await prisma.user.findUnique({ where: { email } });
    if (conflict) throw new BadRequestError('Email already in use');
  }

  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data: {
      ...(firstName ? { firstName } : {}),
      ...(lastName  ? { lastName  } : {}),
      ...(email     ? { email     } : {}),
    },
    select: USER_SELECT,
  });

  sendSuccess(res, updated, 'User updated');
}

// DELETE /admin/users/:id
export async function deleteUser(req: AuthRequest, res: Response): Promise<void> {
  if (req.params.id === req.user!.userId) throw new ForbiddenError('Cannot delete your own account');

  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new NotFoundError('User not found');

  await prisma.user.delete({ where: { id: req.params.id } });
  sendSuccess(res, null, 'User deleted');
}

// POST /admin/users/:id/reset-password
export async function resetPassword(req: AuthRequest, res: Response): Promise<void> {
  const newPass = req.body.newPassword || 'Reset@1234';
  if (newPass.length < 8) throw new BadRequestError('Password must be at least 8 characters');

  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new NotFoundError('User not found');

  const hashed = await bcrypt.hash(newPass, 12);
  await prisma.user.update({ where: { id: req.params.id }, data: { password: hashed } });

  sendSuccess(res, { temporaryPassword: newPass }, 'Password reset successfully');
}

// POST /admin/users/:id/toggle-status — suspend / activate
export async function toggleStatus(req: AuthRequest, res: Response): Promise<void> {
  if (req.params.id === req.user!.userId) throw new ForbiddenError('Cannot change your own status');

  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) throw new NotFoundError('User not found');

  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data:  { isActive: !user.isActive },
    select: USER_SELECT,
  });

  sendSuccess(res, updated, updated.isActive ? 'Account activated' : 'Account suspended');
}

// GET /admin/counselors — for dropdowns
export async function getCounselors(_req: AuthRequest, res: Response): Promise<void> {
  const counselors = await prisma.user.findMany({
    where:   { role: 'counselor', isActive: true },
    select:  { id: true, firstName: true, lastName: true, email: true },
    orderBy: { firstName: 'asc' },
  });
  sendSuccess(res, counselors);
}

// PATCH /admin/students/:profileId/counselor — reassign counselor
export async function reassignCounselor(req: AuthRequest, res: Response): Promise<void> {
  const { counselorId } = req.body;

  const profile = await prisma.studentProfile.findUnique({ where: { id: req.params.profileId } });
  if (!profile) throw new NotFoundError('Student profile not found');

  if (counselorId) {
    const counselor = await prisma.user.findUnique({ where: { id: counselorId, role: 'counselor' } });
    if (!counselor) throw new BadRequestError('Counselor not found');
  }

  const updated = await prisma.studentProfile.update({
    where: { id: req.params.profileId },
    data:  { counselorId: counselorId ?? null },
  });

  sendSuccess(res, updated, 'Counselor assignment updated');
}

// GET /admin/all-students — full student list for admin (not filtered by counselor)
export async function getAllStudents(req: AuthRequest, res: Response): Promise<void> {
  const page   = parseInt(req.query.page   as string) || 1;
  const limit  = parseInt(req.query.limit  as string) || 20;
  const search = req.query.search as string | undefined;
  const skip   = (page - 1) * limit;

  const userWhere = {
    role: 'student' as const, isActive: true,
    ...(search ? {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' as const } },
        { lastName:  { contains: search, mode: 'insensitive' as const } },
        { email:     { contains: search, mode: 'insensitive' as const } },
      ],
    } : {}),
  };

  const [students, total] = await prisma.$transaction([
    prisma.studentProfile.findMany({
      where: { user: userWhere },
      select: {
        id: true, profileCompleteness: true, institution: true, gradeLevel: true,
        onboardingCompleted: true, interests: true, createdAt: true,
        user: { select: { id: true, firstName: true, lastName: true, email: true, createdAt: true, lastLogin: true } },
        _count: { select: { skills: true, certifications: true, academicRecords: true } },
        counselor: { select: { id: true, firstName: true, lastName: true } },
      },
      skip, take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.studentProfile.count({ where: { user: userWhere } }),
  ]);

  sendPaginated(res, students, buildPaginationMeta(page, limit, total));
}
