import { Response } from 'express';
import { Prisma } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated, buildPaginationMeta } from '../utils/ApiResponse';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/ApiError';

// ── Student: select careers of interest ──────────────────────────────────────

export async function selectCareers(req: AuthRequest, res: Response): Promise<void> {
  const { recommendationId } = req.params;
  const { selectedCareers, note } = req.body;

  if (!Array.isArray(selectedCareers) || selectedCareers.length === 0) {
    throw new BadRequestError('At least one career must be selected');
  }

  const recommendation = await prisma.recommendation.findUnique({
    where: { id: recommendationId },
  });
  if (!recommendation) throw new NotFoundError('Recommendation not found');
  if (recommendation.studentId !== req.user!.userId) throw new ForbiddenError();

  const existing = await prisma.recommendationSelection.findFirst({
    where: { recommendationId, studentId: req.user!.userId },
  });

  const selection = existing
    ? await prisma.recommendationSelection.update({
        where: { id: existing.id },
        data: { selectedCareers, note: note ?? null },
        include: { reviews: { select: { id: true, status: true, createdAt: true } } },
      })
    : await prisma.recommendationSelection.create({
        data: {
          recommendationId,
          studentId: req.user!.userId,
          selectedCareers,
          note: note ?? null,
        },
        include: { reviews: { select: { id: true, status: true, createdAt: true } } },
      });

  sendSuccess(res, selection, 'Career selections saved', existing ? 200 : 201);
}

export async function getMySelection(req: AuthRequest, res: Response): Promise<void> {
  const { recommendationId } = req.params;

  const selection = await prisma.recommendationSelection.findFirst({
    where: { recommendationId, studentId: req.user!.userId },
    include: {
      reviews: {
        select: {
          id: true, status: true, feedback: true, expandedAdvice: true,
          modifiedCareers: true, planOutline: true, createdAt: true,
          studentRating: true, studentFeedback: true, ratedAt: true,
          counselor: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  sendSuccess(res, selection ?? null);
}

// Student: get their active career plan
export async function getMyCareerPlan(req: AuthRequest, res: Response): Promise<void> {
  const plan = await prisma.careerPlan.findFirst({
    where: { studentId: req.user!.userId, status: { not: 'draft' } },
    include: {
      review: {
        select: {
          id: true, status: true, feedback: true, expandedAdvice: true,
          studentRating: true, studentFeedback: true, ratedAt: true,
          counselor: { select: { id: true, firstName: true, lastName: true } },
          selection: {
            select: {
              recommendation: { select: { version: true, generatedAt: true } },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  sendSuccess(res, plan ?? null);
}

// Student: rate their counselor after plan is received
export async function rateCounselor(req: AuthRequest, res: Response): Promise<void> {
  const { reviewId } = req.params;
  const { rating, feedback } = req.body;

  if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
    throw new BadRequestError('Rating must be a number between 1 and 5');
  }

  const review = await prisma.counselorReview.findUnique({
    where: { id: reviewId },
  });
  if (!review) throw new NotFoundError('Review not found');
  if (review.studentId !== req.user!.userId) throw new ForbiddenError('Cannot rate a review that is not yours');
  if (review.studentRating !== null) throw new BadRequestError('You have already rated this counselor');

  const updated = await prisma.counselorReview.update({
    where: { id: reviewId },
    data: {
      studentRating: Math.round(rating),
      studentFeedback: feedback?.trim() ?? null,
      ratedAt: new Date(),
    },
    include: {
      counselor: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  sendSuccess(res, updated, 'Rating submitted — thank you for your feedback!');
}

// ── Counselor: open queue — any counselor sees ALL submissions ────────────────

export async function getPendingReviews(req: AuthRequest, res: Response): Promise<void> {
  const page   = parseInt(req.query.page   as string) || 1;
  const limit  = parseInt(req.query.limit  as string) || 20;
  const skip   = (page - 1) * limit;
  const status = req.query.status as string | undefined;
  const search = req.query.search as string | undefined;

  const where: Prisma.RecommendationSelectionWhereInput = {};

  if (status === 'pending') {
    where.reviews = { none: {} };
  } else if (status === 'reviewed') {
    where.reviews = { some: {} };
  }

  if (search) {
    where.student = {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName:  { contains: search, mode: 'insensitive' } },
        { email:     { contains: search, mode: 'insensitive' } },
      ],
    };
  }

  const [selections, total] = await prisma.$transaction([
    prisma.recommendationSelection.findMany({
      where,
      include: {
        student: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        recommendation: {
          select: {
            id: true, version: true, generatedAt: true,
            strengthAreas: true, overallInsights: true,
          },
        },
        reviews: {
          select: { id: true, status: true, counselorId: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.recommendationSelection.count({ where }),
  ]);

  sendPaginated(res, selections, buildPaginationMeta(page, limit, total));
}

export async function getSelectionDetail(req: AuthRequest, res: Response): Promise<void> {
  const selection = await prisma.recommendationSelection.findUnique({
    where: { id: req.params.selectionId },
    include: {
      student: {
        select: {
          id: true, firstName: true, lastName: true, email: true,
          studentProfile: {
            include: {
              skills: { orderBy: { createdAt: 'desc' }, take: 20 },
              academicRecords: { orderBy: { year: 'desc' }, take: 10 },
              certifications: { orderBy: { createdAt: 'desc' }, take: 10 },
              activities:     { orderBy: { startDate: 'desc' }, take: 10 },
            },
          },
        },
      },
      recommendation: {
        select: {
          id: true, version: true, generatedAt: true, careerMatches: true,
          overallInsights: true, strengthAreas: true, developmentAreas: true,
        },
      },
      reviews: {
        include: {
          counselor: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!selection) throw new NotFoundError('Selection not found');

  sendSuccess(res, selection);
}

export async function submitReview(req: AuthRequest, res: Response): Promise<void> {
  const { selectionId } = req.params;
  const { status, feedback, modifiedCareers, expandedAdvice, planOutline } = req.body;

  if (!['approved', 'modified', 'expanded'].includes(status)) {
    throw new BadRequestError('Status must be approved, modified, or expanded');
  }
  if (!feedback?.trim()) throw new BadRequestError('Feedback is required');

  const selection = await prisma.recommendationSelection.findUnique({
    where: { id: selectionId },
    select: { id: true, studentId: true, selectedCareers: true },
  });
  if (!selection) throw new NotFoundError('Selection not found');

  const alreadyReviewed = await prisma.counselorReview.findFirst({
    where: { selectionId, counselorId: req.user!.userId },
  });
  if (alreadyReviewed) throw new BadRequestError('You have already reviewed this selection');

  const review = await prisma.$transaction(async (tx) => {
    const rev = await tx.counselorReview.create({
      data: {
        selectionId,
        counselorId: req.user!.userId,
        studentId:   selection.studentId,
        status,
        feedback,
        modifiedCareers: modifiedCareers ?? null,
        expandedAdvice:  expandedAdvice  ?? null,
        planOutline:     planOutline     ?? null,
      },
      include: {
        counselor: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    // Assign this counselor to the student
    await tx.studentProfile.updateMany({
      where: { userId: selection.studentId },
      data:  { counselorId: req.user!.userId },
    });

    const finalCareers = modifiedCareers ?? selection.selectedCareers;
    await tx.careerPlan.create({
      data: {
        studentId:      selection.studentId,
        reviewId:       rev.id,
        title:          `Career Plan — ${new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`,
        targetCareers:  finalCareers as never,
        shortTermGoals: extractGoals(planOutline, 'short'),
        longTermGoals:  extractGoals(planOutline, 'long'),
        actionSteps:    buildActionSteps(expandedAdvice),
        resources:      [],
        timeline:       '12–24 months',
        status:         'active',
      },
    });

    return rev;
  });

  sendSuccess(res, review, 'Review submitted and career plan created', 201);
}

export async function updateReview(req: AuthRequest, res: Response): Promise<void> {
  const review = await prisma.counselorReview.findUnique({
    where: { id: req.params.reviewId },
  });
  if (!review) throw new NotFoundError('Review not found');
  if (review.counselorId !== req.user!.userId) throw new ForbiddenError('Cannot edit another counselor\'s review');

  const { status, feedback, modifiedCareers, expandedAdvice, planOutline } = req.body;

  const updated = await prisma.$transaction(async (tx) => {
    const rev = await tx.counselorReview.update({
      where: { id: req.params.reviewId },
      data: {
        status:          status          ?? review.status,
        feedback:        feedback        ?? review.feedback,
        modifiedCareers: modifiedCareers ?? review.modifiedCareers,
        expandedAdvice:  expandedAdvice  ?? review.expandedAdvice,
        planOutline:     planOutline     ?? review.planOutline,
      },
      include: { counselor: { select: { id: true, firstName: true, lastName: true } } },
    });

    const existingPlan = await tx.careerPlan.findUnique({ where: { reviewId: rev.id } });
    if (existingPlan) {
      await tx.careerPlan.update({
        where: { reviewId: rev.id },
        data: {
          ...(modifiedCareers ? { targetCareers: modifiedCareers as never } : {}),
          ...(planOutline ? {
            shortTermGoals: extractGoals(planOutline, 'short'),
            longTermGoals:  extractGoals(planOutline, 'long'),
          } : {}),
          ...(expandedAdvice ? { actionSteps: buildActionSteps(expandedAdvice) } : {}),
        },
      });
    }

    return rev;
  });

  sendSuccess(res, updated, 'Review updated');
}

// ── Admin: platform stats ─────────────────────────────────────────────────────

export async function getAdminStats(_req: AuthRequest, res: Response): Promise<void> {
  const [
    totalStudents,
    totalCounselors,
    studentsOnboarded,
    studentsWithPlans,
    totalReviews,
    totalSelections,
    ratingAgg,
  ] = await prisma.$transaction([
    prisma.user.count({ where: { role: 'student', isActive: true } }),
    prisma.user.count({ where: { role: 'counselor', isActive: true } }),
    prisma.studentProfile.count({ where: { onboardingCompleted: true } }),
    prisma.careerPlan.count({ where: { status: 'active' } }),
    prisma.counselorReview.count(),
    prisma.recommendationSelection.count(),
    prisma.counselorReview.aggregate({ _avg: { studentRating: true } }),
  ]);

  const counselorStats = await prisma.user.findMany({
    where: { role: 'counselor', isActive: true },
    select: {
      id: true, firstName: true, lastName: true, email: true,
      counselorReviews: {
        select: { id: true, studentRating: true, status: true },
      },
      counselorStudents: { select: { id: true } },
      postedAdvices:     { select: { id: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  const recentStudents = await prisma.user.findMany({
    where: { role: 'student', isActive: true },
    select: {
      id: true, firstName: true, lastName: true, email: true, lastLogin: true,
      studentProfile: {
        select: {
          profileCompleteness: true,
          onboardingCompleted: true,
          _count: { select: { skills: true, certifications: true } },
        },
      },
      _count: {
        select: { assessmentResults: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  const counselors = counselorStats.map((c) => {
    const rated = c.counselorReviews.filter((r) => r.studentRating !== null);
    return {
      id:               c.id,
      name:             `${c.firstName} ${c.lastName}`,
      email:            c.email,
      totalReviews:     c.counselorReviews.length,
      studentsAssigned: c.counselorStudents.length,
      advicePosts:      c.postedAdvices.length,
      avgRating:        rated.length > 0
        ? Math.round(rated.reduce((s, r) => s + (r.studentRating ?? 0), 0) / rated.length * 10) / 10
        : null,
      ratingCount:      rated.length,
    };
  });

  // ── Career popularity: most-selected careers by students ─────────────────
  const allSelections = await prisma.recommendationSelection.findMany({
    select: { selectedCareers: true },
  });
  const studentCareerFreq: Record<string, number> = {};
  for (const sel of allSelections) {
    const careers = Array.isArray(sel.selectedCareers)
      ? (sel.selectedCareers as Array<{ careerTitle?: string }>)
      : [];
    for (const c of careers) {
      if (c.careerTitle) {
        studentCareerFreq[c.careerTitle] = (studentCareerFreq[c.careerTitle] ?? 0) + 1;
      }
    }
  }
  const topStudentCareers = Object.entries(studentCareerFreq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  // ── Counselor suggestions: careers counselors endorse / forward most ──────
  const allReviews = await prisma.counselorReview.findMany({
    select: {
      modifiedCareers: true,
      selection: { select: { selectedCareers: true } },
    },
  });
  const counselorSuggFreq: Record<string, number> = {};
  for (const review of allReviews) {
    const careers = (review.modifiedCareers
      ? (review.modifiedCareers as Array<{ careerTitle?: string }>)
      : (review.selection.selectedCareers as Array<{ careerTitle?: string }>)) ?? [];
    for (const c of (Array.isArray(careers) ? careers : [])) {
      if (c.careerTitle) {
        counselorSuggFreq[c.careerTitle] = (counselorSuggFreq[c.careerTitle] ?? 0) + 1;
      }
    }
  }
  const topCounselorSuggestions = Object.entries(counselorSuggFreq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  sendSuccess(res, {
    overview: {
      totalStudents,
      totalCounselors,
      studentsOnboarded,
      onboardingRate:    totalStudents > 0 ? Math.round((studentsOnboarded / totalStudents) * 100) : 0,
      studentsWithPlans,
      planRate:          totalStudents > 0 ? Math.round((studentsWithPlans  / totalStudents) * 100) : 0,
      totalReviews,
      totalSelections,
      pendingSelections: totalSelections - totalReviews > 0 ? totalSelections - totalReviews : 0,
      avgCounselorRating: ratingAgg._avg.studentRating
        ? Math.round(ratingAgg._avg.studentRating * 10) / 10
        : null,
    },
    topStudentCareers,
    topCounselorSuggestions,
    counselors,
    recentStudents: recentStudents.map((s) => ({
      id:                  s.id,
      name:                `${s.firstName} ${s.lastName}`,
      email:               s.email,
      lastLogin:           s.lastLogin,
      profileCompleteness: s.studentProfile?.profileCompleteness ?? 0,
      onboardingCompleted: s.studentProfile?.onboardingCompleted ?? false,
      skillsCount:         s.studentProfile?._count.skills ?? 0,
      certsCount:          s.studentProfile?._count.certifications ?? 0,
      assessmentCount:     s._count.assessmentResults,
    })),
  });
}

// ── helpers ───────────────────────────────────────────────────────────────────

function extractGoals(planOutline: string | null | undefined, term: 'short' | 'long'): string[] {
  if (!planOutline) {
    return term === 'short'
      ? ['Complete foundational coursework', 'Build initial portfolio']
      : ['Achieve professional certification', 'Secure entry-level position'];
  }
  const lines = planOutline.split('\n').map((l) => l.trim()).filter(Boolean);
  const mid   = Math.ceil(lines.length / 2);
  return term === 'short' ? lines.slice(0, mid) : lines.slice(mid);
}

function buildActionSteps(expandedAdvice: string | null | undefined): object {
  if (!expandedAdvice) {
    return [
      { step: 1, action: 'Research your target career thoroughly', timeframe: 'Week 1–2' },
      { step: 2, action: 'Identify skill gaps and enrol in relevant courses', timeframe: 'Month 1–3' },
      { step: 3, action: 'Build a portfolio of relevant projects', timeframe: 'Month 3–6' },
    ];
  }
  const lines = expandedAdvice.split('\n').map((l) => l.trim()).filter(Boolean);
  return lines.slice(0, 5).map((action, i) => ({
    step:      i + 1,
    action,
    timeframe: `Month ${i + 1}–${i + 3}`,
  }));
}
