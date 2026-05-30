import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const genAI = env.GEMINI_API_KEY ? new GoogleGenerativeAI(env.GEMINI_API_KEY) : null;

// ── Public types ─────────────────────────────────────────────────────────────

export interface CategoryScore {
  category: string;
  percentage: number;
}

export interface AssessmentData {
  type: string;
  title: string;
  scores: CategoryScore[];
}

export interface StudentContext {
  interests: string[];
  preferredCareerFields: string[];
  skills: Array<{ name: string; proficiencyLevel: string }>;
  academicSubjects: string[];
  careerGoals: string[];
  bio?: string;
  assessments: AssessmentData[];
}

export interface CareerContext {
  id: string;
  title: string;
  industry: string;
  requiredSkills: string[];
  personalityTraits: string[];
  aptitudeAreas: string[];
  tags: string[];
  recommendedSubjects: string[];
}

export interface EnrichedCareerMatch {
  careerId: string;
  careerTitle: string;
  compatibilityScore: number;
  matchReasons: string[];
  skillGaps: string[];
  suggestedCourses: string[];
  learningPath: string[];
  estimatedTimeToReach: string;
}

export interface AIRecommendationResult {
  careerMatches: EnrichedCareerMatch[];
  overallInsights: string[];
  strengthAreas: string[];
  developmentAreas: string[];
}

// ── Internal Gemini result before index→id resolution ────────────────────────
interface GeminiMatch {
  careerIndex: number;
  compatibilityScore: number;
  matchReasons: string[];
  skillGaps: string[];
  suggestedCourses: string[];
  learningPath: string[];
  estimatedTimeToReach: string;
}

interface GeminiResponse {
  careerMatches: GeminiMatch[];
  overallInsights: string[];
  strengthAreas: string[];
  developmentAreas: string[];
}

// ── helpers ───────────────────────────────────────────────────────────────────

function formatScores(scores: CategoryScore[]): string {
  if (!scores.length) return '  No data recorded';
  return [...scores]
    .sort((a, b) => b.percentage - a.percentage)
    .map((s) => `  ${s.category}: ${s.percentage}%`)
    .join('\n');
}

function parseJSON<T>(raw: string): T | null {
  try {
    const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

async function callGemini(prompt: string): Promise<string> {
  if (!genAI) throw new Error('Gemini not configured');
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

// ── Main: AI-powered career recommendations ───────────────────────────────────

export async function generateAIRecommendations(
  student: StudentContext,
  careers: CareerContext[]
): Promise<AIRecommendationResult> {
  if (!genAI) {
    logger.warn('Gemini not configured — using rule-based fallback');
    return fallback(student, careers);
  }

  const interestData    = student.assessments.find((a) => a.type === 'interest');
  const aptitudeData    = student.assessments.find((a) => a.type === 'aptitude');
  const personalityData = student.assessments.find((a) => a.type === 'personality');

  // Use sequential indices so Gemini never has to reproduce long cuid strings
  const careerList = careers
    .map((c, i) =>
      `[${i}] ${c.title} | ${c.industry} | Required skills: ${c.requiredSkills.slice(0, 5).join(', ')} | Personality: ${c.personalityTraits.slice(0, 4).join(', ')} | Aptitude: ${c.aptitudeAreas.slice(0, 3).join(', ')}`
    )
    .join('\n');

  const hasAnyAssessment = !!(interestData || aptitudeData || personalityData);

  const prompt = `You are a career guidance AI. Your job is to score each career's compatibility for a student based on their onboarding test results AND their stated career aspirations.

IMPORTANT: Every compatibilityScore MUST be computed from the data below — never guessed or hardcoded. Two different students with different scores MUST produce different rankings.

════════════════════════════════════════
ONBOARDING ASSESSMENT RESULTS
════════════════════════════════════════

▶ INTEREST INVENTORY — what the student enjoys (higher % = stronger interest):
${interestData ? formatScores(interestData.scores) : '  [Not yet completed — skip Interest dimension]'}

▶ APTITUDE TEST — cognitive ability strengths (higher % = stronger ability):
${aptitudeData ? formatScores(aptitudeData.scores) : '  [Not yet completed — skip Aptitude dimension]'}

▶ PERSONALITY & WORK-STYLE PROFILE (higher % = stronger trait):
${personalityData ? formatScores(personalityData.scores) : '  [Not yet completed — skip Personality dimension]'}

════════════════════════════════════════
STUDENT ONBOARDING PROFILE
════════════════════════════════════════
Stated interests:         ${student.interests.join(', ') || 'None stated'}
Preferred career fields:  ${student.preferredCareerFields.join(', ') || 'Not stated'}
Career goals:             ${student.careerGoals.join(', ') || 'Not stated'}
Current skills:           ${student.skills.map((s) => `${s.name} (${s.proficiencyLevel})`).join(', ') || 'None listed'}
Academic subjects studied: ${student.academicSubjects.join(', ') || 'None listed'}
${student.bio ? `About the student: ${student.bio}` : ''}

════════════════════════════════════════
CAREERS TO SCORE  [index 0–${careers.length - 1}]
════════════════════════════════════════
${careerList}

════════════════════════════════════════
SCORING RUBRIC  (total = 100 pts)
════════════════════════════════════════
Compute compatibilityScore as the SUM of these five dimensions:

1. CAREER ASPIRATION ALIGNMENT (0–20 pts) ← use this FIRST, it reflects deliberate intent
   • Award 15–20 pts if the career's title or industry directly matches the student's preferredCareerFields or careerGoals
   • Award 8–14 pts for a partial/related match (same broad sector)
   • Award 0–7 pts for no stated preference in this direction
   Example: student lists "Medicine, Healthcare" → Doctor or Nurse scores 18–20 pts here

2. INTEREST INVENTORY ALIGNMENT (0–25 pts)
   • Map the career's tags/domain to the student's interest inventory categories
   • Score = (matching interest category % / 100) × 25
   Example: career has "technology" tag, student's Technology interest = 84% → 84/100 × 25 = 21 pts

3. APTITUDE TEST ALIGNMENT (0–25 pts)
   • Map the career's aptitudeAreas to the student's aptitude scores
   • Score = (average matching aptitude % / 100) × 25
   Example: career needs "analytical", student's Analytical aptitude = 76% → 76/100 × 25 = 19 pts

4. PERSONALITY FIT (0–20 pts)
   • Map the career's personalityTraits to the student's personality scores
   • Score = (average matching personality % / 100) × 20

5. SKILLS MATCH (0–10 pts)
   • Count existing student skills that appear in the career's requiredSkills list
   • Score = (matched skills / total required skills) × 10

${hasAnyAssessment ? '' : 'NOTE: No assessments completed yet. Base scores entirely on Career Aspiration (dimension 1) and treat dimensions 2–4 as 50% of max.'}

SPREAD RULE: Scores MUST vary meaningfully. If a career matches on aspiration AND assessments, it can reach 80–95. A career with no aspiration match and low assessment alignment should score 15–35. Avoid clustering all scores near 50–60.

════════════════════════════════════════
OUTPUT — return ONLY this JSON, no markdown
════════════════════════════════════════
{
  "careerMatches": [
    {
      "careerIndex": <integer 0–${careers.length - 1}>,
      "compatibilityScore": <integer 0–100>,
      "matchReasons": [
        "cite the specific score and dimension, e.g. 'Your Technology interest score of 84% and stated goal to work in tech give this a high aspiration + interest alignment'",
        "second specific reason"
      ],
      "skillGaps": ["skill the student still needs"],
      "suggestedCourses": ["specific course or certification"],
      "learningPath": ["concrete step 1", "step 2", "step 3"],
      "estimatedTimeToReach": "e.g. 6–12 months with focused study"
    }
  ],
  "overallInsights": [
    "insight referencing a specific score and what it means for the student's career direction",
    "second insight"
  ],
  "strengthAreas": ["top scoring assessment category name", "second", "third"],
  "developmentAreas": ["lowest-scoring area that needs improvement", "second"]
}

RULES:
• Include ALL ${careers.length} careers sorted by compatibilityScore descending
• matchReasons MUST cite real numbers from the data above (e.g. "84% Technology interest", "your stated goal: Become a software engineer")
• strengthAreas must name actual category names from the assessment scores above
• If preferredCareerFields or careerGoals are stated, those careers MUST rank noticeably higher than unrelated ones`;

  try {
    logger.info('Calling Gemini for recommendations…');
    const raw = await callGemini(prompt);
    logger.debug(`Gemini response: ${raw.slice(0, 200)}…`);

    const parsed = parseJSON<GeminiResponse>(raw);

    if (!parsed?.careerMatches?.length) {
      logger.warn('Gemini returned empty careerMatches — using fallback');
      return fallback(student, careers);
    }

    // Resolve indices → real career IDs
    const careerMatches: EnrichedCareerMatch[] = parsed.careerMatches
      .filter((m) => typeof m.careerIndex === 'number' && m.careerIndex >= 0 && m.careerIndex < careers.length)
      .map((m) => {
        const career = careers[m.careerIndex];
        return {
          careerId: career.id,
          careerTitle: career.title,
          compatibilityScore: Math.min(100, Math.max(0, Math.round(m.compatibilityScore))),
          matchReasons: m.matchReasons ?? [],
          skillGaps: m.skillGaps ?? [],
          suggestedCourses: m.suggestedCourses ?? [],
          learningPath: m.learningPath ?? [],
          estimatedTimeToReach: m.estimatedTimeToReach ?? 'Unknown',
        };
      });

    if (!careerMatches.length) {
      logger.warn('No valid careerIndex values — using fallback');
      return fallback(student, careers);
    }

    logger.info(`Gemini returned ${careerMatches.length} valid career matches`);
    return {
      careerMatches,
      overallInsights: parsed.overallInsights ?? [],
      strengthAreas: parsed.strengthAreas ?? [],
      developmentAreas: parsed.developmentAreas ?? [],
    };
  } catch (err) {
    logger.error('Gemini call failed:', String(err));
    return fallback(student, careers);
  }
}

// ── Assessment result interpretation ─────────────────────────────────────────

export async function generateAssessmentInterpretation(
  assessmentType: string,
  categoryScores: CategoryScore[]
): Promise<string[]> {
  const sorted = [...categoryScores].sort((a, b) => b.percentage - a.percentage);

  if (!genAI) {
    return sorted.slice(0, 3).map((s) => `You show strong ${s.category} tendencies (${s.percentage}%)`);
  }

  const prompt = `You are a ${assessmentType} assessment specialist.
Write 3 specific, encouraging insights that reference the actual percentage scores.

Scores:
${sorted.map((s) => `${s.category}: ${s.percentage}%`).join('\n')}

Return a JSON array of exactly 3 strings. No markdown:
["insight with specific percentage", "second insight", "third insight"]`;

  try {
    const raw = await callGemini(prompt);
    const parsed = parseJSON<string[]>(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 3);
  } catch {
    // fall through
  }

  return sorted.slice(0, 3).map((s) => `You show strong ${s.category} tendencies (${s.percentage}%)`);
}

// ── Personalised welcome message for new signups ─────────────────────────────

export async function generateWelcomeMessage(firstName: string, role: string): Promise<string> {
  const fallbacks: Record<string, string> = {
    counselor: `Hi ${firstName}, we're genuinely glad you're here. Your ability to guide students toward fulfilling career paths makes a real difference — and TalentTracker is built to help you do that work well. Looking forward to everything you'll unlock for the students in your care.`,
    admin:     `Hi ${firstName}, welcome aboard. You now have full access to manage the TalentTracker platform. Let us know if you need anything as you get started.`,
    default:   `Hi ${firstName}, so glad you joined TalentTracker! You're at the start of what could be a genuinely exciting journey — one where you get to discover the careers that actually fit who you are, not just what looks good on paper. Take your time, be honest with yourself, and let the platform do the heavy lifting.`,
  };

  if (!genAI) return fallbacks[role] ?? fallbacks.default;

  const roleContext =
    role === 'counselor'
      ? 'a career counselor who will support and guide students in discovering their ideal career paths'
      : role === 'admin'
      ? 'a platform administrator who will manage the TalentTracker system'
      : 'a student who just joined to explore career paths that match their interests, skills, and personality';

  const prompt = `Write a short, warm, and genuinely kind welcome message for ${firstName}, who just signed up on TalentTracker as ${roleContext}.

Guidelines:
- 2 to 3 sentences only
- Warm, human, encouraging — not corporate or generic
- Specific to their role (${role})
- Do NOT mention email verification or clicking any links
- Do NOT start with the word "Welcome"
- Do NOT use clichés like "exciting journey", "unlock your potential", or "embark on"
- Vary the sentence structure and opening
- Return only the plain text message — no quotes, no markdown, no JSON`;

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { temperature: 0.9 },
    });
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    return text || (fallbacks[role] ?? fallbacks.default);
  } catch {
    return fallbacks[role] ?? fallbacks.default;
  }
}

// ── Rule-based fallback (uses real assessment percentages as weighted scores) ──

/** Look up a student's average score for a set of categories within one assessment type. */
function avgScore(assessments: AssessmentData[], type: string, categories: string[]): number {
  const data = assessments.find((a) => a.type === type);
  if (!data || !categories.length) return 0;
  const values = categories
    .map((cat) =>
      data.scores.find(
        (s) =>
          s.category.toLowerCase() === cat.toLowerCase() ||
          cat.toLowerCase().includes(s.category.toLowerCase()) ||
          s.category.toLowerCase().includes(cat.toLowerCase())
      )?.percentage ?? null
    )
    .filter((v): v is number => v !== null);
  return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
}

/** Returns true if any token in `targets` appears in `sources` (case-insensitive substring). */
function tokenMatch(sources: string[], targets: string[]): boolean {
  const src = sources.map((s) => s.toLowerCase());
  return targets.some((t) =>
    src.some((s) => s.includes(t.toLowerCase()) || t.toLowerCase().includes(s))
  );
}

function fallback(student: StudentContext, careers: CareerContext[]): AIRecommendationResult {
  const skillsLower    = student.skills.map((s) => s.name.toLowerCase());
  const allScores      = student.assessments.flatMap((a) => a.scores);
  const hasAssessments = allScores.length > 0;

  // Combine career goals + preferred fields for aspiration matching
  const aspirations = [
    ...student.careerGoals,
    ...student.preferredCareerFields,
  ].map((a) => a.toLowerCase());

  const scored = careers.map((career) => {
    const careerTokens = [career.title, career.industry, ...career.tags].map((t) => t.toLowerCase());

    // ── 1. Career aspiration alignment (max 20 pts) ───────────────────────────
    const directMatch = aspirations.some((a) =>
      careerTokens.some((t) => t.includes(a) || a.includes(t))
    );
    const broadMatch = aspirations.length > 0 && !directMatch && tokenMatch(
      careerTokens,
      aspirations.flatMap((a) => a.split(/[\s,]+/))
    );
    const aspirationPts = directMatch ? 18 : broadMatch ? 11 : aspirations.length === 0 ? 10 : 3;

    // ── 2. Interest alignment (max 25 pts) ────────────────────────────────────
    const interestPct = hasAssessments
      ? avgScore(student.assessments, 'interest', career.tags)
      : student.interests.filter((i) =>
          career.tags.some((t) => i.toLowerCase().includes(t.toLowerCase()))
        ).length > 0 ? 65 : 25;
    const interestPts = (interestPct / 100) * 25;

    // ── 3. Aptitude alignment (max 25 pts) ────────────────────────────────────
    const aptitudePct = hasAssessments
      ? avgScore(student.assessments, 'aptitude', career.aptitudeAreas)
      : 50;
    const aptitudePts = (aptitudePct / 100) * 25;

    // ── 4. Personality fit (max 20 pts) ───────────────────────────────────────
    const personalityPct = hasAssessments
      ? avgScore(student.assessments, 'personality', career.personalityTraits)
      : 50;
    const personalityPts = (personalityPct / 100) * 20;

    // ── 5. Skills match (max 10 pts) ─────────────────────────────────────────
    const matchedSkills = career.requiredSkills.filter((req) =>
      skillsLower.some((s) => s.includes(req.toLowerCase()) || req.toLowerCase().includes(s))
    );
    const skillPts = (matchedSkills.length / Math.max(career.requiredSkills.length, 1)) * 10;

    const total = Math.min(97, Math.max(8, Math.round(
      aspirationPts + interestPts + aptitudePts + personalityPts + skillPts
    )));

    const skillGaps = career.requiredSkills.filter(
      (req) => !skillsLower.some((s) => s.includes(req.toLowerCase()) || req.toLowerCase().includes(s))
    );

    // Build match reasons from the actual data
    const reasons: string[] = [];
    if (directMatch) {
      reasons.push(`Directly matches your stated career field: "${student.preferredCareerFields[0] ?? student.careerGoals[0]}"`);
    } else if (broadMatch) {
      reasons.push(`Related to your preferred career direction in ${career.industry}`);
    }
    if (hasAssessments) {
      if (interestPct > 60)    reasons.push(`Interest inventory shows ${interestPct}% alignment with ${career.industry}`);
      if (aptitudePct > 60)    reasons.push(`Aptitude test shows ${aptitudePct}% fit for the cognitive demands of this role`);
      if (personalityPct > 60) reasons.push(`Personality profile is ${personalityPct}% compatible with this career's work style`);
    }
    if (matchedSkills.length) reasons.push(`You already have relevant skills: ${matchedSkills.slice(0, 3).join(', ')}`);
    if (!reasons.length)      reasons.push('This career is a development opportunity based on your current profile');

    return {
      careerId: career.id,
      careerTitle: career.title,
      compatibilityScore: total,
      matchReasons: reasons.slice(0, 2),
      skillGaps: skillGaps.slice(0, 3),
      suggestedCourses: career.recommendedSubjects.slice(0, 2),
      learningPath: [
        `Develop ${skillGaps[0] ?? career.requiredSkills[0] ?? 'core skills'}`,
        'Build a portfolio with real projects',
        `Obtain a relevant ${career.recommendedSubjects[0] ?? 'industry'} certification`,
      ],
      estimatedTimeToReach: skillGaps.length <= 2 ? '6–12 months' : '1–2 years',
    };
  });

  const sorted       = scored.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  const topStrengths = [...allScores].sort((a, b) => b.percentage - a.percentage).slice(0, 3).map((s) => s.category);
  const topCareer    = sorted[0];

  const insights: string[] = [];
  if (student.preferredCareerFields.length > 0) {
    insights.push(`Your preferred career fields (${student.preferredCareerFields.slice(0, 2).join(', ')}) directly boosted the score of matching careers.`);
  }
  if (student.careerGoals.length > 0) {
    insights.push(`Career goal "${student.careerGoals[0]}" was used to rank careers in that direction higher.`);
  }
  if (hasAssessments) {
    const topInterest = student.assessments.find((a) => a.type === 'interest')?.scores.sort((a, b) => b.percentage - a.percentage)[0];
    const topAptitude = student.assessments.find((a) => a.type === 'aptitude')?.scores.sort((a, b) => b.percentage - a.percentage)[0];
    if (topInterest) insights.push(`Your strongest interest area is ${topInterest.category} (${topInterest.percentage}%), suggesting careers in ${topCareer?.careerTitle ?? 'related fields'}.`);
    if (topAptitude) insights.push(`Your aptitude test highlights ${topAptitude.category} as your top cognitive strength (${topAptitude.percentage}%).`);
  } else if (insights.length === 0) {
    insights.push('Complete your onboarding assessments to unlock detailed AI-scored percentages.');
  }

  return {
    careerMatches: sorted,
    overallInsights:  insights.slice(0, 3),
    strengthAreas:    topStrengths.length > 0 ? topStrengths : ['Adaptability', 'Learning agility', 'Problem solving'],
    developmentAreas: topCareer?.skillGaps.slice(0, 2) ?? ['Technical skills', 'Industry knowledge'],
  };
}
