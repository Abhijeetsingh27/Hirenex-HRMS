const Interview = require('../models/Interview');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const { chatJson } = require('../utils/aiProvider');
const { buildInterviewQuestions } = require('../utils/interviewQuestions');

const getAll = async (req, res) => {
  try {
    const { candidateId, jobId, status } = req.query;
    const filter = {};
    if (candidateId) filter.candidateId = candidateId;
    if (jobId) filter.jobId = jobId;
    if (status) filter.status = status;

    const interviews = await Interview.find(filter)
      .populate('candidateId', 'name email stage aiScore')
      .populate('jobId', 'title department')
      .sort({ scheduledAt: 1 });

    res.json({ success: true, data: interviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id)
      .populate('candidateId', 'name email stage aiScore interviewQuestions skillsFound')
      .populate('jobId', 'title department requirements');
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, data: interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const schedule = async (req, res) => {
  try {
    const {
      candidateId, scheduledAt, durationMinutes, mode, locationOrLink,
      interviewerName, interviewerEmail, notes, generateQuestions,
    } = req.body;

    if (!candidateId || !scheduledAt) {
      return res.status(400).json({ success: false, message: 'candidateId and scheduledAt are required' });
    }

    const candidate = await Candidate.findById(candidateId).populate('jobId', 'title requirements');
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });

    let questions = candidate.interviewQuestions || [];
    if (generateQuestions || !questions.length) {
      questions = await buildInterviewQuestions({
        jobTitle: candidate.jobId?.title || 'Software Engineer',
        skills: candidate.skillsFound?.length ? candidate.skillsFound : (candidate.jobId?.requirements || []),
        level: candidate.aiAnalysis?.experienceLevel || 'Mid',
      });
      await Candidate.findByIdAndUpdate(candidateId, { interviewQuestions: questions });
    }

    const interview = await Interview.create({
      candidateId,
      jobId: candidate.jobId._id || candidate.jobId,
      scheduledAt: new Date(scheduledAt),
      durationMinutes: durationMinutes || 45,
      mode: mode || 'Video',
      locationOrLink,
      interviewerName,
      interviewerEmail,
      notes,
      questions,
      createdBy: req.user._id,
    });

    if (['Applied', 'AI Screened', 'Shortlisted'].includes(candidate.stage)) {
      await Candidate.findByIdAndUpdate(candidateId, { stage: 'Shortlisted' });
    }

    const populated = await Interview.findById(interview._id)
      .populate('candidateId', 'name email stage')
      .populate('jobId', 'title department');

    res.status(201).json({
      success: true,
      message: 'Interview scheduled',
      data: populated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const allowed = ['scheduledAt', 'durationMinutes', 'mode', 'locationOrLink', 'interviewerName', 'interviewerEmail', 'status', 'notes', 'questions'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const interview = await Interview.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('candidateId', 'name email stage')
      .populate('jobId', 'title department');

    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    if (updates.status === 'Completed') {
      await Candidate.findByIdAndUpdate(interview.candidateId._id || interview.candidateId, { stage: 'Interviewed' });
    }

    res.json({ success: true, data: interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const interview = await Interview.findByIdAndUpdate(
      req.params.id,
      { status: 'Cancelled' },
      { new: true }
    );
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    res.json({ success: true, message: 'Interview cancelled', data: interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** POST /api/interviews/:id/ai-evaluate — score interview Q&A with Gemini/OpenAI */
const aiEvaluate = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id)
      .populate('candidateId', 'name aiScore skillsFound skillGaps')
      .populate('jobId', 'title requirements');
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    const responses = req.body.responses || interview.responses || [];
    if (!responses.length) {
      return res.status(400).json({ success: false, message: 'Provide responses array with question/answer pairs' });
    }

    const qaBlock = responses.map((r, i) => `Q${i + 1}: ${r.question}\nA${i + 1}: ${r.answer || '(no answer)'}`).join('\n\n');

    const prompt = `You are a senior technical interviewer evaluating a candidate for ${interview.jobId?.title || 'a role'}.
Required skills: ${(interview.jobId?.requirements || []).join(', ')}
Candidate pre-screen score: ${interview.candidateId?.aiScore || 'N/A'}/100

Interview transcript:
${qaBlock}

Respond ONLY with valid JSON:
{
  "aiScore": <0-100>,
  "aiFeedback": "<2-4 sentence assessment>",
  "aiRecommendation": "Strong Hire" | "Hire" | "Maybe" | "No Hire",
  "strengths": ["..."],
  "concerns": ["..."]
}`;

    let aiScore = 70;
    let aiFeedback = 'Interview completed. Review responses manually for final decision.';
    let aiRecommendation = 'Maybe';

    const ai = await chatJson(prompt, 600);
    if (ai?.parsed) {
      aiScore = Math.min(100, Math.max(0, Number(ai.parsed.aiScore) || aiScore));
      aiFeedback = ai.parsed.aiFeedback || aiFeedback;
      aiRecommendation = ai.parsed.aiRecommendation || aiRecommendation;
    } else {
      const answered = responses.filter(r => r.answer && r.answer.trim().length > 10).length;
      aiScore = Math.round((answered / Math.max(responses.length, 1)) * 80);
      aiFeedback = `Local evaluation: ${answered}/${responses.length} questions answered substantively.`;
      aiRecommendation = aiScore >= 75 ? 'Hire' : aiScore >= 55 ? 'Maybe' : 'No Hire';
    }

    const updated = await Interview.findByIdAndUpdate(
      interview._id,
      {
        responses,
        aiScore,
        aiFeedback,
        aiRecommendation,
        status: 'Completed',
      },
      { new: true }
    ).populate('candidateId', 'name email stage');

    await Candidate.findByIdAndUpdate(interview.candidateId._id || interview.candidateId, {
      stage: 'Interviewed',
      interviewNotes: aiFeedback,
    });

    res.json({
      success: true,
      message: `AI interview evaluated (${ai?.provider || 'local'})`,
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getOne, schedule, update, remove, aiEvaluate };
