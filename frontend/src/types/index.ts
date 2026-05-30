export type UserRole = 'student' | 'counselor' | 'admin';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  phone?: string;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface Skill {
  id: string;
  profileId: string;
  name: string;
  category: string;
  proficiencyLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience?: number;
  endorsements: number;
  createdAt: string;
}

export interface Certification {
  id: string;
  profileId: string;
  title: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  profileId: string;
  title: string;
  category: 'sports' | 'arts' | 'leadership' | 'community' | 'academic' | 'other';
  role?: string;
  startDate: string;
  endDate?: string;
  isOngoing: boolean;
  description?: string;
  achievements?: string[];
  createdAt: string;
}

export interface AcademicRecord {
  id: string;
  profileId: string;
  subject: string;
  grade: string;
  score?: number;
  year: number;
  term: string;
  createdAt: string;
}

export interface Talent {
  id: string;
  profileId: string;
  name: string;
  category: string;
  description?: string;
  recognizedAt?: string;
  evidence?: string;
  createdAt: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'phone' | 'isEmailVerified' | 'createdAt'>;
  studentId?: string;
  institution?: string;
  department?: string;
  gradeLevel?: string;
  enrollmentYear?: number;
  graduationYear?: number;
  dateOfBirth?: string;
  gender?: string;
  nationality?: string;
  bio?: string;
  interests: string[];
  careerGoals: string[];
  preferredCareerFields: string[];
  overallGPA?: number;
  profileCompleteness: number;
  counselorId?: string;
  counselor?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'> | null;
  skills: Skill[];
  certifications: Certification[];
  activities: Activity[];
  academicRecords: AcademicRecord[];
  talents: Talent[];
  createdAt: string;
  updatedAt: string;
}

export interface CareerPathway {
  id: string;
  careerId: string;
  title: string;
  yearsOfExperience: string;
  description?: string;
}

export interface Career {
  id: string;
  title: string;
  slug: string;
  description: string;
  industry: string;
  subIndustry?: string;
  salaryMin: number;
  salaryMax: number;
  currency: string;
  salaryPeriod: 'hourly' | 'monthly' | 'annual';
  jobOutlook: 'declining' | 'stable' | 'growing' | 'high_demand';
  educationLevel: string;
  isActive: boolean;
  viewCount: number;
  tags: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  requiredQualifications: string[];
  recommendedSubjects: string[];
  workEnvironment: string[];
  keyResponsibilities: string[];
  personalityTraits: string[];
  aptitudeAreas: string[];
  certifications: string[];
  pathways?: CareerPathway[];
  relatedCareers?: Pick<Career, 'id' | 'title' | 'slug' | 'industry'>[];
  createdAt: string;
  updatedAt: string;
}

export interface CareerMatch {
  careerId: string;
  careerTitle: string;
  industry?: string;
  slug?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  jobOutlook?: string;
  compatibilityScore: number;
  matchReasons: string[];
  skillGaps: string[];
  suggestedCourses: string[];
  learningPath: string[];
  estimatedTimeToReach: string;
}

export interface Recommendation {
  id: string;
  studentId: string;
  generatedAt: string;
  profileSnapshot: {
    interests: string[];
    skills: string[];
    academicStrengths: string[];
    personalityTraits: string[];
  };
  careerMatches: CareerMatch[];
  overallInsights: string[];
  strengthAreas: string[];
  developmentAreas: string[];
  isLatest: boolean;
  version: number;
  counselorNote?: string;
  counselorId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Assessment {
  id: string;
  title: string;
  slug: string;
  description: string;
  type: 'personality' | 'aptitude' | 'skill' | 'interest';
  totalQuestions: number;
  estimatedDuration: number;
  timeLimit?: number;
  tags: string[];
}

export interface CategoryScore {
  id: string;
  category: string;
  score: number;
  maxScore: number;
  percentage: number;
}

export interface AssessmentResult {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  assessmentType: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  categoryScores: CategoryScore[];
  passed?: boolean;
  startedAt: string;
  completedAt?: string;
  timeTaken?: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  recommendations: string[];
}

export type ReviewStatus = 'pending' | 'approved' | 'modified' | 'expanded';
export type PlanStatus = 'draft' | 'active' | 'completed';

export interface SelectedCareer {
  careerId: string;
  careerTitle: string;
  compatibilityScore: number;
  industry?: string;
  jobOutlook?: string;
  salaryMin?: number;
  salaryMax?: number;
}

export interface RecommendationSelection {
  id: string;
  recommendationId: string;
  studentId: string;
  selectedCareers: SelectedCareer[];
  note?: string;
  createdAt: string;
  updatedAt: string;
  reviews?: CounselorReview[];
}

export interface CounselorReview {
  id: string;
  selectionId: string;
  counselorId: string;
  studentId: string;
  status: ReviewStatus;
  feedback: string;
  modifiedCareers?: SelectedCareer[] | null;
  expandedAdvice?: string | null;
  planOutline?: string | null;
  studentRating?: number | null;
  studentFeedback?: string | null;
  ratedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  counselor: Pick<User, 'id' | 'firstName' | 'lastName'>;
  careerPlan?: CareerPlan | null;
}

export interface AdminStats {
  overview: {
    totalStudents: number;
    totalCounselors: number;
    studentsOnboarded: number;
    onboardingRate: number;
    studentsWithPlans: number;
    planRate: number;
    totalReviews: number;
    totalSelections: number;
    pendingSelections: number;
    avgCounselorRating: number | null;
  };
  counselors: Array<{
    id: string;
    name: string;
    email: string;
    totalReviews: number;
    studentsAssigned: number;
    advicePosts: number;
    avgRating: number | null;
    ratingCount: number;
  }>;
  recentStudents: Array<{
    id: string;
    name: string;
    email: string;
    lastLogin: string | null;
    profileCompleteness: number;
    onboardingCompleted: boolean;
    skillsCount: number;
    certsCount: number;
    assessmentCount: number;
  }>;
  topStudentCareers: Array<{ name: string; count: number }>;
  topCounselorSuggestions: Array<{ name: string; count: number }>;
}

export interface ActionStep {
  step: number;
  action: string;
  timeframe: string;
}

export interface CareerPlan {
  id: string;
  studentId: string;
  reviewId: string;
  title: string;
  targetCareers: SelectedCareer[];
  shortTermGoals: string[];
  longTermGoals: string[];
  actionSteps: ActionStep[];
  resources: string[];
  timeline?: string;
  status: PlanStatus;
  createdAt: string;
  updatedAt: string;
  review?: CounselorReview;
}

export interface SelectionWithStudent {
  id: string;
  studentId: string;
  recommendationId: string;
  selectedCareers: SelectedCareer[];
  note?: string;
  createdAt: string;
  student: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>;
  recommendation: Pick<Recommendation, 'id' | 'version' | 'generatedAt' | 'strengthAreas' | 'overallInsights'>;
  reviews: Array<Pick<CounselorReview, 'id' | 'status' | 'counselorId' | 'createdAt'>>;
}

export type AdviceCategory = 'general' | 'career-path' | 'skill-development' | 'study-tips' | 'motivation' | 'further-education';

export interface AdviceRating {
  userId: string;
  rating: number;
}

export interface CounselorAdvice {
  id: string;
  title: string;
  content: string;
  category: AdviceCategory;
  isPublic: boolean;
  contactEmail?: string;
  contactPhone?: string;
  contactOffice?: string;
  createdAt: string;
  updatedAt: string;
  counselor: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>;
  student?: Pick<User, 'id' | 'firstName' | 'lastName'> | null;
  ratings?: AdviceRating[];
}

export interface StudentListItem {
  id: string;
  profileCompleteness: number;
  institution?: string;
  gradeLevel?: string;
  onboardingCompleted: boolean;
  interests: string[];
  createdAt: string;
  user: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'createdAt'> & { lastLogin?: string };
  counselor?: Pick<User, 'id' | 'firstName' | 'lastName'> | null;
  _count: { skills: number; certifications: number; academicRecords: number };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}
