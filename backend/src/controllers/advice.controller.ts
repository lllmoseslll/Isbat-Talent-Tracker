import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated, buildPaginationMeta } from '../utils/ApiResponse';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/ApiError';

const adviceSelect = {
  id: true, title: true, content: true, category: true,
  isPublic: true, contactEmail: true, contactPhone: true, contactOffice: true,
  createdAt: true, updatedAt: true,
  counselor: { select: { id: true, firstName: true, lastName: true, email: true } },
  student: { select: { id: true, firstName: true, lastName: true } },
  ratings: { select: { userId: true, rating: true } },
};

// Counselor: create advice post
export async function createAdvice(req: AuthRequest, res: Response): Promise<void> {
  const { title, content, category, isPublic, studentId, contactEmail, contactPhone, contactOffice } = req.body;

  if (studentId) {
    const student = await prisma.user.findUnique({ where: { id: studentId, role: 'student' } });
    if (!student) throw new NotFoundError('Student not found');
  }

  const advice = await prisma.$transaction(async (tx) => {
    const adv = await tx.counselorAdvice.create({
      data: {
        counselorId: req.user!.userId,
        title,
        content,
        category: category ?? 'general',
        isPublic: isPublic ?? true,
        studentId: studentId ?? null,
        contactEmail: contactEmail ?? null,
        contactPhone: contactPhone ?? null,
        contactOffice: contactOffice ?? null,
      },
      select: adviceSelect,
    });

    // Automatically assign counselor to student if advice is specifically for them
    if (studentId) {
      await tx.studentProfile.updateMany({
        where: { userId: studentId },
        data: { counselorId: req.user!.userId },
      });
    }

    return adv;
  });

  sendSuccess(res, advice, 'Advice posted successfully', 201);
}

// Counselor: get own advice posts
export async function getMyCounselorAdvice(req: AuthRequest, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;

  const [advices, total] = await prisma.$transaction([
    prisma.counselorAdvice.findMany({
      where: { counselorId: req.user!.userId },
      select: adviceSelect,
      orderBy: { createdAt: 'desc' },
      skip, take: limit,
    }),
    prisma.counselorAdvice.count({ where: { counselorId: req.user!.userId } }),
  ]);

  sendPaginated(res, advices, buildPaginationMeta(page, limit, total));
}

// Counselor: update advice
export async function updateAdvice(req: AuthRequest, res: Response): Promise<void> {
  const advice = await prisma.counselorAdvice.findUnique({ where: { id: req.params.id } });
  if (!advice) throw new NotFoundError('Advice not found');
  if (advice.counselorId !== req.user!.userId) throw new ForbiddenError('Cannot edit another counselor\'s post');

  const updated = await prisma.counselorAdvice.update({
    where: { id: req.params.id },
    data: {
      title: req.body.title,
      content: req.body.content,
      category: req.body.category,
      isPublic: req.body.isPublic,
      contactEmail: req.body.contactEmail,
      contactPhone: req.body.contactPhone,
      contactOffice: req.body.contactOffice,
    },
    select: adviceSelect,
  });

  sendSuccess(res, updated, 'Advice updated');
}

// Counselor: delete advice
export async function deleteAdvice(req: AuthRequest, res: Response): Promise<void> {
  const advice = await prisma.counselorAdvice.findUnique({ where: { id: req.params.id } });
  if (!advice) throw new NotFoundError('Advice not found');
  if (advice.counselorId !== req.user!.userId && req.user!.role !== 'admin') throw new ForbiddenError();

  await prisma.counselorAdvice.delete({ where: { id: req.params.id } });
  sendSuccess(res, null, 'Advice deleted');
}

// Student: view advice (from assigned counselor + public advice)
export async function getStudentAdvice(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: req.user!.userId },
    select: { counselorId: true },
  });

  const where = profile?.counselorId
    ? {
        OR: [
          { isPublic: true },
          { studentId: req.user!.userId },
          { counselorId: profile.counselorId },
        ],
      }
    : {
        OR: [
          { isPublic: true },
          { studentId: req.user!.userId },
        ],
      };

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const skip = (page - 1) * limit;

  const [advices, total] = await prisma.$transaction([
    prisma.counselorAdvice.findMany({
      where,
      select: adviceSelect,
      orderBy: { createdAt: 'desc' },
      skip, take: limit,
    }),
    prisma.counselorAdvice.count({ where }),
  ]);

  sendPaginated(res, advices, buildPaginationMeta(page, limit, total));
}

// Student/Admin: rate a piece of advice (1-5 stars)
export async function rateAdvice(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { rating } = req.body;

  if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
    throw new BadRequestError('Rating must be a number between 1 and 5');
  }

  const advice = await prisma.counselorAdvice.findUnique({ where: { id } });
  if (!advice) throw new NotFoundError('Advice not found');

  const saved = await prisma.adviceRating.upsert({
    where: { adviceId_userId: { adviceId: id, userId: req.user!.userId } },
    create: { adviceId: id, userId: req.user!.userId, rating: Math.round(rating) },
    update: { rating: Math.round(rating) },
  });

  sendSuccess(res, saved, 'Rating saved');
}

// Counselor/Admin: get list of students
export async function getStudentsList(req: AuthRequest, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const search = req.query.search as string | undefined;
  const skip = (page - 1) * limit;

  const counselorFilter = req.user!.role === 'counselor' ? { counselorId: req.user!.userId } : {};
  const userWhere = {
    role: 'student' as const, isActive: true,
    ...(search ? {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' as const } },
        { lastName: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } },
      ],
    } : {}),
  };

  const [students, total] = await prisma.$transaction([
    prisma.studentProfile.findMany({
      where: { ...counselorFilter, user: userWhere },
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
    prisma.studentProfile.count({ where: { ...counselorFilter, user: userWhere } }),
  ]);

  sendPaginated(res, students, buildPaginationMeta(page, limit, total));
}
