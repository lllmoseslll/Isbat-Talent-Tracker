import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { sendSuccess } from '../utils/ApiResponse';
import { NotFoundError, ForbiddenError } from '../utils/ApiError';
import { generateRecommendations } from '../services/recommendation.service';

export async function getOnboardingAssessments(_req: AuthRequest, res: Response): Promise<void> {
  const assessments = await prisma.assessment.findMany({
    where: { isActive: true },
    select: {
      id: true, title: true, slug: true, description: true,
      type: true, totalQuestions: true, estimatedDuration: true, instructions: true,
      questions: { orderBy: { order: 'asc' }, include: { options: true } },
    },
    orderBy: { createdAt: 'asc' },
  });
  sendSuccess(res, assessments);
}

export async function getOnboardingStatus(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: req.user!.userId },
    select: { onboardingCompleted: true, onboardingCompletedAt: true, profileCompleteness: true },
  });
  if (!profile) throw new NotFoundError('Profile not found');
  sendSuccess(res, profile);
}

export async function completeOnboarding(req: AuthRequest, res: Response): Promise<void> {
  if (req.user!.role !== 'student') throw new ForbiddenError('Only students complete onboarding');

  const { profileData } = req.body as {
    profileData: {
      bio?: string;
      interests?: string[];
      careerGoals?: string[];
      preferredCareerFields?: string[];
      institution?: string;
      gradeLevel?: string;
    };
  };

  const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
  if (!profile) throw new NotFoundError('Profile not found');

  const { bio, interests, careerGoals, preferredCareerFields, institution, gradeLevel } = profileData ?? {};

  // Update profile with onboarding data
  await prisma.studentProfile.update({
    where: { userId: req.user!.userId },
    data: {
      ...(bio !== undefined && { bio }),
      ...(interests !== undefined && { interests }),
      ...(careerGoals !== undefined && { careerGoals }),
      ...(preferredCareerFields !== undefined && { preferredCareerFields }),
      ...(institution !== undefined && { institution }),
      ...(gradeLevel !== undefined && { gradeLevel }),
      onboardingCompleted: true,
      onboardingCompletedAt: new Date(),
    },
  });

  // Generate AI recommendations based on completed assessments
  try {
    await generateRecommendations(req.user!.userId);
  } catch {
    // Non-fatal — student still proceeds to dashboard
  }

  sendSuccess(res, { onboardingCompleted: true }, 'Onboarding completed successfully');
}
