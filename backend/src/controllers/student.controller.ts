import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated, buildPaginationMeta } from '../utils/ApiResponse';
import { NotFoundError, ForbiddenError } from '../utils/ApiError';

const profileSelect = {
  id: true,
  userId: true,
  counselorId: true,
  studentId: true,
  institution: true,
  department: true,
  gradeLevel: true,
  enrollmentYear: true,
  graduationYear: true,
  dateOfBirth: true,
  gender: true,
  nationality: true,
  bio: true,
  interests: true,
  careerGoals: true,
  preferredCareerFields: true,
  overallGPA: true,
  profileCompleteness: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: { id: true, firstName: true, lastName: true, email: true, phone: true, isEmailVerified: true, createdAt: true },
  },
  counselor: {
    select: { id: true, firstName: true, lastName: true, email: true },
  },
  skills: true,
  certifications: true,
  activities: true,
  academicRecords: true,
  talents: true,
};

function computeCompleteness(data: {
  bio?: string | null;
  dateOfBirth?: Date | string | null;
  interests?: string[];
  skills?: unknown[];
  academicRecords?: unknown[];
  careerGoals?: string[];
}): number {
  const checks = [
    !!data.bio,
    !!data.dateOfBirth,
    (data.interests?.length ?? 0) > 0,
    (data.skills?.length ?? 0) > 0,
    (data.academicRecords?.length ?? 0) > 0,
    (data.careerGoals?.length ?? 0) > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export async function getMyProfile(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: req.user!.userId },
    select: profileSelect,
  });
  if (!profile) throw new NotFoundError('Student profile not found');

  // Always compute completeness on read so it's never stale
  const completeness = computeCompleteness(profile);
  if (completeness !== profile.profileCompleteness) {
    await prisma.studentProfile.update({
      where: { id: profile.id },
      data: { profileCompleteness: completeness },
    });
  }

  sendSuccess(res, { ...profile, profileCompleteness: completeness });
}

export async function updateMyProfile(req: AuthRequest, res: Response): Promise<void> {
  const {
    bio, interests, careerGoals, preferredCareerFields, institution, department,
    gradeLevel, enrollmentYear, graduationYear, dateOfBirth, gender, nationality,
    overallGPA, studentId,
  } = req.body;

  const current = await prisma.studentProfile.findUnique({
    where: { userId: req.user!.userId },
    include: { skills: true, academicRecords: true },
  });
  if (!current) throw new NotFoundError('Student profile not found');

  const merged = {
    bio: bio ?? current.bio,
    dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : current.dateOfBirth,
    interests: interests ?? current.interests,
    skills: current.skills,
    academicRecords: current.academicRecords,
    careerGoals: careerGoals ?? current.careerGoals,
  };

  const updated = await prisma.studentProfile.update({
    where: { userId: req.user!.userId },
    data: {
      bio, interests, careerGoals, preferredCareerFields, institution, department,
      gradeLevel, enrollmentYear, graduationYear,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      gender, nationality, overallGPA, studentId,
      profileCompleteness: computeCompleteness(merged),
    },
    select: profileSelect,
  });

  sendSuccess(res, updated, 'Profile updated successfully');
}

export async function addSkill(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
  if (!profile) throw new NotFoundError('Profile not found');

  const skill = await prisma.skill.create({ data: { ...req.body, profileId: profile.id } });
  sendSuccess(res, skill, 'Skill added', 201);
}

export async function updateSkill(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
  if (!profile) throw new NotFoundError('Profile not found');

  const skill = await prisma.skill.findFirst({ where: { id: req.params.skillId, profileId: profile.id } });
  if (!skill) throw new NotFoundError('Skill not found');

  const updated = await prisma.skill.update({ where: { id: req.params.skillId }, data: req.body });
  sendSuccess(res, updated, 'Skill updated');
}

export async function removeSkill(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
  if (!profile) throw new NotFoundError('Profile not found');

  await prisma.skill.deleteMany({ where: { id: req.params.skillId, profileId: profile.id } });
  sendSuccess(res, null, 'Skill removed');
}

export async function addCertification(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
  if (!profile) throw new NotFoundError('Profile not found');

  const cert = await prisma.certification.create({
    data: {
      ...req.body,
      profileId: profile.id,
      issueDate: new Date(req.body.issueDate),
      expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : undefined,
    },
  });
  sendSuccess(res, cert, 'Certification added', 201);
}

export async function addActivity(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
  if (!profile) throw new NotFoundError('Profile not found');

  const activity = await prisma.activity.create({
    data: {
      ...req.body,
      profileId: profile.id,
      startDate: new Date(req.body.startDate),
      endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
    },
  });
  sendSuccess(res, activity, 'Activity added', 201);
}

export async function addAcademicRecord(req: AuthRequest, res: Response): Promise<void> {
  const profile = await prisma.studentProfile.findUnique({ where: { userId: req.user!.userId } });
  if (!profile) throw new NotFoundError('Profile not found');

  const record = await prisma.academicRecord.create({ data: { ...req.body, profileId: profile.id } });
  sendSuccess(res, record, 'Academic record added', 201);
}

export async function getStudentById(req: AuthRequest, res: Response): Promise<void> {
  if (!['admin', 'counselor'].includes(req.user!.role)) throw new ForbiddenError();

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: req.params.id },
    select: profileSelect,
  });
  if (!profile) throw new NotFoundError('Student not found');
  sendSuccess(res, profile);
}

export async function getAllStudents(req: AuthRequest, res: Response): Promise<void> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const search = req.query.search as string | undefined;
  const skip = (page - 1) * limit;

  // Counselors see all students — no assignment filter in the open-queue model
  const userWhere = {
    role: 'student' as const,
    isActive: true,
    ...(search ? {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' as const } },
        { lastName: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } },
      ],
    } : {}),
  };

  const where = { user: userWhere };

  const [profiles, total] = await prisma.$transaction([
    prisma.studentProfile.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, createdAt: true } },
        _count: { select: { skills: true, certifications: true } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.studentProfile.count({ where }),
  ]);

  sendPaginated(res, profiles, buildPaginationMeta(page, limit, total));
}
