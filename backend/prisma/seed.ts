import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// ── Score profiles by student focus ──────────────────────────────────────────
type Focus = 'tech' | 'healthcare' | 'creative' | 'business' | 'education' | 'engineering';
type CS = { category: string; score: number; maxScore: number; percentage: number };

const SCORE_PROFILES: Record<Focus, Record<string, CS[]>> = {
  tech: {
    interest: [
      { category: 'technology', score: 15, maxScore: 16, percentage: 94 },
      { category: 'analytical', score: 13, maxScore: 16, percentage: 81 },
      { category: 'science',    score: 10, maxScore: 16, percentage: 63 },
      { category: 'creative',   score:  7, maxScore: 16, percentage: 44 },
      { category: 'social',     score:  5, maxScore: 16, percentage: 31 },
      { category: 'business',   score:  6, maxScore: 16, percentage: 38 },
      { category: 'verbal',     score:  8, maxScore: 16, percentage: 50 },
    ],
    aptitude: [
      { category: 'numerical', score: 11, maxScore: 12, percentage: 92 },
      { category: 'logical',   score: 10, maxScore: 12, percentage: 83 },
      { category: 'verbal',    score:  7, maxScore: 12, percentage: 58 },
    ],
    personality: [
      { category: 'analytical',    score: 15, maxScore: 16, percentage: 94 },
      { category: 'investigative', score: 13, maxScore: 16, percentage: 81 },
      { category: 'methodical',    score: 11, maxScore: 16, percentage: 69 },
      { category: 'practical',     score:  9, maxScore: 16, percentage: 56 },
      { category: 'creative',      score:  8, maxScore: 16, percentage: 50 },
      { category: 'leadership',    score:  7, maxScore: 16, percentage: 44 },
      { category: 'enterprising',  score:  7, maxScore: 16, percentage: 44 },
      { category: 'social',        score:  5, maxScore: 16, percentage: 31 },
    ],
  },
  healthcare: {
    interest: [
      { category: 'science',     score: 14, maxScore: 16, percentage: 88 },
      { category: 'social',      score: 13, maxScore: 16, percentage: 81 },
      { category: 'analytical',  score: 10, maxScore: 16, percentage: 63 },
      { category: 'technology',  score:  6, maxScore: 16, percentage: 38 },
      { category: 'verbal',      score: 11, maxScore: 16, percentage: 69 },
      { category: 'creative',    score:  5, maxScore: 16, percentage: 31 },
      { category: 'business',    score:  4, maxScore: 16, percentage: 25 },
    ],
    aptitude: [
      { category: 'numerical', score:  9, maxScore: 12, percentage: 75 },
      { category: 'logical',   score:  9, maxScore: 12, percentage: 75 },
      { category: 'verbal',    score: 11, maxScore: 12, percentage: 92 },
    ],
    personality: [
      { category: 'social',        score: 15, maxScore: 16, percentage: 94 },
      { category: 'investigative', score: 13, maxScore: 16, percentage: 81 },
      { category: 'analytical',    score: 11, maxScore: 16, percentage: 69 },
      { category: 'methodical',    score: 12, maxScore: 16, percentage: 75 },
      { category: 'leadership',    score:  9, maxScore: 16, percentage: 56 },
      { category: 'practical',     score: 10, maxScore: 16, percentage: 63 },
      { category: 'creative',      score:  6, maxScore: 16, percentage: 38 },
      { category: 'enterprising',  score:  5, maxScore: 16, percentage: 31 },
    ],
  },
  creative: {
    interest: [
      { category: 'creative',    score: 15, maxScore: 16, percentage: 94 },
      { category: 'verbal',      score: 12, maxScore: 16, percentage: 75 },
      { category: 'social',      score: 10, maxScore: 16, percentage: 63 },
      { category: 'technology',  score:  9, maxScore: 16, percentage: 56 },
      { category: 'analytical',  score:  6, maxScore: 16, percentage: 38 },
      { category: 'business',    score:  7, maxScore: 16, percentage: 44 },
      { category: 'science',     score:  4, maxScore: 16, percentage: 25 },
    ],
    aptitude: [
      { category: 'numerical', score:  7, maxScore: 12, percentage: 58 },
      { category: 'logical',   score:  8, maxScore: 12, percentage: 67 },
      { category: 'verbal',    score: 11, maxScore: 12, percentage: 92 },
    ],
    personality: [
      { category: 'creative',      score: 16, maxScore: 16, percentage: 100 },
      { category: 'social',        score: 12, maxScore: 16, percentage: 75 },
      { category: 'investigative', score: 11, maxScore: 16, percentage: 69 },
      { category: 'enterprising',  score: 10, maxScore: 16, percentage: 63 },
      { category: 'practical',     score:  9, maxScore: 16, percentage: 56 },
      { category: 'analytical',    score:  7, maxScore: 16, percentage: 44 },
      { category: 'methodical',    score:  6, maxScore: 16, percentage: 38 },
      { category: 'leadership',    score:  8, maxScore: 16, percentage: 50 },
    ],
  },
  business: {
    interest: [
      { category: 'business',    score: 14, maxScore: 16, percentage: 88 },
      { category: 'analytical',  score: 12, maxScore: 16, percentage: 75 },
      { category: 'social',      score: 10, maxScore: 16, percentage: 63 },
      { category: 'verbal',      score: 10, maxScore: 16, percentage: 63 },
      { category: 'technology',  score:  7, maxScore: 16, percentage: 44 },
      { category: 'creative',    score:  8, maxScore: 16, percentage: 50 },
      { category: 'science',     score:  4, maxScore: 16, percentage: 25 },
    ],
    aptitude: [
      { category: 'numerical', score: 11, maxScore: 12, percentage: 92 },
      { category: 'logical',   score:  9, maxScore: 12, percentage: 75 },
      { category: 'verbal',    score: 10, maxScore: 12, percentage: 83 },
    ],
    personality: [
      { category: 'enterprising',  score: 14, maxScore: 16, percentage: 88 },
      { category: 'analytical',    score: 13, maxScore: 16, percentage: 81 },
      { category: 'social',        score: 11, maxScore: 16, percentage: 69 },
      { category: 'leadership',    score: 12, maxScore: 16, percentage: 75 },
      { category: 'methodical',    score: 10, maxScore: 16, percentage: 63 },
      { category: 'creative',      score:  8, maxScore: 16, percentage: 50 },
      { category: 'investigative', score:  9, maxScore: 16, percentage: 56 },
      { category: 'practical',     score:  6, maxScore: 16, percentage: 38 },
    ],
  },
  education: {
    interest: [
      { category: 'social',      score: 15, maxScore: 16, percentage: 94 },
      { category: 'verbal',      score: 14, maxScore: 16, percentage: 88 },
      { category: 'creative',    score: 11, maxScore: 16, percentage: 69 },
      { category: 'science',     score:  8, maxScore: 16, percentage: 50 },
      { category: 'analytical',  score:  7, maxScore: 16, percentage: 44 },
      { category: 'business',    score:  5, maxScore: 16, percentage: 31 },
      { category: 'technology',  score:  6, maxScore: 16, percentage: 38 },
    ],
    aptitude: [
      { category: 'numerical', score:  8, maxScore: 12, percentage: 67 },
      { category: 'logical',   score:  8, maxScore: 12, percentage: 67 },
      { category: 'verbal',    score: 12, maxScore: 12, percentage: 100 },
    ],
    personality: [
      { category: 'social',        score: 16, maxScore: 16, percentage: 100 },
      { category: 'leadership',    score: 14, maxScore: 16, percentage: 88 },
      { category: 'creative',      score: 12, maxScore: 16, percentage: 75 },
      { category: 'investigative', score: 10, maxScore: 16, percentage: 63 },
      { category: 'methodical',    score: 11, maxScore: 16, percentage: 69 },
      { category: 'analytical',    score:  8, maxScore: 16, percentage: 50 },
      { category: 'enterprising',  score:  7, maxScore: 16, percentage: 44 },
      { category: 'practical',     score:  9, maxScore: 16, percentage: 56 },
    ],
  },
  engineering: {
    interest: [
      { category: 'analytical',  score: 14, maxScore: 16, percentage: 88 },
      { category: 'technology',  score: 13, maxScore: 16, percentage: 81 },
      { category: 'science',     score: 12, maxScore: 16, percentage: 75 },
      { category: 'business',    score:  6, maxScore: 16, percentage: 38 },
      { category: 'creative',    score:  7, maxScore: 16, percentage: 44 },
      { category: 'social',      score:  5, maxScore: 16, percentage: 31 },
      { category: 'verbal',      score:  7, maxScore: 16, percentage: 44 },
    ],
    aptitude: [
      { category: 'numerical', score: 12, maxScore: 12, percentage: 100 },
      { category: 'logical',   score: 11, maxScore: 12, percentage:  92 },
      { category: 'verbal',    score:  7, maxScore: 12, percentage:  58 },
    ],
    personality: [
      { category: 'analytical',    score: 14, maxScore: 16, percentage: 88 },
      { category: 'practical',     score: 13, maxScore: 16, percentage: 81 },
      { category: 'methodical',    score: 14, maxScore: 16, percentage: 88 },
      { category: 'investigative', score: 12, maxScore: 16, percentage: 75 },
      { category: 'creative',      score:  8, maxScore: 16, percentage: 50 },
      { category: 'leadership',    score:  9, maxScore: 16, percentage: 56 },
      { category: 'enterprising',  score:  7, maxScore: 16, percentage: 44 },
      { category: 'social',        score:  5, maxScore: 16, percentage: 31 },
    ],
  },
};

// ── Career slugs matched to student focus ─────────────────────────────────────
const CAREER_MATCH: Record<Focus, string[]> = {
  tech:        ['software-engineer', 'data-scientist', 'ux-designer'],
  healthcare:  ['medical-doctor', 'teacher-educator', 'financial-analyst'],
  creative:    ['ux-designer', 'marketing-manager', 'software-engineer'],
  business:    ['financial-analyst', 'marketing-manager', 'teacher-educator'],
  education:   ['teacher-educator', 'medical-doctor', 'marketing-manager'],
  engineering: ['civil-engineer', 'software-engineer', 'financial-analyst'],
};

// ── Counselors (index 0 = demo account) ──────────────────────────────────────
const COUNSELORS = [
  { firstName: 'Sarah',    lastName: 'Okonkwo',  email: 'counselor@talenttracker.com', pwd: 'Counsel@1234' },
  { firstName: 'James',    lastName: 'Mwangi',   email: 'james.mwangi@isbat.ac.ug',    pwd: 'Counsel@1234' },
  { firstName: 'Dr. Amina',lastName: 'Sow',      email: 'amina.sow@isbat.ac.ug',       pwd: 'Counsel@1234' },
  { firstName: 'Richard',  lastName: 'Boateng',  email: 'richard.boateng@isbat.ac.ug', pwd: 'Counsel@1234' },
  { firstName: 'Dr. Priya',lastName: 'Patel',    email: 'priya.patel@isbat.ac.ug',     pwd: 'Counsel@1234' },
  { firstName: 'Florence', lastName: 'Nakamura', email: 'florence.nakamura@isbat.ac.ug', pwd: 'Counsel@1234' },
];

// ── Students ──────────────────────────────────────────────────────────────────
const STUDENTS: {
  firstName: string; lastName: string; email: string;
  institution: string; gradeLevel: string; focus: Focus;
  interests: string[]; goals: string[]; skills: { name: string; category: string; level: 'beginner'|'intermediate'|'advanced' }[];
  counselorIdx: number;
  reviewStatus: 'pending'|'approved'|'modified'|'expanded';
  rating?: number;
}[] = [
  {
    firstName: 'Amara', lastName: 'Diallo', email: 'amara.diallo@isbat.ac.ug',
    institution: 'Makerere University', gradeLevel: 'Year 3', focus: 'tech',
    interests: ['Technology', 'Data Science', 'Programming'],
    goals: ['Become a Software Engineer', 'Work at a top tech firm', 'Build AI products'],
    skills: [{ name: 'Python', category: 'Programming', level: 'intermediate' }, { name: 'SQL', category: 'Data', level: 'beginner' }],
    counselorIdx: 0, reviewStatus: 'approved', rating: 5,
  },
  {
    firstName: 'Kwame', lastName: 'Asante', email: 'kwame.asante@isbat.ac.ug',
    institution: 'University of Ghana', gradeLevel: 'Year 2', focus: 'tech',
    interests: ['Web Development', 'Mobile Apps', 'Machine Learning'],
    goals: ['Full-stack developer', 'Launch a startup', 'Specialise in AI'],
    skills: [{ name: 'JavaScript', category: 'Programming', level: 'intermediate' }, { name: 'React', category: 'Frontend', level: 'beginner' }],
    counselorIdx: 0, reviewStatus: 'approved', rating: 4,
  },
  {
    firstName: 'Fatima', lastName: 'Al-Hassan', email: 'fatima.alhassan@isbat.ac.ug',
    institution: 'University of Ibadan', gradeLevel: 'Year 4', focus: 'healthcare',
    interests: ['Medicine', 'Biology', 'Community Health'],
    goals: ['Become a paediatrician', 'Work in public health', 'Research infectious diseases'],
    skills: [{ name: 'Clinical Research', category: 'Science', level: 'beginner' }, { name: 'Patient Communication', category: 'Social', level: 'intermediate' }],
    counselorIdx: 0, reviewStatus: 'modified', rating: 4,
  },
  {
    firstName: 'Chidera', lastName: 'Okonkwo', email: 'chidera.okonkwo@isbat.ac.ug',
    institution: 'University of Lagos', gradeLevel: 'Year 1', focus: 'tech',
    interests: ['Cybersecurity', 'Networking', 'Cloud Computing'],
    goals: ['Security analyst', 'Build cyber defence tools', 'Lead an IT team'],
    skills: [{ name: 'Linux', category: 'Systems', level: 'beginner' }, { name: 'Networking', category: 'IT', level: 'beginner' }],
    counselorIdx: 0, reviewStatus: 'pending',
  },
  {
    firstName: 'Aisha', lastName: 'Mensah', email: 'aisha.mensah@isbat.ac.ug',
    institution: 'KNUST', gradeLevel: 'Year 3', focus: 'creative',
    interests: ['Graphic Design', 'Brand Identity', 'Digital Art'],
    goals: ['Become a brand designer', 'Open a creative studio', 'Work with global brands'],
    skills: [{ name: 'Figma', category: 'Design', level: 'intermediate' }, { name: 'Adobe Illustrator', category: 'Design', level: 'beginner' }],
    counselorIdx: 1, reviewStatus: 'approved', rating: 5,
  },
  {
    firstName: 'Taiwo', lastName: 'Adeyemi', email: 'taiwo.adeyemi@isbat.ac.ug',
    institution: 'University of Benin', gradeLevel: 'Year 2', focus: 'business',
    interests: ['Finance', 'Entrepreneurship', 'Investment'],
    goals: ['Investment banker', 'Build a fintech startup', 'CFO of a major company'],
    skills: [{ name: 'Excel', category: 'Analytics', level: 'intermediate' }, { name: 'Financial Modelling', category: 'Finance', level: 'beginner' }],
    counselorIdx: 1, reviewStatus: 'approved', rating: 3,
  },
  {
    firstName: 'Zainab', lastName: 'Kamara', email: 'zainab.kamara@isbat.ac.ug',
    institution: 'Fourah Bay College', gradeLevel: 'Year 3', focus: 'education',
    interests: ['Teaching', 'Child Psychology', 'Educational Technology'],
    goals: ['High school teacher', 'Develop educational apps', 'Educational policy advocate'],
    skills: [{ name: 'Curriculum Design', category: 'Education', level: 'beginner' }, { name: 'Public Speaking', category: 'Communication', level: 'intermediate' }],
    counselorIdx: 1, reviewStatus: 'expanded', rating: 4,
  },
  {
    firstName: 'Kofi', lastName: 'Boateng', email: 'kofi.boateng@isbat.ac.ug',
    institution: 'Accra Technical University', gradeLevel: 'Year 4', focus: 'engineering',
    interests: ['Civil Engineering', 'Structural Design', 'Urban Planning'],
    goals: ['Civil engineer', 'Build sustainable infrastructure', 'Urban development specialist'],
    skills: [{ name: 'AutoCAD', category: 'Engineering', level: 'intermediate' }, { name: 'Structural Analysis', category: 'Engineering', level: 'beginner' }],
    counselorIdx: 1, reviewStatus: 'pending',
  },
  {
    firstName: 'Blessing', lastName: 'Nwosu', email: 'blessing.nwosu@isbat.ac.ug',
    institution: 'University of Port Harcourt', gradeLevel: 'Year 3', focus: 'healthcare',
    interests: ['Nursing', 'Mental Health', 'Community Outreach'],
    goals: ['Psychiatric nurse', 'Open a mental health clinic', 'Advocate for mental health awareness'],
    skills: [{ name: 'Patient Care', category: 'Healthcare', level: 'intermediate' }, { name: 'First Aid', category: 'Healthcare', level: 'advanced' }],
    counselorIdx: 2, reviewStatus: 'approved', rating: 5,
  },
  {
    firstName: 'Ibrahim', lastName: 'Traoré', email: 'ibrahim.traore@isbat.ac.ug',
    institution: 'University of Ouagadougou', gradeLevel: 'Year 2', focus: 'tech',
    interests: ['Data Analytics', 'Business Intelligence', 'Statistics'],
    goals: ['Data analyst', 'Build analytics dashboards', 'Data science researcher'],
    skills: [{ name: 'Python', category: 'Programming', level: 'beginner' }, { name: 'Power BI', category: 'Analytics', level: 'intermediate' }],
    counselorIdx: 2, reviewStatus: 'approved', rating: 5,
  },
  {
    firstName: 'Adaeze', lastName: 'Obi', email: 'adaeze.obi@isbat.ac.ug',
    institution: 'Nnamdi Azikiwe University', gradeLevel: 'Year 3', focus: 'creative',
    interests: ['UX/UI Design', 'Product Design', 'Motion Graphics'],
    goals: ['Product designer', 'Work at a top tech company', 'Design accessible interfaces'],
    skills: [{ name: 'Figma', category: 'Design', level: 'advanced' }, { name: 'Prototyping', category: 'Design', level: 'intermediate' }],
    counselorIdx: 2, reviewStatus: 'modified', rating: 3,
  },
  {
    firstName: 'Oluwaseun', lastName: 'Bello', email: 'oluwaseun.bello@isbat.ac.ug',
    institution: 'Obafemi Awolowo University', gradeLevel: 'Year 1', focus: 'business',
    interests: ['Marketing', 'Digital Media', 'Brand Strategy'],
    goals: ['Marketing director', 'Build a digital agency', 'Brand consultant for top firms'],
    skills: [{ name: 'Social Media Marketing', category: 'Marketing', level: 'intermediate' }, { name: 'Content Strategy', category: 'Marketing', level: 'beginner' }],
    counselorIdx: 2, reviewStatus: 'pending',
  },
  {
    firstName: 'Miriam', lastName: 'Nkosi', email: 'miriam.nkosi@isbat.ac.ug',
    institution: 'University of Cape Town', gradeLevel: 'Year 4', focus: 'education',
    interests: ['Special Education', 'Language Teaching', 'Child Development'],
    goals: ['Special needs educator', 'Develop inclusive curricula', 'Work with NGOs on education'],
    skills: [{ name: 'Sign Language', category: 'Communication', level: 'intermediate' }, { name: 'Lesson Planning', category: 'Education', level: 'advanced' }],
    counselorIdx: 3, reviewStatus: 'modified', rating: 3,
  },
  {
    firstName: 'Abdullahi', lastName: 'Yusuf', email: 'abdullahi.yusuf@isbat.ac.ug',
    institution: 'Ahmadu Bello University', gradeLevel: 'Year 3', focus: 'tech',
    interests: ['Embedded Systems', 'IoT', 'Robotics'],
    goals: ['Embedded systems engineer', 'Build smart devices', 'Robotics researcher'],
    skills: [{ name: 'C/C++', category: 'Programming', level: 'intermediate' }, { name: 'Arduino', category: 'Hardware', level: 'beginner' }],
    counselorIdx: 3, reviewStatus: 'approved', rating: 4,
  },
  {
    firstName: 'Grace', lastName: 'Mensah', email: 'grace.mensah@isbat.ac.ug',
    institution: 'University of Ghana Medical School', gradeLevel: 'Year 4', focus: 'healthcare',
    interests: ['General Medicine', 'Surgery', 'Global Health'],
    goals: ['Surgeon', 'Medical researcher', 'Work with WHO on global health'],
    skills: [{ name: 'Clinical Assessment', category: 'Medical', level: 'intermediate' }, { name: 'Medical Writing', category: 'Research', level: 'beginner' }],
    counselorIdx: 3, reviewStatus: 'modified', rating: 2,
  },
  {
    firstName: 'Emmanuel', lastName: 'Osei', email: 'emmanuel.osei@isbat.ac.ug',
    institution: 'Kumasi Technical University', gradeLevel: 'Year 2', focus: 'engineering',
    interests: ['Electrical Engineering', 'Renewable Energy', 'Power Systems'],
    goals: ['Electrical engineer', 'Work in solar energy', 'Electrify rural communities'],
    skills: [{ name: 'Circuit Design', category: 'Engineering', level: 'beginner' }, { name: 'MATLAB', category: 'Engineering', level: 'intermediate' }],
    counselorIdx: 3, reviewStatus: 'pending',
  },
  {
    firstName: 'Nadia', lastName: 'Mahmoud', email: 'nadia.mahmoud@isbat.ac.ug',
    institution: 'Cairo University', gradeLevel: 'Year 3', focus: 'business',
    interests: ['Accounting', 'Auditing', 'Corporate Finance'],
    goals: ['Chartered accountant', 'CFO at an international firm', 'Financial auditor'],
    skills: [{ name: 'Accounting', category: 'Finance', level: 'intermediate' }, { name: 'QuickBooks', category: 'Finance', level: 'beginner' }],
    counselorIdx: 4, reviewStatus: 'approved', rating: 5,
  },
  {
    firstName: 'Samuel', lastName: 'Addo', email: 'samuel.addo@isbat.ac.ug',
    institution: 'University of Cape Coast', gradeLevel: 'Year 2', focus: 'tech',
    interests: ['Artificial Intelligence', 'NLP', 'Computer Vision'],
    goals: ['AI researcher', 'Build NLP models for African languages', 'Tech entrepreneur'],
    skills: [{ name: 'Machine Learning', category: 'AI', level: 'beginner' }, { name: 'TensorFlow', category: 'AI', level: 'beginner' }],
    counselorIdx: 4, reviewStatus: 'approved', rating: 5,
  },
  {
    firstName: 'Precious', lastName: 'Igwe', email: 'precious.igwe@isbat.ac.ug',
    institution: 'University of Nigeria', gradeLevel: 'Year 4', focus: 'creative',
    interests: ['Film Making', 'Screenwriting', 'Content Creation'],
    goals: ['Film director', 'Write a bestselling screenplay', 'Launch a media production company'],
    skills: [{ name: 'Video Editing', category: 'Media', level: 'intermediate' }, { name: 'Storytelling', category: 'Creative', level: 'advanced' }],
    counselorIdx: 5, reviewStatus: 'expanded', rating: 5,
  },
  {
    firstName: 'Hamza', lastName: 'Diallo', email: 'hamza.diallo@isbat.ac.ug',
    institution: 'University of Dakar', gradeLevel: 'Year 1', focus: 'tech',
    interests: ['Blockchain', 'Cryptocurrency', 'Fintech'],
    goals: ['Blockchain developer', 'Build DeFi solutions for Africa', 'Fintech entrepreneur'],
    skills: [{ name: 'JavaScript', category: 'Programming', level: 'beginner' }, { name: 'Solidity', category: 'Blockchain', level: 'beginner' }],
    counselorIdx: 5, reviewStatus: 'pending',
  },
];

// ── Career definitions ──────────────────────────────────────────────────────
const CAREERS = [
  {
    title: 'Software Engineer', slug: 'software-engineer',
    description: 'Design, develop, and maintain software systems and applications.',
    industry: 'Technology', salaryMin: 75000, salaryMax: 180000, currency: 'USD', salaryPeriod: 'annual' as const,
    jobOutlook: 'high_demand' as const, educationLevel: 'bachelor' as const,
    tags: ['programming', 'technology', 'coding', 'software'],
    requiredSkills: ['Programming', 'Problem Solving', 'Data Structures', 'Version Control'],
    preferredSkills: ['Cloud Computing', 'Agile', 'DevOps'],
    requiredQualifications: ["Bachelor's in Computer Science"],
    recommendedSubjects: ['Mathematics', 'Physics', 'Computer Science'],
    workEnvironment: ['Office', 'Remote', 'Hybrid'],
    keyResponsibilities: ['Write clean maintainable code', 'Collaborate with teams', 'Debug software issues'],
    personalityTraits: ['Analytical', 'Detail-oriented', 'Logical'],
    aptitudeAreas: ['logical', 'numerical', 'analytical'],
    certifications: ['AWS Certified Developer', 'Google Cloud Professional'],
    pathways: { create: [
      { title: 'Junior Developer',   yearsOfExperience: '0-2 years', description: 'Entry-level programming' },
      { title: 'Mid-level Engineer', yearsOfExperience: '2-5 years', description: 'Independent feature development' },
      { title: 'Senior Engineer',    yearsOfExperience: '5+ years',  description: 'Lead technical initiatives' },
    ] },
  },
  {
    title: 'Data Scientist', slug: 'data-scientist',
    description: 'Analyse complex datasets to extract insights and build predictive models.',
    industry: 'Technology', salaryMin: 85000, salaryMax: 200000, currency: 'USD', salaryPeriod: 'annual' as const,
    jobOutlook: 'high_demand' as const, educationLevel: 'master' as const,
    tags: ['data', 'analytics', 'machine learning', 'statistics', 'analytical'],
    requiredSkills: ['Python', 'Statistics', 'Machine Learning', 'SQL'],
    preferredSkills: ['Deep Learning', 'Big Data', 'R'],
    requiredQualifications: ["Bachelor's or Master's in Statistics, Maths, or CS"],
    recommendedSubjects: ['Statistics', 'Mathematics', 'Computer Science'],
    workEnvironment: ['Office', 'Remote'],
    keyResponsibilities: ['Build ML models', 'Analyse datasets', 'Present findings'],
    personalityTraits: ['Curious', 'Analytical', 'investigative'],
    aptitudeAreas: ['numerical', 'logical', 'investigative'],
    certifications: ['Google Data Analytics', 'IBM Data Science'],
    pathways: { create: [
      { title: 'Data Analyst',            yearsOfExperience: '0-2 years', description: 'Data analysis and reporting' },
      { title: 'Data Scientist',          yearsOfExperience: '2-5 years', description: 'Model building' },
      { title: 'Principal Data Scientist', yearsOfExperience: '5+ years', description: 'Strategic AI/ML direction' },
    ] },
  },
  {
    title: 'Medical Doctor', slug: 'medical-doctor',
    description: 'Diagnose and treat illnesses, provide preventive care and health education.',
    industry: 'Healthcare', salaryMin: 120000, salaryMax: 400000, currency: 'USD', salaryPeriod: 'annual' as const,
    jobOutlook: 'high_demand' as const, educationLevel: 'doctoral' as const,
    tags: ['medicine', 'healthcare', 'biology', 'science', 'social'],
    requiredSkills: ['Clinical diagnosis', 'Patient care', 'Medical knowledge', 'Communication'],
    preferredSkills: ['Research', 'Surgical skills'],
    requiredQualifications: ['Medical Degree (MD/MBBS)', 'Medical Licence'],
    recommendedSubjects: ['Biology', 'Chemistry', 'Physics'],
    workEnvironment: ['Hospital', 'Clinic'],
    keyResponsibilities: ['Examine patients', 'Diagnose conditions', 'Prescribe treatments'],
    personalityTraits: ['Empathetic', 'Detail-oriented', 'social'],
    aptitudeAreas: ['numerical', 'verbal', 'investigative'],
    certifications: ['Board Certification', 'ACLS'],
    pathways: { create: [
      { title: 'Medical Student', yearsOfExperience: '0-4 years', description: 'Medical school' },
      { title: 'Resident',        yearsOfExperience: '4-7 years', description: 'Supervised practice' },
      { title: 'Consultant',      yearsOfExperience: '7+ years',  description: 'Specialist expertise' },
    ] },
  },
  {
    title: 'UX Designer', slug: 'ux-designer',
    description: 'Create intuitive user experiences for digital products through research and design.',
    industry: 'Design & Creative', salaryMin: 65000, salaryMax: 150000, currency: 'USD', salaryPeriod: 'annual' as const,
    jobOutlook: 'growing' as const, educationLevel: 'bachelor' as const,
    tags: ['design', 'creativity', 'technology', 'user experience', 'creative'],
    requiredSkills: ['User Research', 'Wireframing', 'Figma', 'Design Thinking'],
    preferredSkills: ['HTML/CSS', 'Motion Design'],
    requiredQualifications: ["Bachelor's in Design or HCI"],
    recommendedSubjects: ['Art & Design', 'Psychology', 'Computer Science'],
    workEnvironment: ['Office', 'Remote', 'Studio'],
    keyResponsibilities: ['Conduct user research', 'Create wireframes', 'Collaborate with developers'],
    personalityTraits: ['Creative', 'Empathetic', 'Collaborative'],
    aptitudeAreas: ['creative', 'logical', 'verbal'],
    certifications: ['Google UX Design Certificate'],
    pathways: { create: [
      { title: 'Junior UX Designer', yearsOfExperience: '0-2 years', description: 'Basic design tasks' },
      { title: 'UX Designer',        yearsOfExperience: '2-5 years', description: 'Full design ownership' },
      { title: 'Design Lead',        yearsOfExperience: '5+ years',  description: 'Team leadership' },
    ] },
  },
  {
    title: 'Civil Engineer', slug: 'civil-engineer',
    description: 'Plan, design, and oversee construction of infrastructure.',
    industry: 'Engineering', salaryMin: 60000, salaryMax: 140000, currency: 'USD', salaryPeriod: 'annual' as const,
    jobOutlook: 'stable' as const, educationLevel: 'bachelor' as const,
    tags: ['engineering', 'construction', 'infrastructure', 'mathematics', 'analytical'],
    requiredSkills: ['AutoCAD', 'Structural Analysis', 'Project Management', 'Mathematics'],
    preferredSkills: ['BIM Software', 'Environmental Assessment'],
    requiredQualifications: ["Bachelor's in Civil Engineering", 'PE Licence'],
    recommendedSubjects: ['Mathematics', 'Physics', 'Chemistry'],
    workEnvironment: ['Office', 'Construction Site', 'Field'],
    keyResponsibilities: ['Design structures', 'Manage projects', 'Ensure safety compliance'],
    personalityTraits: ['Analytical', 'methodical', 'practical'],
    aptitudeAreas: ['numerical', 'logical', 'practical'],
    certifications: ['Professional Engineer (PE)', 'PMP'],
    pathways: { create: [
      { title: 'Graduate Engineer', yearsOfExperience: '0-2 years', description: 'Entry-level design' },
      { title: 'Engineer',          yearsOfExperience: '2-5 years', description: 'Project work' },
      { title: 'Senior Engineer',   yearsOfExperience: '5+ years',  description: 'Complex project leadership' },
    ] },
  },
  {
    title: 'Financial Analyst', slug: 'financial-analyst',
    description: 'Evaluate financial data and provide investment recommendations.',
    industry: 'Finance & Banking', salaryMin: 60000, salaryMax: 130000, currency: 'USD', salaryPeriod: 'annual' as const,
    jobOutlook: 'stable' as const, educationLevel: 'bachelor' as const,
    tags: ['finance', 'investment', 'economics', 'analysis', 'analytical', 'business'],
    requiredSkills: ['Financial Modelling', 'Excel', 'Data Analysis', 'Accounting'],
    preferredSkills: ['Bloomberg', 'Python', 'SQL'],
    requiredQualifications: ["Bachelor's in Finance, Accounting, or Economics"],
    recommendedSubjects: ['Mathematics', 'Economics', 'Business Studies'],
    workEnvironment: ['Office'],
    keyResponsibilities: ['Analyse financial data', 'Create reports', 'Support investment decisions'],
    personalityTraits: ['Analytical', 'methodical', 'enterprising'],
    aptitudeAreas: ['numerical', 'analytical', 'logical'],
    certifications: ['CFA Charter', 'CPA'],
    pathways: { create: [
      { title: 'Junior Analyst',    yearsOfExperience: '0-2 years', description: 'Data gathering' },
      { title: 'Financial Analyst', yearsOfExperience: '2-5 years', description: 'Full financial analysis' },
      { title: 'Finance Manager',   yearsOfExperience: '5+ years',  description: 'Financial leadership' },
    ] },
  },
  {
    title: 'Teacher / Educator', slug: 'teacher-educator',
    description: 'Inspire and educate students across subjects and age groups.',
    industry: 'Education', salaryMin: 35000, salaryMax: 80000, currency: 'USD', salaryPeriod: 'annual' as const,
    jobOutlook: 'stable' as const, educationLevel: 'bachelor' as const,
    tags: ['education', 'teaching', 'communication', 'mentoring', 'social'],
    requiredSkills: ['Curriculum Development', 'Communication', 'Classroom Management'],
    preferredSkills: ['Educational Technology', 'Special Education'],
    requiredQualifications: ["Bachelor's in Education"],
    recommendedSubjects: ['English', 'Psychology'],
    workEnvironment: ['Classroom', 'School', 'Online'],
    keyResponsibilities: ['Deliver lessons', 'Assess progress', 'Communicate with parents'],
    personalityTraits: ['social', 'Empathetic', 'creative', 'Motivational'],
    aptitudeAreas: ['verbal', 'social', 'leadership'],
    certifications: ['Teaching Licence', 'TESOL/TEFL'],
    pathways: { create: [
      { title: 'Student Teacher',    yearsOfExperience: '0-1 years', description: 'Supervised practice' },
      { title: 'Classroom Teacher',  yearsOfExperience: '1-5 years', description: 'Full responsibility' },
      { title: 'Department Head',    yearsOfExperience: '5+ years',  description: 'Leadership' },
    ] },
  },
  {
    title: 'Marketing Manager', slug: 'marketing-manager',
    description: 'Develop marketing strategies to promote products and drive brand awareness.',
    industry: 'Marketing & Advertising', salaryMin: 60000, salaryMax: 140000, currency: 'USD', salaryPeriod: 'annual' as const,
    jobOutlook: 'growing' as const, educationLevel: 'bachelor' as const,
    tags: ['marketing', 'business', 'creativity', 'communication', 'creative', 'enterprising'],
    requiredSkills: ['Digital Marketing', 'Content Strategy', 'Analytics', 'Brand Management'],
    preferredSkills: ['Marketing Automation', 'Paid Advertising'],
    requiredQualifications: ["Bachelor's in Marketing, Business, or Communications"],
    recommendedSubjects: ['Business Studies', 'English', 'Psychology'],
    workEnvironment: ['Office', 'Remote', 'Agency'],
    keyResponsibilities: ['Plan campaigns', 'Manage brand identity', 'Analyse performance'],
    personalityTraits: ['creative', 'enterprising', 'social'],
    aptitudeAreas: ['verbal', 'creative', 'analytical'],
    certifications: ['Google Analytics Certification', 'HubSpot Certification'],
    pathways: { create: [
      { title: 'Marketing Coordinator', yearsOfExperience: '0-2 years', description: 'Campaign support' },
      { title: 'Marketing Specialist',  yearsOfExperience: '2-5 years', description: 'Channel ownership' },
      { title: 'VP / CMO',             yearsOfExperience: '5+ years',  description: 'Executive leadership' },
    ] },
  },
];

// ── Assessment definitions (same as before) ───────────────────────────────────
const ASSESSMENT_DEFS = [
  {
    title: 'Interest Inventory', slug: 'interest-inventory',
    description: 'Discover which fields and activities excite you most.',
    type: 'interest' as const, instructions: 'Choose the option that best describes you. There are no right or wrong answers.',
    estimatedDuration: 8,
    questions: [
      { text: 'Which activities do you most enjoy in your free time?', type: 'multiple_choice' as const, order: 1, weight: 1, category: 'interest',
        options: [
          { text: 'Working with computers, coding, or electronics', value: 'tech',       score: 2, category: 'technology' },
          { text: 'Creating art, music, writing, or designing',    value: 'art',        score: 2, category: 'creative'   },
          { text: 'Helping, teaching, or caring for people',       value: 'social',     score: 2, category: 'social'     },
          { text: 'Solving puzzles, analysing data, or experimenting', value: 'analytical', score: 2, category: 'analytical' },
        ] },
      { text: 'Which school subject do you enjoy most?', type: 'multiple_choice' as const, order: 2, weight: 1, category: 'interest',
        options: [
          { text: 'Mathematics or Physics',            value: 'math',    score: 2, category: 'analytical' },
          { text: 'Biology, Chemistry, or Health',     value: 'science', score: 2, category: 'science'    },
          { text: 'English, Literature, or Languages', value: 'verbal',  score: 2, category: 'verbal'     },
          { text: 'Arts, Design, or Music',            value: 'arts',    score: 2, category: 'creative'   },
        ] },
      { text: 'What kind of work environment appeals to you most?', type: 'multiple_choice' as const, order: 3, weight: 1, category: 'interest',
        options: [
          { text: 'A tech company, lab, or startup',                value: 'tech_env',     score: 2, category: 'technology' },
          { text: 'A hospital, school, or community centre',        value: 'social_env',   score: 2, category: 'social'     },
          { text: 'A creative studio, media house, or design firm', value: 'creative_env', score: 2, category: 'creative'   },
          { text: 'A corporate office, bank, or government body',   value: 'business_env', score: 2, category: 'business'   },
        ] },
      { text: 'Which would you find most fulfilling as a career?', type: 'multiple_choice' as const, order: 4, weight: 1, category: 'interest',
        options: [
          { text: 'Inventing and building new technologies',       value: 'build',    score: 2, category: 'technology' },
          { text: 'Treating patients or improving health',         value: 'heal',     score: 2, category: 'social'     },
          { text: 'Starting and growing a successful business',    value: 'business', score: 2, category: 'business'   },
          { text: 'Designing buildings, products, or media',       value: 'design',   score: 2, category: 'creative'   },
        ] },
      { text: 'How do you prefer to approach problems?', type: 'multiple_choice' as const, order: 5, weight: 1, category: 'interest',
        options: [
          { text: 'Analyse data and apply logical reasoning',         value: 'logic',      score: 2, category: 'analytical' },
          { text: 'Think creatively and try unconventional solutions', value: 'creative',   score: 2, category: 'creative'   },
          { text: 'Collaborate with others and seek diverse input',   value: 'collab',     score: 2, category: 'social'     },
          { text: 'Follow a structured step-by-step method',          value: 'structured', score: 2, category: 'methodical' },
        ] },
      { text: 'Which topics do you find most interesting?', type: 'multiple_choice' as const, order: 6, weight: 1, category: 'interest',
        options: [
          { text: 'Artificial intelligence and the future of tech',   value: 'ai',      score: 2, category: 'technology' },
          { text: 'Human psychology, sociology, and social issues',   value: 'psych',   score: 2, category: 'social'     },
          { text: 'Entrepreneurship, finance, and economics',         value: 'finance', score: 2, category: 'business'   },
          { text: 'Art history, creative writing, cultural studies',  value: 'culture', score: 2, category: 'creative'   },
        ] },
      { text: 'What legacy would you most like to leave?', type: 'multiple_choice' as const, order: 7, weight: 1, category: 'interest',
        options: [
          { text: 'Building technology that improves millions of lives', value: 'tech_legacy', score: 2, category: 'technology' },
          { text: "Directly improving people's wellbeing",              value: 'care_legacy', score: 2, category: 'social'     },
          { text: 'Creating art or literature that inspires generations', value: 'art_legacy', score: 2, category: 'creative'  },
          { text: 'Building a thriving organisation or institution',     value: 'org_legacy',  score: 2, category: 'business'  },
        ] },
      { text: 'Which project would you choose if given free time at school?', type: 'multiple_choice' as const, order: 8, weight: 1, category: 'interest',
        options: [
          { text: 'Build a mobile app or website',             value: 'proj_tech',     score: 2, category: 'technology' },
          { text: 'Organise a community event or charity',     value: 'proj_social',   score: 2, category: 'social'     },
          { text: 'Create a short film, painting, or music',   value: 'proj_art',      score: 2, category: 'creative'   },
          { text: 'Research a scientific or economic problem', value: 'proj_research', score: 2, category: 'analytical' },
        ] },
    ],
  },
  {
    title: 'Aptitude Test', slug: 'aptitude-test',
    description: 'Measures your natural abilities in logical, numerical, and verbal reasoning.',
    type: 'aptitude' as const, instructions: 'Answer each question carefully. Some have a single correct answer.',
    estimatedDuration: 15,
    questions: [
      { text: 'If 6 workers complete a task in 10 days, how many days will 4 workers take?', type: 'multiple_choice' as const, order: 1, weight: 2, category: 'numerical',
        options: [{ text: '15 days', value: '15', score: 2, category: 'numerical' }, { text: '12 days', value: '12', score: 0, category: 'numerical' }, { text: '10 days', value: '10', score: 0, category: 'numerical' }, { text: '8 days', value: '8', score: 0, category: 'numerical' }] },
      { text: 'What comes next? 3, 6, 12, 24, ___', type: 'multiple_choice' as const, order: 2, weight: 2, category: 'logical',
        options: [{ text: '48', value: '48', score: 2, category: 'logical' }, { text: '36', value: '36', score: 0, category: 'logical' }, { text: '30', value: '30', score: 0, category: 'logical' }, { text: '42', value: '42', score: 0, category: 'logical' }] },
      { text: 'Odd one out: Doctor, Nurse, Engineer, Pharmacist', type: 'multiple_choice' as const, order: 3, weight: 2, category: 'verbal',
        options: [{ text: 'Engineer', value: 'engineer', score: 2, category: 'verbal' }, { text: 'Doctor', value: 'doctor', score: 0, category: 'verbal' }, { text: 'Nurse', value: 'nurse', score: 0, category: 'verbal' }, { text: 'Pharmacist', value: 'pharmacist', score: 0, category: 'verbal' }] },
      { text: 'Price drops 20%, then rises 20%. Net change from original?', type: 'multiple_choice' as const, order: 4, weight: 2, category: 'numerical',
        options: [{ text: '4% decrease', value: 'dec4', score: 2, category: 'numerical' }, { text: 'No change', value: 'none', score: 0, category: 'numerical' }, { text: '4% increase', value: 'inc4', score: 0, category: 'numerical' }, { text: '2% decrease', value: 'dec2', score: 0, category: 'numerical' }] },
      { text: 'All mammals are warm-blooded. Whales are mammals. Therefore:', type: 'multiple_choice' as const, order: 5, weight: 2, category: 'logical',
        options: [{ text: 'Whales are warm-blooded', value: 'correct', score: 2, category: 'logical' }, { text: 'All warm-blooded animals are mammals', value: 'wrong1', score: 0, category: 'logical' }, { text: 'Whales are fish', value: 'wrong2', score: 0, category: 'logical' }, { text: 'Cannot be determined', value: 'wrong3', score: 0, category: 'logical' }] },
      { text: 'A train travels 240 km at 80 km/h. How long?', type: 'multiple_choice' as const, order: 6, weight: 2, category: 'numerical',
        options: [{ text: '3 hours', value: '3h', score: 2, category: 'numerical' }, { text: '2.5 hours', value: '2.5h', score: 0, category: 'numerical' }, { text: '4 hours', value: '4h', score: 0, category: 'numerical' }, { text: '2 hours', value: '2h', score: 0, category: 'numerical' }] },
      { text: 'Word most similar to "benevolent"?', type: 'multiple_choice' as const, order: 7, weight: 2, category: 'verbal',
        options: [{ text: 'Kind', value: 'kind', score: 2, category: 'verbal' }, { text: 'Strict', value: 'strict', score: 0, category: 'verbal' }, { text: 'Clever', value: 'clever', score: 0, category: 'verbal' }, { text: 'Cautious', value: 'cautious', score: 0, category: 'verbal' }] },
      { text: 'Complete the pattern: ○ △ □ ○ △ ___', type: 'multiple_choice' as const, order: 8, weight: 2, category: 'logical',
        options: [{ text: '□ (Square)', value: 'square', score: 2, category: 'logical' }, { text: '○ (Circle)', value: 'circle', score: 0, category: 'logical' }, { text: '△ (Triangle)', value: 'triangle', score: 0, category: 'logical' }, { text: '☆ (Star)', value: 'star', score: 0, category: 'logical' }] },
    ],
  },
  {
    title: 'Personality & Skills Profile', slug: 'personality-skills-profile',
    description: 'Understand your natural work style, strengths, and existing skills.',
    type: 'personality' as const, instructions: 'Rate how much each statement describes you from 1 (Not at all) to 5 (Very much).',
    estimatedDuration: 10,
    questions: [
      { text: 'I enjoy leading and organising people towards a shared goal.', type: 'scale' as const, order: 1, weight: 1, category: 'leadership',
        options: [{ text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me', value: '2', score: 1 }, { text: 'Somewhat like me', value: '3', score: 2 }, { text: 'Quite like me', value: '4', score: 3 }, { text: 'Very much like me', value: '5', score: 4 }] },
      { text: 'I enjoy working with numbers, data, and financial information.', type: 'scale' as const, order: 2, weight: 1, category: 'analytical',
        options: [{ text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me', value: '2', score: 1 }, { text: 'Somewhat like me', value: '3', score: 2 }, { text: 'Quite like me', value: '4', score: 3 }, { text: 'Very much like me', value: '5', score: 4 }] },
      { text: 'I feel energised when helping, advising, or caring for others.', type: 'scale' as const, order: 3, weight: 1, category: 'social',
        options: [{ text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me', value: '2', score: 1 }, { text: 'Somewhat like me', value: '3', score: 2 }, { text: 'Quite like me', value: '4', score: 3 }, { text: 'Very much like me', value: '5', score: 4 }] },
      { text: 'I regularly come up with creative or original ideas.', type: 'scale' as const, order: 4, weight: 1, category: 'creative',
        options: [{ text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me', value: '2', score: 1 }, { text: 'Somewhat like me', value: '3', score: 2 }, { text: 'Quite like me', value: '4', score: 3 }, { text: 'Very much like me', value: '5', score: 4 }] },
      { text: 'I prefer structured, well-planned environments.', type: 'scale' as const, order: 5, weight: 1, category: 'methodical',
        options: [{ text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me', value: '2', score: 1 }, { text: 'Somewhat like me', value: '3', score: 2 }, { text: 'Quite like me', value: '4', score: 3 }, { text: 'Very much like me', value: '5', score: 4 }] },
      { text: 'I am comfortable taking calculated risks to achieve bigger goals.', type: 'scale' as const, order: 6, weight: 1, category: 'enterprising',
        options: [{ text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me', value: '2', score: 1 }, { text: 'Somewhat like me', value: '3', score: 2 }, { text: 'Quite like me', value: '4', score: 3 }, { text: 'Very much like me', value: '5', score: 4 }] },
      { text: 'I love researching and deeply understanding complex topics.', type: 'scale' as const, order: 7, weight: 1, category: 'investigative',
        options: [{ text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me', value: '2', score: 1 }, { text: 'Somewhat like me', value: '3', score: 2 }, { text: 'Quite like me', value: '4', score: 3 }, { text: 'Very much like me', value: '5', score: 4 }] },
      { text: 'I prefer hands-on, practical work over sitting at a desk.', type: 'scale' as const, order: 8, weight: 1, category: 'practical',
        options: [{ text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me', value: '2', score: 1 }, { text: 'Somewhat like me', value: '3', score: 2 }, { text: 'Quite like me', value: '4', score: 3 }, { text: 'Very much like me', value: '5', score: 4 }] },
    ],
  },
];

// ── Review templates by status ────────────────────────────────────────────────
const REVIEW_TEMPLATES = {
  approved: {
    feedback: (name: string, career: string) =>
      `${name}'s profile is a strong match for ${career}. Their assessment results and academic background align well with the requirements. I have reviewed their selection and fully endorse this career path. The student demonstrates the analytical ability and motivation necessary to succeed. I recommend they begin building their portfolio immediately.`,
    planOutline: (career: string) =>
      `Focus on obtaining foundational certifications in ${career}. Target entry-level positions within 6–12 months. Join professional associations and attend industry events. Build 2–3 portfolio projects to demonstrate competency.`,
  },
  modified: {
    feedback: (name: string, career: string) =>
      `After reviewing ${name}'s profile, I have modified the career selection slightly. While ${career} is a good fit, I have prioritised careers that better align with their current academic standing and skill set. The student should focus on closing identified skill gaps before committing fully to the primary path.`,
    planOutline: (career: string) =>
      `Address skill gaps in ${career} first through short courses. Consider transitional roles before the primary career. Revisit career selection after completing gap-closing modules.`,
  },
  expanded: {
    feedback: (name: string, career: string) =>
      `${name} shows exceptional potential. Beyond ${career}, I have identified additional related pathways that could maximise their career opportunities. The student's unique combination of skills opens doors to emerging roles that weren't captured in the standard career matching. I recommend they explore the expanded list with an open mind.`,
    planOutline: (career: string) =>
      `Explore all expanded career options provided. Network with professionals in each ${career} area. Consider dual-track development for the first two years. Attend career fairs in the expanded fields.`,
    expandedAdvice: (name: string) =>
      `${name} has a rare combination of technical and interpersonal skills. I strongly recommend exploring roles at the intersection of technology and people — such as product management, UX research, or technology consulting. These paths leverage all identified strengths and have strong growth trajectories in the current market.`,
  },
};

// ── Career plan templates ─────────────────────────────────────────────────────
function makeCareerPlan(studentName: string, careers: { title: string; slug: string }[], _focus: Focus) {
  const primary = careers[0].title;
  return {
    title: `${studentName}'s Career Development Plan`,
    shortTermGoals: [
      `Complete all required certifications for ${primary}`,
      'Build a strong portfolio with 3 real-world projects',
      'Secure an internship or entry-level position within 8 months',
      'Join relevant professional associations and online communities',
    ],
    longTermGoals: [
      `Achieve mid-level ${primary} position within 3 years`,
      'Build expertise in 2–3 specialised areas of the field',
      'Contribute to open-source or community initiatives',
      'Mentor junior professionals and give back to the community',
    ],
    actionSteps: [
      { step: 1, action: `Enrol in an accredited ${primary} certification programme`, timeframe: 'Month 1–2' },
      { step: 2, action: 'Complete online skill-building courses (Coursera/edX/LinkedIn Learning)', timeframe: 'Month 2–4' },
      { step: 3, action: 'Build first portfolio project and publish on GitHub/Behance', timeframe: 'Month 3–5' },
      { step: 4, action: 'Apply for internships and entry-level roles', timeframe: 'Month 5–8' },
      { step: 5, action: 'Seek mentorship from a working professional in the field', timeframe: 'Month 4–6' },
    ],
    resources: [
      'Coursera — Industry-specific courses and specialisations',
      'LinkedIn Learning — Professional development library',
      'Industry association membership (free student tier)',
      'Career office mock interviews and CV review',
    ],
    timeline: '8–12 months to first professional role; 3 years to mid-level position',
    targetCareers: careers.map((c, i) => ({
      careerId: c.slug, careerTitle: c.title,
      compatibilityScore: 88 - i * 8, priority: i + 1,
    })),
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// MAIN SEED
// ──────────────────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n🗑️  Clearing all existing data…');

  // Delete in reverse dependency order
  await prisma.careerPlan.deleteMany({});
  await prisma.counselorReview.deleteMany({});
  await prisma.recommendationSelection.deleteMany({});
  await prisma.recommendation.deleteMany({});
  await prisma.categoryScore.deleteMany({});
  await prisma.answer.deleteMany({});
  await prisma.assessmentResult.deleteMany({});
  await prisma.adviceRating.deleteMany({});
  await prisma.counselorAdvice.deleteMany({});
  await prisma.activity.deleteMany({});
  await prisma.certification.deleteMany({});
  await prisma.talent.deleteMany({});
  await prisma.skill.deleteMany({});
  await prisma.academicRecord.deleteMany({});
  await prisma.studentProfile.deleteMany({});
  await prisma.refreshToken.deleteMany({});
  await prisma.careerPathway.deleteMany({});
  await prisma.career.deleteMany({});
  await prisma.option.deleteMany({});
  await prisma.question.deleteMany({});
  await prisma.assessment.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('✅ Database cleared\n');

  // ── 1. Admins ──────────────────────────────────────────────────────────────
  console.log('👤 Creating admins…');
  const adminPwd = await bcrypt.hash('Admin@1234', 12);

  const admin1 = await prisma.user.create({
    data: {
      firstName: 'System', lastName: 'Admin',
      email: 'admin@talenttracker.com', password: adminPwd,
      role: 'admin', isEmailVerified: true,
    },
  });
  await prisma.user.create({
    data: {
      firstName: 'Dr. Moses', lastName: 'Ibrahim',
      email: 'dr.ibrahim@isbat.ac.ug', password: adminPwd,
      role: 'admin', isEmailVerified: true,
    },
  });
  console.log('  ✅ admin@talenttracker.com  (Admin@1234)');
  console.log('  ✅ dr.ibrahim@isbat.ac.ug  (Admin@1234)');

  // ── 2. Assessments ─────────────────────────────────────────────────────────
  console.log('\n📝 Creating assessments…');
  for (const def of ASSESSMENT_DEFS) {
    await prisma.assessment.create({
      data: {
        title: def.title, slug: def.slug, description: def.description,
        type: def.type, instructions: def.instructions,
        estimatedDuration: def.estimatedDuration,
        totalQuestions: def.questions.length,
        isActive: true, createdById: admin1.id,
        questions: {
          create: def.questions.map((q) => ({
            text: q.text, type: q.type, order: q.order,
            weight: q.weight, category: q.category, isRequired: true,
            options: { create: q.options },
          })),
        },
      },
    });
    console.log(`  ✅ ${def.title}`);
  }

  // Fetch assessment IDs
  const assessments = await prisma.assessment.findMany({
    where: { isActive: true },
    select: { id: true, type: true, title: true },
  });

  // ── 3. Careers ─────────────────────────────────────────────────────────────
  console.log('\n💼 Creating careers…');
  for (const career of CAREERS) {
    await prisma.career.create({ data: career });
  }
  const careerMap = Object.fromEntries(
    (await prisma.career.findMany({ select: { id: true, slug: true, title: true } }))
      .map((c) => [c.slug, c])
  );
  console.log(`  ✅ ${CAREERS.length} careers created`);

  // ── 4. Counselors ──────────────────────────────────────────────────────────
  console.log('\n🎓 Creating counselors…');
  const counselorPwd = await bcrypt.hash('Counsel@1234', 12);
  const counselorUsers: { id: string }[] = [];

  for (const c of COUNSELORS) {
    const user = await prisma.user.create({
      data: {
        firstName: c.firstName, lastName: c.lastName,
        email: c.email, password: await bcrypt.hash(c.pwd, 12),
        role: 'counselor', isEmailVerified: true,
      },
    });
    counselorUsers.push(user);
    console.log(`  ✅ ${c.email}`);
  }
  void counselorPwd;

  // ── 5. Demo student account ────────────────────────────────────────────────
  console.log('\n👩‍🎓 Creating demo student…');
  const studentPwd = await bcrypt.hash('Student@1234', 12);
  const demoStudent = await prisma.user.create({
    data: {
      firstName: 'Demo', lastName: 'Student',
      email: 'student@talenttracker.com', password: studentPwd,
      role: 'student', isEmailVerified: true,
    },
  });
  await prisma.studentProfile.create({
    data: {
      userId: demoStudent.id,
      interests: ['Technology', 'Programming', 'Mathematics', 'Data Science'],
      careerGoals: ['Become a Software Engineer', 'Work in AI', 'Build innovative products'],
      preferredCareerFields: ['Technology', 'Data Science'],
      bio: 'Passionate about technology and problem-solving.',
      institution: 'Demo University', gradeLevel: 'Year 3',
      onboardingCompleted: true, onboardingCompletedAt: new Date(),
      profileCompleteness: 75,
      counselorId: counselorUsers[0].id,
      skills: {
        create: [
          { name: 'Python',          category: 'Programming', proficiencyLevel: 'intermediate' },
          { name: 'Mathematics',     category: 'Academic',    proficiencyLevel: 'advanced' },
          { name: 'Problem Solving', category: 'Analytical',  proficiencyLevel: 'advanced' },
        ],
      },
    },
  });
  console.log('  ✅ student@talenttracker.com  (Student@1234)');

  // ── 6. 20 students with full data ─────────────────────────────────────────
  console.log('\n👩‍🎓 Creating 20 students with complete data…');

  const createdStudentIds: string[] = [];

  for (let i = 0; i < STUDENTS.length; i++) {
    const s = STUDENTS[i];
    const counselorId = counselorUsers[s.counselorIdx].id;

    // Create user
    const user = await prisma.user.create({
      data: {
        firstName: s.firstName, lastName: s.lastName,
        email: s.email,
        password: await bcrypt.hash('Student@1234', 12),
        role: 'student', isEmailVerified: true,
      },
    });

    // Create profile
    await prisma.studentProfile.create({
      data: {
        userId: user.id,
        interests: s.interests,
        careerGoals: s.goals,
        preferredCareerFields: [s.focus],
        bio: `${s.firstName} is a dedicated student passionate about ${s.interests[0].toLowerCase()}.`,
        institution: s.institution, gradeLevel: s.gradeLevel,
        onboardingCompleted: true, onboardingCompletedAt: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000),
        profileCompleteness: 80 + (i % 5) * 4,
        counselorId,
        skills: {
          create: s.skills.map((sk) => ({
            name: sk.name, category: sk.category, proficiencyLevel: sk.level,
          })),
        },
      },
    });

    // Create assessment results
    const scoreProfiles = SCORE_PROFILES[s.focus];
    for (const assessment of assessments) {
      const catScores = scoreProfiles[assessment.type] ?? [];
      const totalScore = catScores.reduce((acc, cs) => acc + cs.score, 0);
      const maxScore   = catScores.reduce((acc, cs) => acc + cs.maxScore, 0);

      const result = await prisma.assessmentResult.create({
        data: {
          studentId: user.id, assessmentId: assessment.id,
          assessmentTitle: assessment.title, assessmentType: assessment.type,
          totalScore, maxScore,
          percentage: maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0,
          status: 'completed',
          startedAt:   new Date(Date.now() - (25 - i) * 24 * 60 * 60 * 1000),
          completedAt: new Date(Date.now() - (24 - i) * 24 * 60 * 60 * 1000),
          timeTaken: 480 + i * 30,
          recommendations: [`Strong ${assessment.type} assessment performance based on ${s.focus} focus.`],
        },
      });

      if (catScores.length > 0) {
        await prisma.categoryScore.createMany({
          data: catScores.map((cs) => ({ ...cs, resultId: result.id })),
        });
      }
    }

    // Create recommendation
    const matchSlugs = CAREER_MATCH[s.focus];
    const careerMatches = matchSlugs.map((slug, mi) => {
      const career = careerMap[slug];
      return {
        careerId: career.id, careerTitle: career.title,
        industry: s.focus, slug,
        salaryMin: 50000, salaryMax: 150000, currency: 'USD', jobOutlook: 'high_demand',
        compatibilityScore: 88 - mi * 8,
        matchReasons: [
          `Strong ${s.focus} interest score aligns with ${career.title}`,
          `Assessment performance supports this career path`,
        ],
        skillGaps: [`Advanced ${matchSlugs[0]} skills`, 'Industry-specific tools'],
        suggestedCourses: [`${career.title} Fundamentals`, 'Professional Development Programme'],
        learningPath: ['Complete core training', 'Build portfolio projects', 'Apply for entry-level roles'],
        estimatedTimeToReach: '6–12 months',
      };
    });

    const rec = await prisma.recommendation.create({
      data: {
        studentId: user.id, isLatest: true, version: 1,
        generatedAt: new Date(Date.now() - (20 - i) * 24 * 60 * 60 * 1000),
        profileSnapshot: {
          interests: s.interests,
          preferredCareerFields: [s.focus],
          careerGoals: s.goals,
          skills: s.skills.map((sk) => sk.name),
          academicSubjects: [],
          assessmentTypes: ['interest', 'aptitude', 'personality'],
          assessmentResultIds: [],
        },
        careerMatches,
        overallInsights: [
          `Your ${s.focus} focus scores are consistently strong across all assessments.`,
          `You are best positioned for careers in ${matchSlugs.slice(0, 2).join(' and ')}.`,
        ],
        strengthAreas:    [s.focus, 'Analytical thinking'],
        developmentAreas: ['Communication skills', 'Industry networking'],
      },
    });

    // Create selection
    const selectedCareers = matchSlugs.slice(0, 2).map((slug, mi) => ({
      careerId: careerMap[slug].id,
      careerTitle: careerMap[slug].title,
      compatibilityScore: 88 - mi * 8,
      industry: s.focus,
    }));

    const selection = await prisma.recommendationSelection.create({
      data: {
        recommendationId: rec.id,
        studentId: user.id,
        selectedCareers,
        note: `I am interested in ${selectedCareers[0].careerTitle} as my primary career goal and ${selectedCareers[1]?.careerTitle ?? 'a related field'} as a secondary option.`,
        createdAt: new Date(Date.now() - (18 - i) * 24 * 60 * 60 * 1000),
      },
    });

    // Create review (if not pending)
    if (s.reviewStatus !== 'pending') {
      const primaryCareer = careerMap[matchSlugs[0]];
      const tmpl = REVIEW_TEMPLATES[s.reviewStatus];
      const fullName = `${s.firstName} ${s.lastName}`;

      const review = await prisma.counselorReview.create({
        data: {
          selectionId: selection.id,
          counselorId,
          studentId: user.id,
          status: s.reviewStatus,
          feedback: tmpl.feedback(fullName, primaryCareer.title),
          planOutline: tmpl.planOutline(primaryCareer.title),
          modifiedCareers: s.reviewStatus === 'modified' ? selectedCareers : undefined,
          expandedAdvice: s.reviewStatus === 'expanded'
            ? REVIEW_TEMPLATES.expanded.expandedAdvice(fullName)
            : null,
          studentRating: s.rating ?? null,
          studentFeedback: s.rating
            ? s.rating >= 4
              ? 'The counselor provided very helpful and actionable guidance. I feel more confident about my career direction.'
              : 'The counselor reviewed my profile but I felt I needed more personalised guidance.'
            : null,
          ratedAt: s.rating ? new Date(Date.now() - (5 - (i % 5)) * 24 * 60 * 60 * 1000) : null,
          createdAt: new Date(Date.now() - (15 - i) * 24 * 60 * 60 * 1000),
        },
      });

      // Create career plan
      const planData = makeCareerPlan(
        s.firstName,
        matchSlugs.slice(0, 2).map((slug) => careerMap[slug]),
        s.focus
      );

      await prisma.careerPlan.create({
        data: {
          studentId: user.id,
          reviewId: review.id,
          title: planData.title,
          targetCareers: planData.targetCareers,
          shortTermGoals: planData.shortTermGoals,
          longTermGoals: planData.longTermGoals,
          actionSteps: planData.actionSteps,
          resources: planData.resources,
          timeline: planData.timeline,
          status: 'active',
        },
      });
    }

    createdStudentIds.push(user.id);

    const statusEmoji = s.reviewStatus === 'pending' ? '⏳' : s.reviewStatus === 'approved' ? '✅' : s.reviewStatus === 'modified' ? '🔧' : '🔍';
    console.log(`  ${statusEmoji} ${s.firstName} ${s.lastName} → Counselor ${s.counselorIdx + 1} [${s.reviewStatus}${s.rating ? ` ⭐${s.rating}` : ''}]`);
  }

  // ── 7. Counselor advice posts ──────────────────────────────────────────────
  console.log('\n📢 Creating counselor advice posts…');

  type AdvicePost = {
    title: string; content: string; category: string;
    contactEmail?: string; contactOffice?: string;
    ratingStudentIndices: number[]; ratings: number[];
  };

  const ADVICE_DATA: { counselorIdx: number; posts: AdvicePost[] }[] = [
    {
      counselorIdx: 0, // Sarah Okonkwo
      posts: [
        {
          title: 'How to Choose the Right Tech Career in 2025',
          content: `The technology sector offers dozens of career paths — software engineering, data science, cybersecurity, UX design, product management, and more. Many students feel overwhelmed deciding where to focus.

Here is my advice: start with your natural strengths, not just current trends.

If you love logical problem-solving and building things, software engineering or backend development is a natural fit. If you enjoy finding patterns in data and storytelling through numbers, data science or analytics may be your path. If you care deeply about how products feel and work, explore UX/UI design.

Trends matter — AI, cloud computing, and cybersecurity are all growing fast. But chasing trends without a genuine interest often leads to burnout. Build your foundation in an area you enjoy, then add trending skills on top.

Practical steps:
• Complete the Isbat assessments honestly — your scores will confirm what you already feel
• Try a short online project in each area you are considering (e.g., build a website vs. analyse a dataset)
• Talk to working professionals via LinkedIn — most are happy to spend 15 minutes with a curious student
• Do not wait until graduation to start — a small portfolio built now is worth more than grades alone

My door is open if you want to discuss your specific situation.`,
          category: 'tech',
          contactEmail: 'counselor@talenttracker.com',
          contactOffice: 'Room 204, Career Services Block',
          ratingStudentIndices: [0, 1, 3, 9], ratings: [5, 5, 4, 5],
        },
        {
          title: 'How to Ace Your First Job Interview',
          content: `Your first job interview can feel terrifying — but it does not have to be. Here is what I have learned from guiding hundreds of students through this process.

Before the interview:
Research the company thoroughly. Know their product, their values, their recent news. Employers are impressed when candidates demonstrate genuine interest, not just generic enthusiasm. Prepare 3–5 stories using the STAR method (Situation, Task, Action, Result) that demonstrate your key skills. Practice out loud — not just in your head.

During the interview:
Listen carefully before answering. Take a moment to think. It is better to pause and answer well than to rush and ramble. Ask thoughtful questions at the end — "What does success look like in this role in the first 90 days?" shows maturity.

For technical roles:
Be honest about what you know and do not know. Interviewers respect candidates who say "I haven't worked with that yet, but here is how I would approach learning it" far more than those who bluff.

After the interview:
Send a thank-you email within 24 hours. Reference something specific from the conversation. It takes 5 minutes and very few candidates do it — this alone can set you apart.

Your confidence will grow with each interview. Treat every interview — even rejections — as practice.`,
          category: 'general',
          contactEmail: 'counselor@talenttracker.com',
          ratingStudentIndices: [0, 2, 4, 6, 9], ratings: [5, 4, 5, 5, 4],
        },
        {
          title: 'Building a LinkedIn Profile That Gets Noticed',
          content: `LinkedIn is no longer optional for students — it is your digital career identity. Recruiters search it daily, and a strong profile can open doors that CVs alone cannot.

The essentials:
• Professional photo: a clear, well-lit headshot (not a party photo). You do not need a studio — a plain wall and good natural light work fine.
• Headline: do not just put "Student at X University." Use your headline to signal your direction — "Aspiring Data Scientist | Python | Machine Learning Enthusiast"
• About section: write in first person. Tell your story — what drives you, what you have done, where you are heading. Keep it to 3–5 short paragraphs.
• Experience: include internships, part-time work, volunteering, and university projects. Every experience counts when you are starting out.
• Skills: add relevant skills and seek endorsements from classmates, lecturers, or project partners.
• Connections: connect with classmates, lecturers, alumni, and professionals you meet. Quality matters, but you need at least 100+ connections to appear in more searches.

The secret weapon: post content.
Students who post (even occasionally) about what they are learning, working on, or thinking about become visible in their field. One thoughtful post per month is enough to build a presence.

Start today — not after graduation.`,
          category: 'general',
          contactEmail: 'counselor@talenttracker.com',
          ratingStudentIndices: [1, 3, 7], ratings: [4, 5, 4],
        },
        {
          title: 'Why Internships Matter More Than You Think',
          content: `I meet many students who treat internships as optional extras — something to do if there is time. By the time they graduate, they often regret this.

Here is the truth: your degree gets you an interview. Your internship experience gets you the job.

What internships actually give you:
1. Real-world skills. Classroom learning and professional practice are different. Internships bridge that gap in ways no course can replicate.
2. A professional network. The people you work with during an internship become your references, your LinkedIn connections, and sometimes your future colleagues or employers.
3. Clarity. Many students discover during an internship that they love (or hate) a particular type of work. This information is invaluable — better to find out now than three years into a career.
4. Confidence. Knowing you have operated in a real professional environment changes how you carry yourself in interviews and at work.

How to find one:
• Start with your university's career office and alumni network
• Search LinkedIn, Glassdoor, and local job boards
• Reach out directly to companies you admire — a cold email with a clear, polite message often works
• Do not wait for advertised positions; many companies take interns without formally posting

Start applying in your second year. Do not wait until final year.`,
          category: 'career',
          contactEmail: 'counselor@talenttracker.com',
          contactOffice: 'Room 204, Career Services Block',
          ratingStudentIndices: [0, 1, 2, 5, 8], ratings: [5, 5, 4, 3, 5],
        },
      ],
    },
    {
      counselorIdx: 1, // James Mwangi
      posts: [
        {
          title: 'Finance vs Accounting: Which Path is Right for You?',
          content: `Students often confuse finance and accounting, or assume they are interchangeable. They are related but distinct — and choosing the right one early can shape your entire career trajectory.

Accounting is the language of business — it involves recording, classifying, and summarising financial transactions. Accountants ensure accuracy, compliance, and integrity of financial records. If you like structure, precision, rules, and order, accounting is likely your fit. Career paths include auditing, tax, management accounting, and financial control.

Finance is about decision-making with money — investment, risk management, capital allocation, and value creation. Finance professionals analyse data to help businesses and individuals make strategic choices. If you enjoy strategic thinking, markets, and working with uncertainty, finance suits you better. Career paths include investment banking, portfolio management, corporate finance, and financial analysis.

The overlap:
Both require strong numerical ability and attention to detail. Many roles blend both disciplines — especially in smaller organisations.

My recommendation:
If you are naturally precise and methodical, start with accounting (CPA/ACCA qualifications are powerful). If you are more strategic and enjoy economic thinking, target finance (CFA is the gold standard). You can always cross over later.

Come see me if you want to talk through your assessment scores alongside this decision — the two are very much connected.`,
          category: 'business',
          contactEmail: 'james.mwangi@isbat.ac.ug',
          contactOffice: 'Block B, Office 12',
          ratingStudentIndices: [5, 10, 11, 15], ratings: [4, 5, 4, 3],
        },
        {
          title: 'Networking Tips for Business Students',
          content: `In business careers, who you know is often as important as what you know. But networking intimidates most students — it feels fake, awkward, or transactional. Here is how to do it authentically.

Shift your mindset:
Networking is not about collecting contacts — it is about building genuine relationships over time. Approach every interaction with curiosity: "What can I learn from this person?" rather than "What can I get from them?"

Where to start:
• Your university alumni network is gold. People who went to your institution are often willing to help — they remember what it was like to be in your position.
• Industry events, career fairs, and professional association meetings are designed for exactly this purpose. Attend even if you feel unprepared.
• LinkedIn: connect with a personalised note ("I'm a student interested in finance at your firm — I'd love to learn from your experience"). Most people respond positively to genuine curiosity.

Keeping the relationship alive:
• Follow up within 48 hours after meeting someone. Reference something specific you discussed.
• Check in occasionally — share an article relevant to their work, congratulate them on a promotion, comment meaningfully on their posts.
• Give before you ask. Offer value when you can, even as a student — share a resource, make an introduction, offer feedback.

The best time to build your network is before you need it. Start now.`,
          category: 'business',
          contactEmail: 'james.mwangi@isbat.ac.ug',
          ratingStudentIndices: [5, 6, 11], ratings: [5, 4, 4],
        },
        {
          title: 'Understanding the African Job Market in 2025',
          content: `Many students prepare for careers as though they will be working in Europe or North America — using templates, strategies, and expectations built for those markets. If you are planning to work in Africa, you need a different lens.

What is growing:
• Technology and fintech are exploding across the continent — Nigeria, Kenya, Ghana, Egypt, and South Africa lead, but the wave is spreading. Mobile money, digital banking, and e-commerce are creating thousands of new roles annually.
• Healthcare demand is significant and growing — there are still severe shortages of doctors, nurses, and allied health professionals in most markets.
• Infrastructure and engineering remain in high demand as urbanisation accelerates.
• Education technology and services are growing rapidly, especially post-pandemic.

What is different about the African job market:
• Relationships matter enormously. Many positions are filled through trusted networks before being advertised. Being visible and connected in your field is essential.
• Formal qualifications still carry significant weight, but practical skills and demonstrated work are increasingly valued by modern employers.
• Entrepreneurship is a genuine and respected path — not a fallback. Many of the most impactful careers in Africa are built through building something, not joining something.

My advice:
Understand the specific market in the country (or countries) where you want to work. Research the top employers, the key challenges, and the growing sectors. Be prepared to start smaller than you might expect and grow quickly.

Book a session with me if you want to map your career goals to specific African market opportunities.`,
          category: 'general',
          contactEmail: 'james.mwangi@isbat.ac.ug',
          contactOffice: 'Block B, Office 12',
          ratingStudentIndices: [5, 7, 9, 14, 16], ratings: [5, 4, 5, 4, 5],
        },
      ],
    },
    {
      counselorIdx: 2, // Dr. Amina Sow
      posts: [
        {
          title: 'Healthcare Careers Beyond Medicine',
          content: `When students say they want to "work in healthcare," most mean they want to become a doctor. Medicine is a wonderful and important career — but the healthcare ecosystem is vast, and there are many equally impactful and rewarding paths.

Allied health professions:
• Physiotherapy and occupational therapy — helping patients recover movement and independence
• Pharmacy — medication management, patient education, and growing roles in clinical settings
• Nursing — one of the most versatile healthcare careers, with specialisations ranging from critical care to mental health to midwifery
• Medical laboratory science — the diagnostics that guide every clinical decision
• Radiography and medical imaging — increasingly tech-driven and high-demand
• Nutrition and dietetics — growing rapidly as chronic disease prevention becomes a priority

Health systems and public health:
• Health administration and hospital management
• Public health and epidemiology — designing programmes that help entire populations
• Health informatics — combining healthcare with data and technology

Why consider these paths:
Many of these careers have shorter training pathways than medicine, are equally valued by patients and communities, and in some cases have better work-life balance. Globally, allied health professionals are in severe shortage.

If you have a strong science background and care about helping people but are unsure about the demands of medicine specifically, come and talk to me. We can explore what genuinely matches your strengths and lifestyle goals.`,
          category: 'healthcare',
          contactEmail: 'amina.sow@isbat.ac.ug',
          contactOffice: 'Health Sciences Block, Room 7',
          ratingStudentIndices: [2, 8, 12, 14], ratings: [5, 5, 5, 4],
        },
        {
          title: 'How to Study Effectively: Evidence-Based Strategies',
          content: `Most students study by reading notes repeatedly and hoping it sticks. Research is clear: this is one of the least effective study methods available. Here are the strategies that actually work.

Active recall:
Close your notes and try to retrieve information from memory. Use flashcards, practice papers, or simply write down everything you can remember on a blank page. This is uncomfortable — which is exactly why it works. Struggling to retrieve information strengthens memory far more than passive re-reading.

Spaced repetition:
Review material at increasing intervals — after 1 day, then 3 days, then a week, then two weeks. Apps like Anki automate this for you. Cramming produces short-term retention; spacing produces long-term mastery.

Interleaving:
Mix different subjects or topics in a single study session rather than spending three hours on one thing. This feels harder but produces deeper understanding and better transfer of knowledge.

Elaborative interrogation:
After learning a fact, ask yourself "Why is this true?" and "How does this connect to what I already know?" This builds conceptual networks rather than isolated facts.

The Feynman technique:
Explain any concept you are studying in simple language, as though teaching a 12-year-old. Where you struggle to explain clearly, you have found a gap in your own understanding. Go back and fill it.

What to avoid:
Highlighting, re-reading, and summarising feel productive but research shows they produce minimal learning benefit compared to the strategies above.

Apply these techniques starting today — not next semester.`,
          category: 'education',
          contactEmail: 'amina.sow@isbat.ac.ug',
          ratingStudentIndices: [0, 1, 8, 9, 10, 17], ratings: [5, 5, 5, 5, 4, 5],
        },
        {
          title: 'Mental Health and Career Pressure: What No One Talks About',
          content: `Career planning puts enormous pressure on students — and many suffer in silence because asking for help feels like admitting weakness. I want to address this directly.

What I see regularly:
Students comparing themselves to peers on social media who appear to have everything figured out (they do not). Students paralysed by the fear of choosing the "wrong" career. Students burning out trying to excel academically while also building the perfect LinkedIn profile, completing internships, and managing family expectations.

The reality:
Most successful professionals changed direction multiple times. The career path you choose at 20 is not a life sentence — it is a starting point. What matters far more than picking the "perfect" career now is developing transferable skills, building genuine relationships, and staying curious.

Signs you may need support:
• Persistent anxiety about the future that interferes with daily life
• Difficulty concentrating or sleeping
• Loss of interest in activities you used to enjoy
• Feeling of hopelessness about your prospects

These are not signs of weakness — they are signals that you need additional support, just as a physical symptom would prompt you to see a doctor.

What to do:
Talk to someone you trust — a friend, family member, or counsellor. Our career counselling service is also a confidential space where you can discuss not just career plans but the anxiety that sometimes surrounds them.

You do not have to figure this out alone.`,
          category: 'general',
          contactEmail: 'amina.sow@isbat.ac.ug',
          contactOffice: 'Health Sciences Block, Room 7',
          ratingStudentIndices: [2, 4, 6, 12, 18], ratings: [5, 5, 5, 5, 5],
        },
      ],
    },
    {
      counselorIdx: 3, // Richard Boateng
      posts: [
        {
          title: 'Engineering in Africa: Opportunities and Challenges',
          content: `Africa is urbanising faster than any other continent. Infrastructure, energy, water, transport, and housing demands are growing enormously — and they need engineers.

Where the opportunities are:
• Civil and structural engineering: Road networks, bridges, housing, and urban infrastructure projects are underway across the continent at scale.
• Electrical and renewable energy: Africa has exceptional solar and wind potential. There is enormous demand for engineers who can design and maintain renewable energy systems, particularly for rural electrification.
• Water and sanitation engineering: Clean water access remains a critical challenge. Engineers who specialise in water systems are needed urgently.
• Mining and petroleum engineering: Resource-rich countries continue to need engineers for extraction, processing, and environmental management.
• Telecommunications: The rapid expansion of mobile and internet infrastructure creates ongoing demand for telecoms engineers.

The challenges:
• Many countries lack mature professional licensing frameworks, though this is improving
• Project funding can be inconsistent and politically driven
• Brain drain — engineers trained locally often move abroad for better compensation

How to position yourself:
• Obtain internationally recognised qualifications (PE, CEng, or equivalent)
• Gain experience on real projects as early as possible — construction sites, infrastructure projects, consulting firms
• Build skills in project management alongside technical engineering
• Consider the intersection of engineering and technology — smart infrastructure, environmental engineering, and digital construction are growth areas

Engineering in Africa is not just a career — it is a way to shape the continent's future.`,
          category: 'engineering',
          contactEmail: 'richard.boateng@isbat.ac.ug',
          contactOffice: 'Engineering Faculty, Office 3',
          ratingStudentIndices: [7, 15, 13], ratings: [4, 3, 4],
        },
        {
          title: 'How to Build Your Engineering Portfolio as a Student',
          content: `Engineering employers want to see that you can actually apply what you have learned — not just pass exams. A strong portfolio demonstrates this in a way your transcript cannot.

What to include:
• Academic projects: Final year and capstone projects are the obvious starting point. Document them properly — what problem did you solve? What was your design process? What were the results?
• Personal or self-initiated projects: Build something. Design something. Even small projects on your own time show initiative and genuine interest.
• Internship and work experience contributions: Where you have worked on real projects (even in a junior capacity), document your specific contributions, not just the project in general.
• Any research or publications: Papers, conference presentations, or even well-researched technical blog posts demonstrate depth.
• Software tools and software you have used: CAD software, simulation tools, analysis programmes — list them and demonstrate them where possible.

How to present it:
• A clean PDF portfolio is still effective and universally accessible
• A personal website or GitHub profile is increasingly expected, especially for engineers with any software component to their work
• Use visuals — drawings, models, photos, charts. Engineering is a visual discipline.

Common mistakes to avoid:
• Vague descriptions ("I worked on a bridge design project") — be specific about your role and contribution
• No outcomes — what did your work achieve or produce?
• Outdated content — keep it current and remove weak early work as your portfolio strengthens

Start documenting your projects now, even informally. You cannot go back and reconstruct what you did two years ago.`,
          category: 'engineering',
          contactEmail: 'richard.boateng@isbat.ac.ug',
          ratingStudentIndices: [7, 15], ratings: [4, 3],
        },
        {
          title: 'Time Management for Busy Students',
          content: `Engineering programmes are demanding — lab sessions, group projects, lengthy assignments, and heavy reading loads all compete for your time. Most students who struggle academically do not lack intelligence — they lack a system.

The core principle:
You cannot manage time — you can only manage your choices about how to spend it. Every hour you spend is a decision, whether you make it consciously or not.

What actually works:
• Time blocking: Assign specific blocks of time to specific tasks in your calendar. Treat them as fixed appointments. Unscheduled time gets filled by distraction.
• Weekly planning ritual: Every Sunday, spend 20 minutes reviewing the week ahead. What are the 3 most important things you need to accomplish? What deadlines are approaching? What does each day look like?
• The two-minute rule: If a task takes less than two minutes, do it immediately rather than adding it to a list.
• Managing energy, not just time: You think more clearly at certain times of day. Schedule your hardest intellectual work for when you are at your best — for most people, this is morning.
• Single-tasking: Multitasking is largely a myth for cognitively demanding work. Focus on one thing until it is done.

What to stop doing:
• Checking your phone during study sessions (put it in another room)
• Starting assignments the night before they are due
• Attending to every interruption immediately — batch your responses to messages

The goal is not to be busy — it is to produce results. A focused four-hour study session is worth more than eight hours of distracted half-work.`,
          category: 'general',
          contactEmail: 'richard.boateng@isbat.ac.ug',
          contactOffice: 'Engineering Faculty, Office 3',
          ratingStudentIndices: [7, 3, 11, 16], ratings: [5, 4, 4, 5],
        },
      ],
    },
    {
      counselorIdx: 4, // Dr. Priya Patel
      posts: [
        {
          title: 'The Power of Mentorship in Career Development',
          content: `One of the most consistent findings in career research is that people with mentors advance faster, earn more, and report higher job satisfaction than those without. Yet most students never seek a mentor — often because they do not know how or feel they have nothing to offer in return.

What a mentor actually does:
A good mentor does not tell you what to do with your life. They share their own experience, help you see your blind spots, make introductions on your behalf, and give you honest feedback that friends and family often avoid.

How to find one:
• Look within your university first — alumni networks, faculty members, and visiting lecturers are accessible and often willing
• Professional associations in your field usually have formal mentoring programmes for students
• LinkedIn is powerful for reaching professionals in your target field. A personalised, genuine message with a specific reason for reaching out works far better than a generic request.

What makes a good mentoring relationship:
• Clarity about what you are hoping to learn or achieve — come with questions, not just problems
• Respect for their time — prepare for every meeting, follow through on what you commit to, give updates
• Two-way value — as you grow, look for ways to offer value back (share research, make introductions, provide a different generational perspective)

How many mentors:
You do not need one perfect mentor. Many successful professionals have several informal mentors for different aspects of their development — a technical expert, a leadership role model, someone who navigated a similar background.

The best time to find a mentor is before you desperately need one. Start building these relationships now.`,
          category: 'career',
          contactEmail: 'priya.patel@isbat.ac.ug',
          contactOffice: 'Student Affairs Block, Room 15',
          ratingStudentIndices: [16, 17, 4, 0], ratings: [5, 5, 5, 5],
        },
        {
          title: 'How to Handle Career Setbacks and Rejections',
          content: `Rejection is an inevitable part of every career journey — and how you respond to it often matters more than the rejection itself.

The statistics that should comfort you:
Every successful professional has been rejected — from jobs, promotions, programmes, and opportunities. The rejection that stings the most often precedes the opportunity that changes everything. J.K. Rowling was rejected by 12 publishers. The founders of Airbnb were turned down by seven investors before getting funded. These are not exceptions — they are the rule.

How to process rejection productively:
1. Allow yourself to feel disappointed — briefly. Suppressing it does not help. But set a time limit: a day, not a week.
2. Seek specific feedback where possible. "What could I have done differently?" is a powerful question. Not every rejection comes with feedback, but when it does, treat it as data, not judgment.
3. Separate the outcome from your worth. Being rejected for a role means you were not the best fit for that particular opportunity at that particular time. It says nothing permanent about your potential.
4. Keep moving. The antidote to rejection is action. Apply for the next thing. Start the next project. The people who succeed are usually the ones who simply did not stop.

What not to do:
• Do not catastrophise ("I will never get a good job")
• Do not compare your journey to others — you are seeing their highlights, not their rejections
• Do not give up on a goal after a single (or several) setbacks — persistence is underrated

You will face setbacks. Plan for it. Build your resilience before you need it.`,
          category: 'general',
          contactEmail: 'priya.patel@isbat.ac.ug',
          ratingStudentIndices: [16, 17, 6, 12, 18], ratings: [5, 5, 4, 5, 5],
        },
      ],
    },
    {
      counselorIdx: 5, // Florence Nakamura
      posts: [
        {
          title: 'Creative Careers: How to Turn Your Passion Into a Profession',
          content: `Many students with creative talents are told — often by well-meaning family members — to pursue a "safe" career and keep creativity as a hobby. I want to offer a different perspective.

The creative economy is real and growing:
Design, media, advertising, content creation, film, music, gaming, fashion, and architecture collectively employ millions of people globally. The rise of digital platforms has dramatically lowered the barriers to entry and created entirely new career categories that did not exist a decade ago.

What makes creative careers sustainable:
The students who build lasting creative careers are not just talented — they treat their craft as a business. This means:
• Building a strong, documented portfolio from the very beginning
• Developing a personal brand and online presence (Instagram, Behance, YouTube, TikTok depending on your medium)
• Learning the business side — pricing, contracts, client management, and marketing
• Building a network within the creative community — collaborations, referrals, and community participation
• Developing complementary technical skills — for example, a graphic designer who understands web development or a filmmaker who understands editing software deeply

The hybrid path:
Many successful creative professionals combine their creative work with a related professional role — a UX designer at a tech company, a marketing manager at a brand, a content director at a media house. This provides stability while allowing creative expression. There is no shame in this — it is often a very strong strategy.

Your passion is valid. The question is not whether to pursue creativity, but how to build a sustainable career around it. Book a session with me and we will map it out.`,
          category: 'creative',
          contactEmail: 'florence.nakamura@isbat.ac.ug',
          contactOffice: 'Creative Arts Building, Ground Floor',
          ratingStudentIndices: [4, 10, 18, 1], ratings: [5, 5, 5, 4],
        },
        {
          title: 'Personal Branding for Students: Why It Matters Now',
          content: `Your personal brand is your professional reputation — what people think of when they hear your name. In the digital age, students are building (or failing to build) their brand whether they realise it or not.

Why it matters:
Employers increasingly search candidates online before interviews. What they find — or do not find — shapes their impression before you have said a word. Students with a strong, coherent online presence stand out significantly.

The three pillars of student personal branding:

1. Visibility — Are you findable?
• Complete LinkedIn profile (see my previous post on this)
• Portfolio website or relevant platform presence (GitHub for developers, Behance for designers, etc.)
• Consistent professional name and photo across platforms

2. Expertise — What are you known for?
• Post content about what you are learning and building — tutorials, reflections, project write-ups
• Comment thoughtfully on relevant discussions in your field
• Share your perspective — opinions expressed respectfully build more brand than neutral content

3. Consistency — Does your presence tell a coherent story?
• Your bio, content, and communication should align around a clear professional direction
• Inconsistency creates confusion; clarity creates opportunity

Common mistakes:
• Sharing potentially embarrassing content on platforms that employers will see
• Having no presence at all — invisibility is not neutral; it raises questions
• Trying to maintain too many platforms — pick two or three and do them well

Start with LinkedIn and one platform specific to your field. Build from there.`,
          category: 'career',
          contactEmail: 'florence.nakamura@isbat.ac.ug',
          ratingStudentIndices: [18, 10, 4], ratings: [5, 4, 5],
        },
      ],
    },
  ];

  let totalAdvicePosts = 0;
  for (const counselorData of ADVICE_DATA) {
    const counselor = counselorUsers[counselorData.counselorIdx];
    for (const post of counselorData.posts) {
      const advice = await prisma.counselorAdvice.create({
        data: {
          counselorId: counselor.id,
          title: post.title,
          content: post.content,
          category: post.category,
          isPublic: true,
          contactEmail: post.contactEmail,
          contactOffice: post.contactOffice,
          createdAt: new Date(Date.now() - Math.floor(Math.random() * 20) * 24 * 60 * 60 * 1000),
        },
      });

      // Add ratings from students
      for (let r = 0; r < post.ratingStudentIndices.length; r++) {
        const studentIdx = post.ratingStudentIndices[r];
        const studentId  = createdStudentIds[studentIdx];
        if (studentId) {
          await prisma.adviceRating.create({
            data: {
              adviceId: advice.id,
              userId:   studentId,
              rating:   post.ratings[r],
            },
          });
        }
      }

      totalAdvicePosts++;
    }
    console.log(`  ✅ ${COUNSELORS[counselorData.counselorIdx].firstName} ${COUNSELORS[counselorData.counselorIdx].lastName}: ${counselorData.posts.length} posts`);
  }
  console.log(`  📝 Total advice posts: ${totalAdvicePosts}`);

  // ── Summary ────────────────────────────────────────────────────────────────
  const counts = {
    users:     await prisma.user.count(),
    students:  await prisma.user.count({ where: { role: 'student' } }),
    counselors:await prisma.user.count({ where: { role: 'counselor' } }),
    admins:    await prisma.user.count({ where: { role: 'admin' } }),
    profiles:  await prisma.studentProfile.count(),
    results:   await prisma.assessmentResult.count(),
    recs:      await prisma.recommendation.count(),
    selections:await prisma.recommendationSelection.count(),
    reviews:   await prisma.counselorReview.count(),
    plans:     await prisma.careerPlan.count(),
    advice:    await prisma.counselorAdvice.count(),
    ratings:   await prisma.adviceRating.count(),
  };

  console.log('\n─────────────────────────────────────────────────────────');
  console.log('✅ SEED COMPLETE');
  console.log('─────────────────────────────────────────────────────────');
  console.log(`  👤 Total users:       ${counts.users}`);
  console.log(`     Admins:            ${counts.admins}`);
  console.log(`     Counselors:        ${counts.counselors}`);
  console.log(`     Students:          ${counts.students}`);
  console.log(`  📋 Student profiles:  ${counts.profiles}`);
  console.log(`  📊 Assessment results: ${counts.results}`);
  console.log(`  🎯 Recommendations:   ${counts.recs}`);
  console.log(`  📌 Selections:        ${counts.selections}`);
  console.log(`  🔍 Counselor reviews: ${counts.reviews}`);
  console.log(`  📄 Career plans:      ${counts.plans}`);
  console.log(`  📢 Advice posts:      ${counts.advice}`);
  console.log(`  ⭐ Advice ratings:    ${counts.ratings}`);
  console.log('─────────────────────────────────────────────────────────');
  console.log('\nDemo login credentials (password: as shown):');
  console.log('  Admin:     admin@talenttracker.com     / Admin@1234');
  console.log('  Admin 2:   dr.ibrahim@isbat.ac.ug      / Admin@1234');
  console.log('  Counselor: counselor@talenttracker.com / Counsel@1234');
  console.log('  Student:   student@talenttracker.com   / Student@1234');
  console.log('\nAll 20 Isbat students: password = Student@1234');
  console.log('All 6 counselors:     password = Counsel@1234');
  console.log('─────────────────────────────────────────────────────────\n');
}

main().catch(console.error).finally(() => prisma.$disconnect());
