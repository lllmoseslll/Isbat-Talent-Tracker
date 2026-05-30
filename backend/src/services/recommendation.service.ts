import { prisma } from '../config/database';
import { Prisma } from '@prisma/client';
import {
  generateAIRecommendations,
  AIRecommendationResult,
  AssessmentData,
  StudentContext,
} from './ai.service';
import { NotFoundError } from '../utils/ApiError';
import { logger } from '../utils/logger';

export async function generateRecommendations(studentUserId: string): Promise<void> {
  // ── 1. Student profile ────────────────────────────────────────────────────
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: studentUserId },
    include: { skills: true, academicRecords: true },
    // select not used so all scalar fields (including preferredCareerFields) are included
  });
  if (!profile) throw new NotFoundError('Student profile not found');

  // ── 2. All completed assessment results ───────────────────────────────────
  const assessmentResults = await prisma.assessmentResult.findMany({
    where: { studentId: studentUserId, status: 'completed' },
    include: {
      categoryScores: true,
      assessment: { select: { type: true, title: true } },
    },
    orderBy: { completedAt: 'desc' },
    take: 20,
  });

  logger.info(`Found ${assessmentResults.length} completed assessments for student ${studentUserId}`);

  // Latest result per type (results are desc by completedAt)
  const assessmentMap = new Map<string, AssessmentData>();
  for (const result of assessmentResults) {
    if (assessmentMap.has(result.assessmentType)) continue;
    assessmentMap.set(result.assessmentType, {
      type: result.assessmentType,
      title: result.assessmentTitle,
      scores: result.categoryScores.map((cs) => ({
        category: cs.category,
        percentage: Math.round(cs.percentage),
      })),
    });
  }

  const assessments: AssessmentData[] = Array.from(assessmentMap.values());
  logger.info(`Assessment types present: ${assessments.map((a) => a.type).join(', ') || 'none'}`);

  // ── 3. Careers ────────────────────────────────────────────────────────────
  const careers = await prisma.career.findMany({
    where: { isActive: true },
    select: {
      id: true, title: true, industry: true,
      requiredSkills: true, personalityTraits: true,
      aptitudeAreas: true, tags: true, recommendedSubjects: true,
      salaryMin: true, salaryMax: true, currency: true,
      jobOutlook: true, slug: true,
    },
    orderBy: { title: 'asc' },
  });

  // ── 4. Build student context ──────────────────────────────────────────────
  const studentContext: StudentContext = {
    interests: profile.interests,
    preferredCareerFields: profile.preferredCareerFields,
    skills: profile.skills.map((s) => ({ name: s.name, proficiencyLevel: s.proficiencyLevel })),
    academicSubjects: profile.academicRecords.map((r) => r.subject),
    careerGoals: profile.careerGoals,
    bio: profile.bio ?? undefined,
    assessments,
  };

  // ── 5. Generate AI scores ─────────────────────────────────────────────────
  const aiResult: AIRecommendationResult = await generateAIRecommendations(studentContext, careers);

  // ── 6. Enrich matches with salary / slug / outlook from DB ────────────────
  const careerLookup = new Map(careers.map((c) => [c.id, c]));

  const enrichedMatches = aiResult.careerMatches
    .filter((m) => careerLookup.has(m.careerId))
    .slice(0, 8)
    .map((match) => {
      const c = careerLookup.get(match.careerId)!;
      return {
        careerId:            match.careerId,
        careerTitle:         match.careerTitle,
        compatibilityScore:  match.compatibilityScore,
        matchReasons:        match.matchReasons,
        skillGaps:           match.skillGaps,
        suggestedCourses:    match.suggestedCourses,
        learningPath:        match.learningPath,
        estimatedTimeToReach: match.estimatedTimeToReach,
        industry:   c.industry,
        slug:       c.slug,
        salaryMin:  c.salaryMin,
        salaryMax:  c.salaryMax,
        currency:   c.currency,
        jobOutlook: c.jobOutlook,
      };
    });

  logger.info(`Saving ${enrichedMatches.length} career matches`);

  // ── 7. Persist ────────────────────────────────────────────────────────────
  const currentVersion = await prisma.recommendation.count({ where: { studentId: studentUserId } });

  await prisma.$transaction([
    prisma.recommendation.updateMany({
      where: { studentId: studentUserId, isLatest: true },
      data: { isLatest: false },
    }),
    prisma.recommendation.create({
      data: {
        studentId: studentUserId,
        profileSnapshot: {
          interests:            profile.interests,
          preferredCareerFields: profile.preferredCareerFields,
          careerGoals:          profile.careerGoals,
          skills:               profile.skills.map((s) => s.name),
          academicSubjects:     profile.academicRecords.map((r) => r.subject),
          assessmentTypes:      assessments.map((a) => a.type),
          assessmentResultIds:  assessmentResults.map((r) => r.id),
        },
        careerMatches:    enrichedMatches as unknown as Prisma.InputJsonValue,
        overallInsights:  aiResult.overallInsights,
        strengthAreas:    aiResult.strengthAreas,
        developmentAreas: aiResult.developmentAreas,
        isLatest: true,
        version:  currentVersion + 1,
      },
    }),
  ]);
}
