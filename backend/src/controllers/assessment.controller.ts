import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated, buildPaginationMeta } from '../utils/ApiResponse';
import { NotFoundError } from '../utils/ApiError';
import { generateAssessmentInterpretation } from '../services/ai.service';

export async function getAssessments(req: Request, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const type = req.query.type as string | undefined;
  const skip = (page - 1) * limit;

  const where = { isActive: true, ...(type ? { type: type as never } : {}) };

  const [assessments, total] = await prisma.$transaction([
    prisma.assessment.findMany({
      where,
      select: {
        id: true, title: true, slug: true, description: true, type: true,
        totalQuestions: true, estimatedDuration: true, timeLimit: true, tags: true,
        _count: { select: { results: true } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.assessment.count({ where }),
  ]);

  sendPaginated(res, assessments, buildPaginationMeta(page, limit, total));
}

export async function getAssessmentBySlug(req: Request, res: Response): Promise<void> {
  const assessment = await prisma.assessment.findUnique({
    where: { slug: req.params.slug, isActive: true },
    include: {
      questions: {
        orderBy: { order: 'asc' },
        include: { options: true },
      },
    },
  });
  if (!assessment) throw new NotFoundError('Assessment not found');
  sendSuccess(res, assessment);
}

export async function startAssessment(req: AuthRequest, res: Response): Promise<void> {
  const assessment = await prisma.assessment.findUnique({
    where: { slug: req.params.slug, isActive: true },
    select: { id: true, title: true, type: true, questions: { select: { id: true } } },
  });
  if (!assessment) throw new NotFoundError('Assessment not found');

  const existing = await prisma.assessmentResult.findFirst({
    where: { studentId: req.user!.userId, assessmentId: assessment.id, status: 'in_progress' },
  });
  if (existing) {
    sendSuccess(res, existing, 'Continuing existing session');
    return;
  }

  const result = await prisma.assessmentResult.create({
    data: {
      studentId: req.user!.userId,
      assessmentId: assessment.id,
      assessmentTitle: assessment.title,
      assessmentType: assessment.type,
      startedAt: new Date(),
    },
  });

  sendSuccess(res, { resultId: result.id, assessment }, 'Assessment started', 201);
}

export async function submitAssessment(req: AuthRequest, res: Response): Promise<void> {
  const { resultId } = req.params;
  const { answers } = req.body as {
    answers: Array<{ questionId: string; selectedOption: string }>;
  };

  const result = await prisma.assessmentResult.findFirst({
    where: { id: resultId, studentId: req.user!.userId, status: 'in_progress' },
  });
  if (!result) throw new NotFoundError('Assessment session not found');

  const assessment = await prisma.assessment.findUnique({
    where: { id: result.assessmentId },
    include: { questions: { include: { options: true } } },
  });
  if (!assessment) throw new NotFoundError('Assessment not found');

  let totalScore = 0;
  let maxScore = 0;
  const categoryMap = new Map<string, { score: number; maxScore: number }>();
  const processedAnswers: {
    resultId: string;
    questionId: string;
    questionText: string;
    selectedOption: string;
    score: number;
    category: string | null;
  }[] = [];

  for (const answer of answers) {
    const question = assessment.questions.find((q) => q.id === answer.questionId);
    if (!question) continue;

    const option = question.options.find((o) => o.value === answer.selectedOption);
    const score = (option?.score ?? 0) * question.weight;
    const maxQ = Math.max(...question.options.map((o) => o.score ?? 0)) * question.weight;

    totalScore += score;
    maxScore += maxQ;

    if (question.category) {
      const cur = categoryMap.get(question.category) ?? { score: 0, maxScore: 0 };
      categoryMap.set(question.category, { score: cur.score + score, maxScore: cur.maxScore + maxQ });
    }

    processedAnswers.push({
      resultId,
      questionId: question.id,
      questionText: question.text,
      selectedOption: answer.selectedOption,
      score,
      category: question.category,
    });
  }

  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const categoryScores = Array.from(categoryMap.entries()).map(([category, s]) => ({
    resultId,
    category,
    score: s.score,
    maxScore: s.maxScore,
    percentage: s.maxScore > 0 ? Math.round((s.score / s.maxScore) * 100) : 0,
  }));

  const aiInsights = await generateAssessmentInterpretation(
    assessment.type,
    categoryScores.map((cs) => ({ category: cs.category, percentage: cs.percentage }))
  );

  const timeTaken = Math.round((Date.now() - result.startedAt.getTime()) / 1000);

  const updated = await prisma.$transaction(async (tx) => {
    await tx.answer.createMany({ data: processedAnswers });
    await tx.categoryScore.createMany({ data: categoryScores });
    return tx.assessmentResult.update({
      where: { id: resultId },
      data: {
        totalScore,
        maxScore,
        percentage,
        passed: assessment.passingScore ? percentage >= assessment.passingScore : null,
        completedAt: new Date(),
        timeTaken,
        status: 'completed',
        recommendations: aiInsights,
      },
      include: { categoryScores: true, answers: true },
    });
  });

  sendSuccess(res, updated, 'Assessment completed');
}

export async function getMyResults(req: AuthRequest, res: Response): Promise<void> {
  const results = await prisma.assessmentResult.findMany({
    where: { studentId: req.user!.userId, status: 'completed' },
    include: { categoryScores: true },
    orderBy: { completedAt: 'desc' },
  });
  sendSuccess(res, results);
}

export async function createAssessment(req: AuthRequest, res: Response): Promise<void> {
  const { questions, ...rest } = req.body;
  const assessment = await prisma.assessment.create({
    data: {
      ...rest,
      createdById: req.user!.userId,
      totalQuestions: questions?.length ?? 0,
      questions: questions
        ? {
            create: questions.map((q: { options: unknown[]; [key: string]: unknown }) => ({
              ...q,
              options: { create: q.options },
            })),
          }
        : undefined,
    },
    include: { questions: { include: { options: true } } },
  });
  sendSuccess(res, assessment, 'Assessment created', 201);
}
