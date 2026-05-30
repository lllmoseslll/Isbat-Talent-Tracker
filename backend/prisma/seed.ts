import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database…');

  // ── Admin ─────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.upsert({
    where:  { email: 'admin@talenttracker.com' },
    update: {},
    create: {
      firstName: 'System', lastName: 'Admin',
      email: 'admin@talenttracker.com', password: adminPassword,
      role: 'admin', isEmailVerified: true,
    },
  });
  console.log('✅ Admin:    admin@talenttracker.com / Admin@1234');

  // ── Demo Counselor ────────────────────────────────────────────────────────
  const counselorPassword = await bcrypt.hash('Counsel@1234', 12);
  await prisma.user.upsert({
    where:  { email: 'counselor@talenttracker.com' },
    update: {},
    create: {
      firstName: 'Sarah', lastName: 'Okonkwo',
      email: 'counselor@talenttracker.com', password: counselorPassword,
      role: 'counselor', isEmailVerified: true,
    },
  });
  console.log('✅ Counselor: counselor@talenttracker.com / Counsel@1234');

  // ── Demo Student ──────────────────────────────────────────────────────────
  const studentPassword = await bcrypt.hash('Student@1234', 12);
  const student = await prisma.user.upsert({
    where:  { email: 'student@talenttracker.com' },
    update: {},
    create: {
      firstName: 'Demo', lastName: 'Student',
      email: 'student@talenttracker.com', password: studentPassword,
      role: 'student', isEmailVerified: true,
    },
  });

  await prisma.studentProfile.upsert({
    where:  { userId: student.id },
    update: {},
    create: {
      userId: student.id,
      interests:             ['Technology', 'Programming', 'Mathematics', 'Data Science'],
      careerGoals:           ['Become a Software Engineer', 'Work in AI', 'Build innovative products'],
      preferredCareerFields: ['Technology', 'Data Science'],
      bio:                   'Passionate about technology and problem-solving. Strong analytical background.',
      institution:           'Demo University',
      gradeLevel:            'Year 3',
      onboardingCompleted:   true,
      onboardingCompletedAt: new Date(),
      profileCompleteness:   75,
      skills: {
        create: [
          { name: 'Python',           category: 'Programming', proficiencyLevel: 'intermediate' },
          { name: 'Mathematics',      category: 'Academic',    proficiencyLevel: 'advanced' },
          { name: 'Problem Solving',  category: 'Analytical',  proficiencyLevel: 'advanced' },
          { name: 'SQL',              category: 'Data',        proficiencyLevel: 'beginner' },
        ],
      },
    },
  });
  console.log('✅ Student:  student@talenttracker.com / Student@1234');

  // ── Assessments ───────────────────────────────────────────────────────────
  const assessmentDefs = [
    {
      title: 'Interest Inventory', slug: 'interest-inventory',
      description: 'Discover which fields and activities excite you most.',
      type: 'interest' as const,
      instructions: 'Choose the option that best describes you. There are no right or wrong answers.',
      estimatedDuration: 8,
      questions: [
        { text: 'Which activities do you most enjoy in your free time?', type: 'multiple_choice' as const, order: 1, weight: 1, category: 'interest',
          options: [
            { text: 'Working with computers, coding, or electronics', value: 'tech',        score: 2, category: 'technology' },
            { text: 'Creating art, music, writing, or designing',     value: 'art',         score: 2, category: 'creative'   },
            { text: 'Helping, teaching, or caring for people',        value: 'social',      score: 2, category: 'social'     },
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
            { text: 'A tech company, lab, or startup',                  value: 'tech_env',     score: 2, category: 'technology' },
            { text: 'A hospital, school, or community centre',          value: 'social_env',   score: 2, category: 'social'     },
            { text: 'A creative studio, media house, or design firm',   value: 'creative_env', score: 2, category: 'creative'   },
            { text: 'A corporate office, bank, or government body',     value: 'business_env', score: 2, category: 'business'   },
          ] },
        { text: 'Which would you find most fulfilling as a career?', type: 'multiple_choice' as const, order: 4, weight: 1, category: 'interest',
          options: [
            { text: 'Inventing and building new technologies', value: 'build',    score: 2, category: 'technology' },
            { text: 'Treating patients or improving health',   value: 'heal',     score: 2, category: 'social'     },
            { text: 'Starting and growing a successful business', value: 'business', score: 2, category: 'business'   },
            { text: 'Designing buildings, products, or media', value: 'design',   score: 2, category: 'creative'   },
          ] },
        { text: 'How do you prefer to approach problems?', type: 'multiple_choice' as const, order: 5, weight: 1, category: 'interest',
          options: [
            { text: 'Analyse data and apply logical reasoning',        value: 'logic',      score: 2, category: 'analytical' },
            { text: 'Think creatively and try unconventional solutions', value: 'creative',  score: 2, category: 'creative'   },
            { text: 'Collaborate with others and seek diverse input',   value: 'collab',    score: 2, category: 'social'     },
            { text: 'Follow a structured step-by-step method',         value: 'structured', score: 2, category: 'methodical' },
          ] },
        { text: 'Which topics do you find most interesting?', type: 'multiple_choice' as const, order: 6, weight: 1, category: 'interest',
          options: [
            { text: 'Artificial intelligence and the future of tech',  value: 'ai',      score: 2, category: 'technology' },
            { text: 'Human psychology, sociology, and social issues',  value: 'psych',   score: 2, category: 'social'     },
            { text: 'Entrepreneurship, finance, and economics',        value: 'finance', score: 2, category: 'business'   },
            { text: 'Art history, creative writing, cultural studies', value: 'culture', score: 2, category: 'creative'   },
          ] },
        { text: 'What legacy would you most like to leave?', type: 'multiple_choice' as const, order: 7, weight: 1, category: 'interest',
          options: [
            { text: 'Building technology that improves millions of lives', value: 'tech_legacy', score: 2, category: 'technology' },
            { text: 'Directly improving people\'s wellbeing',             value: 'care_legacy', score: 2, category: 'social'     },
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
      type: 'aptitude' as const,
      instructions: 'Answer each question carefully. Some have a single correct answer.',
      estimatedDuration: 15,
      questions: [
        { text: 'If 6 workers complete a task in 10 days, how many days will 4 workers take?', type: 'multiple_choice' as const, order: 1, weight: 2, category: 'numerical',
          options: [
            { text: '15 days', value: '15', score: 2, category: 'numerical' },
            { text: '12 days', value: '12', score: 0, category: 'numerical' },
            { text: '10 days', value: '10', score: 0, category: 'numerical' },
            { text: '8 days',  value: '8',  score: 0, category: 'numerical' },
          ] },
        { text: 'What comes next? 3, 6, 12, 24, ___', type: 'multiple_choice' as const, order: 2, weight: 2, category: 'logical',
          options: [
            { text: '48', value: '48', score: 2, category: 'logical' },
            { text: '36', value: '36', score: 0, category: 'logical' },
            { text: '30', value: '30', score: 0, category: 'logical' },
            { text: '42', value: '42', score: 0, category: 'logical' },
          ] },
        { text: 'Odd one out: Doctor, Nurse, Engineer, Pharmacist', type: 'multiple_choice' as const, order: 3, weight: 2, category: 'verbal',
          options: [
            { text: 'Engineer',   value: 'engineer',   score: 2, category: 'verbal' },
            { text: 'Doctor',     value: 'doctor',     score: 0, category: 'verbal' },
            { text: 'Nurse',      value: 'nurse',      score: 0, category: 'verbal' },
            { text: 'Pharmacist', value: 'pharmacist', score: 0, category: 'verbal' },
          ] },
        { text: 'Price drops 20%, then rises 20%. Net change from original?', type: 'multiple_choice' as const, order: 4, weight: 2, category: 'numerical',
          options: [
            { text: '4% decrease', value: 'dec4', score: 2, category: 'numerical' },
            { text: 'No change',   value: 'none', score: 0, category: 'numerical' },
            { text: '4% increase', value: 'inc4', score: 0, category: 'numerical' },
            { text: '2% decrease', value: 'dec2', score: 0, category: 'numerical' },
          ] },
        { text: 'All mammals are warm-blooded. Whales are mammals. Therefore:', type: 'multiple_choice' as const, order: 5, weight: 2, category: 'logical',
          options: [
            { text: 'Whales are warm-blooded',                value: 'correct', score: 2, category: 'logical' },
            { text: 'All warm-blooded animals are mammals',   value: 'wrong1',  score: 0, category: 'logical' },
            { text: 'Whales are fish',                        value: 'wrong2',  score: 0, category: 'logical' },
            { text: 'Cannot be determined',                   value: 'wrong3',  score: 0, category: 'logical' },
          ] },
        { text: 'A train travels 240 km at 80 km/h. How long?', type: 'multiple_choice' as const, order: 6, weight: 2, category: 'numerical',
          options: [
            { text: '3 hours',   value: '3h',   score: 2, category: 'numerical' },
            { text: '2.5 hours', value: '2.5h', score: 0, category: 'numerical' },
            { text: '4 hours',   value: '4h',   score: 0, category: 'numerical' },
            { text: '2 hours',   value: '2h',   score: 0, category: 'numerical' },
          ] },
        { text: 'Word most similar to "benevolent"?', type: 'multiple_choice' as const, order: 7, weight: 2, category: 'verbal',
          options: [
            { text: 'Kind',     value: 'kind',     score: 2, category: 'verbal' },
            { text: 'Strict',   value: 'strict',   score: 0, category: 'verbal' },
            { text: 'Clever',   value: 'clever',   score: 0, category: 'verbal' },
            { text: 'Cautious', value: 'cautious', score: 0, category: 'verbal' },
          ] },
        { text: 'Complete the pattern: ○ △ □ ○ △ ___', type: 'multiple_choice' as const, order: 8, weight: 2, category: 'logical',
          options: [
            { text: '□ (Square)',   value: 'square',   score: 2, category: 'logical' },
            { text: '○ (Circle)',   value: 'circle',   score: 0, category: 'logical' },
            { text: '△ (Triangle)', value: 'triangle', score: 0, category: 'logical' },
            { text: '☆ (Star)',     value: 'star',     score: 0, category: 'logical' },
          ] },
      ],
    },
    {
      title: 'Personality & Skills Profile', slug: 'personality-skills-profile',
      description: 'Understand your natural work style, strengths, and existing skills.',
      type: 'personality' as const,
      instructions: 'Rate how much each statement describes you from 1 (Not at all) to 5 (Very much).',
      estimatedDuration: 10,
      questions: [
        { text: 'I enjoy leading and organising people towards a shared goal.', type: 'scale' as const, order: 1, weight: 1, category: 'leadership',
          options: [
            { text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me',  value: '2', score: 1 },
            { text: 'Somewhat like me',   value: '3', score: 2 }, { text: 'Quite like me',      value: '4', score: 3 },
            { text: 'Very much like me',  value: '5', score: 4 },
          ] },
        { text: 'I enjoy working with numbers, data, and financial information.', type: 'scale' as const, order: 2, weight: 1, category: 'analytical',
          options: [
            { text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me',  value: '2', score: 1 },
            { text: 'Somewhat like me',   value: '3', score: 2 }, { text: 'Quite like me',      value: '4', score: 3 },
            { text: 'Very much like me',  value: '5', score: 4 },
          ] },
        { text: 'I feel energised when helping, advising, or caring for others.', type: 'scale' as const, order: 3, weight: 1, category: 'social',
          options: [
            { text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me',  value: '2', score: 1 },
            { text: 'Somewhat like me',   value: '3', score: 2 }, { text: 'Quite like me',      value: '4', score: 3 },
            { text: 'Very much like me',  value: '5', score: 4 },
          ] },
        { text: 'I regularly come up with creative or original ideas.', type: 'scale' as const, order: 4, weight: 1, category: 'creative',
          options: [
            { text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me',  value: '2', score: 1 },
            { text: 'Somewhat like me',   value: '3', score: 2 }, { text: 'Quite like me',      value: '4', score: 3 },
            { text: 'Very much like me',  value: '5', score: 4 },
          ] },
        { text: 'I prefer structured, well-planned environments.', type: 'scale' as const, order: 5, weight: 1, category: 'methodical',
          options: [
            { text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me',  value: '2', score: 1 },
            { text: 'Somewhat like me',   value: '3', score: 2 }, { text: 'Quite like me',      value: '4', score: 3 },
            { text: 'Very much like me',  value: '5', score: 4 },
          ] },
        { text: 'I am comfortable taking calculated risks to achieve bigger goals.', type: 'scale' as const, order: 6, weight: 1, category: 'enterprising',
          options: [
            { text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me',  value: '2', score: 1 },
            { text: 'Somewhat like me',   value: '3', score: 2 }, { text: 'Quite like me',      value: '4', score: 3 },
            { text: 'Very much like me',  value: '5', score: 4 },
          ] },
        { text: 'I love researching and deeply understanding complex topics.', type: 'scale' as const, order: 7, weight: 1, category: 'investigative',
          options: [
            { text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me',  value: '2', score: 1 },
            { text: 'Somewhat like me',   value: '3', score: 2 }, { text: 'Quite like me',      value: '4', score: 3 },
            { text: 'Very much like me',  value: '5', score: 4 },
          ] },
        { text: 'I prefer hands-on, practical work over sitting at a desk.', type: 'scale' as const, order: 8, weight: 1, category: 'practical',
          options: [
            { text: 'Not at all like me', value: '1', score: 0 }, { text: 'A little like me',  value: '2', score: 1 },
            { text: 'Somewhat like me',   value: '3', score: 2 }, { text: 'Quite like me',      value: '4', score: 3 },
            { text: 'Very much like me',  value: '5', score: 4 },
          ] },
      ],
    },
  ];

  for (const def of assessmentDefs) {
    const existing = await prisma.assessment.findUnique({ where: { slug: def.slug } });
    if (!existing) {
      await prisma.assessment.create({
        data: {
          title: def.title, slug: def.slug, description: def.description,
          type: def.type, instructions: def.instructions,
          estimatedDuration: def.estimatedDuration, totalQuestions: def.questions.length,
          isActive: true, createdById: admin.id,
          questions: {
            create: def.questions.map((q) => ({
              text: q.text, type: q.type, order: q.order, weight: q.weight,
              category: q.category, isRequired: true,
              options: { create: q.options },
            })),
          },
        },
      });
      console.log(`  ✅ Assessment: ${def.title}`);
    }
  }

  // ── Seed assessment results for demo student ──────────────────────────────
  const assessments = await prisma.assessment.findMany({
    where: { isActive: true },
    select: { id: true, type: true, title: true },
  });

  for (const assessment of assessments) {
    const existing = await prisma.assessmentResult.findFirst({
      where: { studentId: student.id, assessmentId: assessment.id, status: 'completed' },
    });
    if (existing) continue;

    const scoresByType: Record<string, { category: string; score: number; maxScore: number; percentage: number }[]> = {
      interest: [
        { category: 'technology', score: 14, maxScore: 16, percentage: 88 },
        { category: 'analytical', score: 12, maxScore: 16, percentage: 75 },
        { category: 'creative',   score: 8,  maxScore: 16, percentage: 50 },
        { category: 'social',     score: 6,  maxScore: 16, percentage: 38 },
        { category: 'business',   score: 5,  maxScore: 16, percentage: 31 },
        { category: 'science',    score: 10, maxScore: 16, percentage: 63 },
        { category: 'verbal',     score: 7,  maxScore: 16, percentage: 44 },
      ],
      aptitude: [
        { category: 'numerical', score: 11, maxScore: 12, percentage: 92 },
        { category: 'logical',   score: 10, maxScore: 12, percentage: 83 },
        { category: 'verbal',    score: 7,  maxScore: 12, percentage: 58 },
      ],
      personality: [
        { category: 'analytical',    score: 15, maxScore: 16, percentage: 94 },
        { category: 'investigative', score: 13, maxScore: 16, percentage: 81 },
        { category: 'methodical',    score: 11, maxScore: 16, percentage: 69 },
        { category: 'leadership',    score: 9,  maxScore: 16, percentage: 56 },
        { category: 'creative',      score: 8,  maxScore: 16, percentage: 50 },
        { category: 'enterprising',  score: 7,  maxScore: 16, percentage: 44 },
        { category: 'social',        score: 6,  maxScore: 16, percentage: 38 },
        { category: 'practical',     score: 10, maxScore: 16, percentage: 63 },
      ],
    };
    const categoryScoresData = scoresByType[assessment.type] ?? [];

    const totalScore = categoryScoresData.reduce((s, c) => s + c.score, 0);
    const maxScore   = categoryScoresData.reduce((s, c) => s + c.maxScore, 0);

    const result = await prisma.assessmentResult.create({
      data: {
        studentId: student.id, assessmentId: assessment.id,
        assessmentTitle: assessment.title, assessmentType: assessment.type,
        totalScore, maxScore,
        percentage: maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0,
        status: 'completed',
        startedAt:   new Date(Date.now() - 30 * 60 * 1000),
        completedAt: new Date(),
        timeTaken:   480,
        recommendations: [`Strong ${assessment.type} assessment performance.`],
      },
    });
    await prisma.categoryScore.createMany({
      data: categoryScoresData.map((cs) => ({ ...cs, resultId: result.id })),
    });
    console.log(`  ✅ Assessment result: ${assessment.type}`);
  }

  // ── Careers ───────────────────────────────────────────────────────────────
  const careers = [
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
        { title: 'Junior Developer',  yearsOfExperience: '0-2 years', description: 'Entry-level programming' },
        { title: 'Mid-level Engineer', yearsOfExperience: '2-5 years', description: 'Independent feature development' },
        { title: 'Senior Engineer',   yearsOfExperience: '5+ years',  description: 'Lead technical initiatives' },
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
        { title: 'Data Analyst',         yearsOfExperience: '0-2 years', description: 'Data analysis and reporting' },
        { title: 'Data Scientist',        yearsOfExperience: '2-5 years', description: 'Model building' },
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
        { title: 'Junior Analyst',   yearsOfExperience: '0-2 years', description: 'Data gathering' },
        { title: 'Financial Analyst', yearsOfExperience: '2-5 years', description: 'Full financial analysis' },
        { title: 'Finance Manager',  yearsOfExperience: '5+ years',  description: 'Financial leadership' },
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
        { title: 'Student Teacher', yearsOfExperience: '0-1 years', description: 'Supervised practice' },
        { title: 'Classroom Teacher', yearsOfExperience: '1-5 years', description: 'Full responsibility' },
        { title: 'Department Head',  yearsOfExperience: '5+ years',  description: 'Leadership' },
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

  for (const career of careers) {
    await prisma.career.upsert({
      where:  { slug: career.slug },
      update: {},
      create: career,
    });
  }
  console.log(`✅ Seeded ${careers.length} careers`);

  // ── Demo Recommendation + Selection for student (so counselor queue isn't empty) ──
  const existingRec = await prisma.recommendation.findFirst({
    where: { studentId: student.id, isLatest: true },
  });

  if (!existingRec) {
    const seededCareers = await prisma.career.findMany({
      where: { isActive: true },
      select: { id: true, title: true, industry: true, slug: true, salaryMin: true, salaryMax: true, currency: true, jobOutlook: true },
      take: 4,
    });

    const careerMatches = seededCareers.map((c, i) => ({
      careerId: c.id, careerTitle: c.title, industry: c.industry, slug: c.slug,
      salaryMin: c.salaryMin, salaryMax: c.salaryMax, currency: c.currency, jobOutlook: c.jobOutlook,
      compatibilityScore: 88 - i * 8,
      matchReasons: ['Strong technology interest score of 88%', 'Analytical aptitude of 92% aligns well'],
      skillGaps: ['Advanced Python', 'Cloud Computing'],
      suggestedCourses: ['Python Mastery Course', 'AWS Fundamentals'],
      learningPath: ['Complete Python fundamentals', 'Build 2 portfolio projects', 'Apply for junior roles'],
      estimatedTimeToReach: '6–12 months',
    }));

    const rec = await prisma.recommendation.create({
      data: {
        studentId: student.id, isLatest: true, version: 1,
        profileSnapshot: {
          interests: ['Technology', 'Programming'],
          preferredCareerFields: ['Technology', 'Data Science'],
          careerGoals: ['Become a Software Engineer'],
          skills: ['Python', 'Mathematics'],
          academicSubjects: [],
          assessmentTypes: ['interest', 'aptitude', 'personality'],
          assessmentResultIds: [],
        },
        careerMatches,
        overallInsights: [
          'Your Technology interest score of 88% and strong analytical aptitude make tech careers your strongest match.',
          'Your investigative personality (81%) suits research-heavy roles like Data Science.',
        ],
        strengthAreas:    ['Analytical', 'Investigative', 'Technology'],
        developmentAreas: ['Leadership', 'Social Skills'],
      },
    });

    // Create a demo selection so counselors see a pending item immediately
    await prisma.recommendationSelection.create({
      data: {
        recommendationId: rec.id,
        studentId:        student.id,
        selectedCareers: [
          { careerId: seededCareers[0].id, careerTitle: seededCareers[0].title, compatibilityScore: 88, industry: seededCareers[0].industry },
          { careerId: seededCareers[1].id, careerTitle: seededCareers[1].title, compatibilityScore: 80, industry: seededCareers[1].industry },
        ],
        note: 'I am particularly interested in Software Engineering as my primary goal, and Data Science as a secondary path.',
      },
    });

    console.log('✅ Demo recommendation + selection created (visible in counselor queue)');
  }

  console.log('\n─────────────────────────────────────────');
  console.log('Seed complete. Test accounts:');
  console.log('  Admin:     admin@talenttracker.com     / Admin@1234');
  console.log('  Counselor: counselor@talenttracker.com / Counsel@1234');
  console.log('  Student:   student@talenttracker.com   / Student@1234');
  console.log('─────────────────────────────────────────');
}

main().catch(console.error).finally(() => prisma.$disconnect());
