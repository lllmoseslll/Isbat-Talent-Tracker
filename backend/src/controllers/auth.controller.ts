import { Request, Response } from 'express';
import * as authService from '../services/auth.service';
import { sendSuccess } from '../utils/ApiResponse';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/database';

export async function register(req: Request, res: Response): Promise<void> {
  const result = await authService.registerUser(req.body);
  sendSuccess(res, result, 'Registration successful. Welcome to TalentTracker!', 201);
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;
  const result = await authService.loginUser(email, password);
  sendSuccess(res, result, 'Login successful');
}

export async function refreshToken(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body;
  const tokens = await authService.refreshTokens(refreshToken);
  sendSuccess(res, tokens, 'Tokens refreshed');
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
  const { refreshToken } = req.body;
  await authService.logoutUser(req.user!.userId, refreshToken);
  sendSuccess(res, null, 'Logged out successfully');
}

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const { token } = req.query as { token: string };
  await authService.verifyEmail(token);
  sendSuccess(res, null, 'Email verified successfully');
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  await authService.forgotPassword(req.body.email);
  sendSuccess(res, null, 'If that email exists, a reset link has been sent.');
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token } = req.query as { token: string };
  await authService.resetPassword(token, req.body.password);
  sendSuccess(res, null, 'Password reset successful');
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      phone: true,
      isEmailVerified: true,
      isActive: true,
      lastLogin: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  sendSuccess(res, user);
}
