/**
 * Hirenex AI Screening Engine
 *
 * Production ATS flow (Greenhouse / Lever / Workday pattern):
 *  1. Parse resume (PDF or text)
 *  2. Extract skills, experience, education signals
 *  3. ATS score — keyword density, sections, contact info, length
 *  4. Job match score — required skills overlap
 *  5. Optional OpenAI — semantic assessment, strengths, concerns, recommendation
 *  6. Weighted overall score + auto stage recommendation
 */

const { extractTextFromPDF } = require('./pdfParser');
const { chatJson } = require('./aiProvider');

const SKILL_ALIASES = {
  javascript: ['js', 'javascript', 'ecmascript', 'es6', 'es2015'],
  typescript: ['ts', 'typescript'],
  react: ['react', 'reactjs', 'react.js'],
  node: ['node', 'nodejs', 'node.js'],
  mongodb: ['mongo', 'mongodb', 'nosql'],
  python: ['python', 'py', 'django', 'flask', 'fastapi'],
  java: ['java', 'spring', 'springboot', 'spring boot'],
  aws: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'],
  docker: ['docker', 'container', 'kubernetes', 'k8s'],
  sql: ['sql', 'mysql', 'postgresql', 'postgres', 'database'],
  communication: ['communication', 'collaboration', 'teamwork'],
  leadership: ['leadership', 'lead', 'managed', 'mentor', 'team lead'],
  angular: ['angular', 'angularjs'],
  vue: ['vue', 'vuejs', 'vue.js'],
  graphql: ['graphql', 'gql'],
  redis: ['redis', 'cache'],
  azure: ['azure', 'microsoft azure'],
  gcp: ['gcp', 'google cloud'],
};

const SKILL_CATEGORIES = {
  programming: ['javascript', 'python', 'java', 'typescript', 'go', 'rust', 'kotlin', 'swift'],
  frontend: ['react', 'vue', 'angular', 'nextjs', 'html', 'css', 'tailwind', 'redux'],
  backend: ['nodejs', 'express', 'django', 'fastapi', 'spring', 'nestjs'],
  database: ['mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch'],
  cloud: ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform'],
  ai_ml: ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp', 'llm'],
};

function normalize(text) {
  return (text || '').toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ');
}

function skillInText(skill, text) {
  const norm = normalize(text);
  const key = normalize(skill).trim();
  if (!key) return false;
  const aliases = SKILL_ALIASES[key] || [key];
  return aliases.some(a => {
    const escaped = a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(norm) || norm.includes(a);
  });
}

function extractSkillsFromText(text, requirements = []) {
  const found = new Set();
  const lower = normalize(text);

  [...requirements, ...Object.keys(SKILL_ALIASES)].forEach(skill => {
    if (skillInText(skill, text)) {
      found.add(skill.charAt(0).toUpperCase() + skill.slice(1));
    }
  });

  for (const skills of Object.values(SKILL_CATEGORIES)) {
    skills.filter(s => lower.includes(s)).forEach(s => found.add(s));
  }

  const tokens = (text || '').match(/\b[A-Z][a-zA-Z.#+]+\b/g) || [];
  tokens.slice(0, 12).forEach(t => found.add(t));

  return [...found];
}

function calcExperienceYears(text) {
  const patterns = [
    /(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/gi,
    /experience\s*(?:of\s*)?(\d+)\+?\s*(?:years?|yrs?)/gi,
  ];
  let max = 0;
  for (const pattern of patterns) {
    let m;
    while ((m = pattern.exec(text)) !== null) {
      max = Math.max(max, parseInt(m[1], 10) || 0);
    }
  }
  return max;
}

function calcAtsScore(resumeText, job) {
  if (!resumeText || resumeText.length < 50) return 20;

  const text = resumeText;
  const lower = normalize(text);
  const reqs = job?.requirements || [];
  let score = 0;

  const sections = ['experience', 'education', 'skills', 'summary', 'projects', 'achievements'];
  score += (sections.filter(s => lower.includes(s)).length / sections.length) * 20;

  if (/@[\w.]+\.\w+/.test(text)) score += 8;
  if (/[\+\d][\d\s\-()]{8,}/.test(text)) score += 7;

  if (reqs.length) {
    const matched = reqs.filter(r => skillInText(r, text)).length;
    score += (matched / reqs.length) * 40;
  } else {
    score += 25;
  }

  const words = text.split(/\s+/).length;
  if (words >= 300 && words <= 900) score += 15;
  else if (words >= 150) score += 10;
  else score += 5;

  const metrics = (text.match(/\d+%|\$\d+|\d+\+?\s*(?:projects|users|clients|team)/gi) || []).length;
  score += Math.min(10, metrics * 3);

  return Math.min(100, Math.round(score));
}

function calcJobMatchScore(foundSkills, requirements = []) {
  if (!requirements.length) return 70;
  const matched = requirements.filter(r =>
    foundSkills.some(s => s.toLowerCase() === r.toLowerCase() || skillInText(r, s))
  );
  return Math.round((matched.length / requirements.length) * 100);
}

function findSkillGaps(foundSkills, requirements = []) {
  return requirements.filter(r =>
    !foundSkills.some(s => s.toLowerCase() === r.toLowerCase() || skillInText(r, foundSkills.join(' ')))
  );
}

function localScreen(job, resumeText) {
  const jobTitle = job?.title || 'this role';
  const requirements = (job?.requirements || []).map(r => r.trim()).filter(Boolean);
  const text = resumeText || '';

  const allFound = extractSkillsFromText(text, requirements);
  const skillsFound = requirements.filter(r => skillInText(r, text));
  const skillGaps = findSkillGaps(allFound, requirements);
  const experienceYears = calcExperienceYears(text);
  const atsScore = calcAtsScore(text, job);
  const matchScore = calcJobMatchScore(allFound, requirements);

  const expBonus = Math.min(15, experienceYears * 2);
  let aiScore = Math.round(matchScore * 0.55 + atsScore * 0.25 + expBonus);
  aiScore = Math.max(0, Math.min(100, aiScore));

  const rating = aiScore >= 85 ? 'Strong match' : aiScore >= 70 ? 'Good match' : aiScore >= 50 ? 'Partial match' : 'Weak match';
  const recommendation = aiScore >= 80 ? 'Interview' : aiScore >= 60 ? 'Screen' : aiScore >= 40 ? 'Hold' : 'Reject';

  const aiSummary = requirements.length
    ? `${rating} for ${jobTitle}. Matched ${skillsFound.length}/${requirements.length} required skills` +
      (experienceYears ? ` with ~${experienceYears} years experience.` : '.') +
      (skillGaps.length ? ` Gaps: ${skillGaps.slice(0, 4).join(', ')}.` : ' Core requirements met.')
    : `${rating} for ${jobTitle}. ATS compatibility ${atsScore}/100.`;

  const recommendedStage = aiScore >= 75 ? 'AI Screened' : aiScore >= 50 ? 'Applied' : aiScore < 40 ? 'Rejected' : 'Applied';

  return {
    aiScore,
    atsScore,
    matchScore,
    aiSummary,
    skillsFound: [...new Set([...skillsFound, ...allFound.slice(0, 8)])],
    skillGaps,
    experienceYears,
    recommendedStage,
    screeningProvider: 'local',
    aiAnalysis: {
      strengths: skillsFound.slice(0, 5),
      concerns: skillGaps.slice(0, 4),
      recommendation,
      experienceLevel: experienceYears >= 7 ? 'Senior' : experienceYears >= 3 ? 'Mid' : experienceYears > 0 ? 'Junior' : 'Unknown',
      cultureFit: aiScore >= 75 ? 'High' : aiScore >= 55 ? 'Medium' : 'Low',
      matchScore,
    },
  };
}

async function aiScreen(job, resumeText) {
  const requirements = (job?.requirements || []).join(', ');
  const prompt = `You are a senior HR recruiter and ATS system used by enterprise companies.
Analyze this resume against the job posting. Be objective and specific.

Job Title: ${job?.title || 'Open Role'}
Department: ${job?.department || 'N/A'}
Required Skills: ${requirements}
Description: ${(job?.description || '').slice(0, 600)}

Resume:
${(resumeText || '').slice(0, 4000)}

Respond ONLY with valid JSON (no markdown):
{
  "aiScore": <0-100 overall fit>,
  "atsScore": <0-100 ATS parseability and keyword match>,
  "matchScore": <0-100 required skills overlap>,
  "aiSummary": "<2-3 sentence professional recruiter assessment>",
  "skillsFound": ["matched skill 1", "matched skill 2"],
  "skillGaps": ["missing skill 1"],
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "concerns": ["concern 1", "concern 2"],
  "recommendation": "Interview" | "Screen" | "Hold" | "Reject",
  "experienceLevel": "Junior" | "Mid" | "Senior",
  "cultureFit": "High" | "Medium" | "Low",
  "recommendedStage": "AI Screened" | "Shortlisted" | "Applied" | "Rejected"
}`;

  const ai = await chatJson(prompt, 700);
  if (!ai?.parsed) return null;

  const parsed = ai.parsed;
  const local = localScreen(job, resumeText);

  return {
    aiScore: Math.min(100, Math.max(0, Number(parsed.aiScore) || local.aiScore)),
    atsScore: Math.min(100, Math.max(0, Number(parsed.atsScore) || local.atsScore)),
    matchScore: Math.min(100, Math.max(0, Number(parsed.matchScore) || local.matchScore)),
    aiSummary: parsed.aiSummary || local.aiSummary,
    skillsFound: parsed.skillsFound?.length ? parsed.skillsFound : local.skillsFound,
    skillGaps: parsed.skillGaps?.length ? parsed.skillGaps : local.skillGaps,
    experienceYears: local.experienceYears,
    recommendedStage: parsed.recommendedStage || local.recommendedStage,
    screeningProvider: ai.provider,
    aiAnalysis: {
      strengths: parsed.strengths || local.aiAnalysis.strengths,
      concerns: parsed.concerns || local.aiAnalysis.concerns,
      recommendation: parsed.recommendation || local.aiAnalysis.recommendation,
      experienceLevel: parsed.experienceLevel || local.aiAnalysis.experienceLevel,
      cultureFit: parsed.cultureFit || local.aiAnalysis.cultureFit,
      matchScore: Number(parsed.matchScore) || local.matchScore,
    },
  };
}

/**
 * Main entry: screen from plain text
 */
async function screenCandidate(job, resumeText) {
  if (!resumeText || resumeText.trim().length < 20) {
    return {
      aiScore: 0,
      atsScore: 0,
      matchScore: 0,
      aiSummary: 'Insufficient resume content. Upload a PDF or paste at least 20 characters of resume text.',
      skillsFound: [],
      skillGaps: job?.requirements || [],
      experienceYears: 0,
      recommendedStage: 'Applied',
      screeningProvider: 'none',
      aiAnalysis: null,
    };
  }

  const aiResult = await aiScreen(job, resumeText);
  if (aiResult) return aiResult;
  return localScreen(job, resumeText);
}

/**
 * Screen from PDF buffer — parse then score
 */
async function screenCandidateFromPDF(job, pdfBuffer) {
  if (!pdfBuffer?.length) {
    return { error: 'PDF file is empty or missing.', resumeText: '' };
  }
  const resumeText = await extractTextFromPDF(pdfBuffer);
  if (!resumeText || resumeText.length < 20) {
    return {
      error: 'Could not extract enough text from PDF. Use a text-based PDF (not scanned image), or paste resume text manually.',
      resumeText: resumeText || '',
    };
  }
  const result = await screenCandidate(job, resumeText);
  if (!result) {
    return { error: 'Screening failed.', resumeText };
  }
  return { ...result, resumeText };
}

function stageFromScore(result, currentStage = 'Applied') {
  if (result.aiScore >= 80) return 'Shortlisted';
  if (result.aiScore >= 75) return 'AI Screened';
  if (result.aiScore < 40) return 'Rejected';
  return currentStage === 'Applied' ? 'Applied' : currentStage;
}

module.exports = {
  screenCandidate,
  screenCandidateFromPDF,
  extractTextFromPDF,
  stageFromScore,
  localScreen,
  calcAtsScore,
};
