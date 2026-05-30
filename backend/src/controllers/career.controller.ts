import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated, buildPaginationMeta } from '../utils/ApiResponse';
import { NotFoundError } from '../utils/ApiError';
import { generateRecommendations } from '../services/recommendation.service';

export async function getCareers(req: Request, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 12;
  const industry = req.query.industry as string | undefined;
  const search = req.query.search as string | undefined;
  const outlook = req.query.outlook as string | undefined;
  const skip = (page - 1) * limit;

  const where = {
    isActive: true,
    ...(industry ? { industry } : {}),
    ...(outlook ? { jobOutlook: outlook as never } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
            { industry: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [careers, total] = await prisma.$transaction([
    prisma.career.findMany({
      where,
      select: {
        id: true, title: true, slug: true, description: true, industry: true,
        salaryMin: true, salaryMax: true, currency: true, salaryPeriod: true,
        jobOutlook: true, educationLevel: true, requiredSkills: true,
        tags: true, viewCount: true, createdAt: true,
      },
      skip,
      take: limit,
      orderBy: { viewCount: 'desc' },
    }),
    prisma.career.count({ where }),
  ]);

  sendPaginated(res, careers, buildPaginationMeta(page, limit, total));
}

export async function getCareerBySlug(req: Request, res: Response): Promise<void> {
  const career = await prisma.career.findUnique({
    where: { slug: req.params.slug, isActive: true },
    include: {
      pathways: { orderBy: { id: 'asc' } },
      relatedCareers: {
        select: { id: true, title: true, slug: true, industry: true },
        where: { isActive: true },
      },
    },
  });

  if (!career) throw new NotFoundError('Career not found');

  await prisma.career.update({ where: { id: career.id }, data: { viewCount: { increment: 1 } } });

  sendSuccess(res, career);
}

export async function getCareerIndustries(_req: Request, res: Response): Promise<void> {
  const result = await prisma.career.groupBy({
    by: ['industry'],
    where: { isActive: true },
    _count: { industry: true },
    orderBy: { _count: { industry: 'desc' } },
  });
  sendSuccess(res, result.map((r) => r.industry));
}

export async function getMyRecommendations(req: AuthRequest, res: Response): Promise<void> {
  let recommendation = await prisma.recommendation.findFirst({
    where: { studentId: req.user!.userId, isLatest: true },
  });

  if (!recommendation) {
    await generateRecommendations(req.user!.userId);
    recommendation = await prisma.recommendation.findFirst({
      where: { studentId: req.user!.userId, isLatest: true },
    });
  }

  sendSuccess(res, recommendation);
}

export async function regenerateRecommendations(req: AuthRequest, res: Response): Promise<void> {
  await generateRecommendations(req.user!.userId);
  const recommendation = await prisma.recommendation.findFirst({
    where: { studentId: req.user!.userId, isLatest: true },
  });
  sendSuccess(res, recommendation, 'Recommendations regenerated');
}

export async function createCareer(req: AuthRequest, res: Response): Promise<void> {
  const { pathways, relatedCareerIds, ...rest } = req.body;
  const career = await prisma.career.create({
    data: {
      ...rest,
      pathways: pathways ? { create: pathways } : undefined,
      relatedCareers: relatedCareerIds ? { connect: relatedCareerIds.map((id: string) => ({ id })) } : undefined,
    },
    include: { pathways: true },
  });
  sendSuccess(res, career, 'Career created', 201);
}

export async function updateCareer(req: AuthRequest, res: Response): Promise<void> {
  const { pathways, ...rest } = req.body;
  const career = await prisma.career.update({
    where: { slug: req.params.slug },
    data: rest,
    include: { pathways: true },
  });
  sendSuccess(res, career, 'Career updated');
}

export async function deleteCareer(req: AuthRequest, res: Response): Promise<void> {
  await prisma.career.update({ where: { slug: req.params.slug }, data: { isActive: false } });
  sendSuccess(res, null, 'Career deactivated');
}

export async function getRecommendationHistory(req: AuthRequest, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const [recommendations, total] = await prisma.$transaction([
    prisma.recommendation.findMany({
      where: { studentId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.recommendation.count({ where: { studentId: req.user!.userId } }),
  ]);

  sendPaginated(res, recommendations, buildPaginationMeta(page, limit, total));
}
