const Candidate = require('../models/Candidate');

const Job = require('../models/Job');

const { screenCandidate, screenCandidateFromPDF, stageFromScore } = require('../utils/aiScreening');

const { chatText, getAiConfig } = require('../utils/aiProvider');

const { buildInterviewQuestions } = require('../utils/interviewQuestions');



function applyScreeningFields(result) {

  if (!result) return {};

  return {

    aiScore: result.aiScore,

    atsScore: result.atsScore,

    matchScore: result.matchScore || 0,

    aiSummary: result.aiSummary,

    skillsFound: result.skillsFound,

    skillGaps: result.skillGaps,

    experienceYears: result.experienceYears || 0,

    screeningProvider: result.screeningProvider || 'local',

    aiAnalysis: result.aiAnalysis || null,

    screenedAt: new Date(),

  };

}



const screenCandidatePdf = async (req, res) => {

  try {

    if (!req.file) return res.status(400).json({ success: false, message: 'Resume PDF required' });



    const { candidateId, jobId } = req.body;

    const job = await Job.findById(jobId);

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });



    const parsed = await screenCandidateFromPDF(job, req.file.buffer);

    if (!parsed || parsed.error) {

      return res.status(400).json({ success: false, message: parsed?.error || 'PDF screening failed' });

    }



    const { resumeText, ...result } = parsed;

    const stage = stageFromScore(result, 'Applied');



    let candidate = null;

    if (candidateId) {

      candidate = await Candidate.findByIdAndUpdate(

        candidateId,

        { ...applyScreeningFields(result), resumeText: resumeText || '', stage },

        { new: true }

      );

    }



    res.json({

      success: true,

      message: `AI screening complete (${result.screeningProvider})`,

      data: { candidate, screening: { ...result, resumeText: resumeText || '' } },

    });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



const screenText = async (req, res) => {

  try {

    const { resumeText, jobId, candidateId } = req.body;

    if (!resumeText) return res.status(400).json({ success: false, message: 'Resume text required' });



    const job = await Job.findById(jobId);

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });



    const result = await screenCandidate(job, resumeText);

    const stage = stageFromScore(result, 'Applied');



    let candidate = null;

    if (candidateId) {

      candidate = await Candidate.findByIdAndUpdate(

        candidateId,

        { ...applyScreeningFields(result), resumeText, stage },

        { new: true }

      );

    }



    res.json({ success: true, data: { candidate, screening: result } });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



const bulkScreen = async (req, res) => {

  try {

    const { jobId } = req.params;

    const job = await Job.findById(jobId);

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });



    const candidates = await Candidate.find({ jobId, stage: 'Applied' });

    const results = [];



    for (const c of candidates) {

      if (!c.resumeText || c.resumeText.length < 20) {

        results.push({ id: c._id, name: c.name, skipped: true });

        continue;

      }

      const result = await screenCandidate(job, c.resumeText);

      const stage = stageFromScore(result, c.stage);

      await Candidate.findByIdAndUpdate(c._id, { ...applyScreeningFields(result), stage });

      results.push({ id: c._id, name: c.name, score: result.aiScore, provider: result.screeningProvider });

    }



    res.json({ success: true, message: `Screened ${results.filter(r => !r.skipped).length} candidates`, data: results });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



const generateAndSaveQuestions = async (req, res) => {

  try {

    const candidate = await Candidate.findById(req.params.candidateId).populate('jobId', 'title requirements');

    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });



    const questions = await buildInterviewQuestions({

      jobTitle: candidate.jobId?.title || 'Software Engineer',

      skills: candidate.skillsFound?.length ? candidate.skillsFound : (candidate.jobId?.requirements || []),

      level: candidate.aiAnalysis?.experienceLevel || 'Mid',

    });



    const updated = await Candidate.findByIdAndUpdate(

      candidate._id,

      { interviewQuestions: questions },

      { new: true }

    );



    res.json({ success: true, data: questions, candidate: updated });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



const aiShortlist = async (req, res) => {

  try {

    const { jobId } = req.params;

    const { topN = 5, minScore = 65 } = req.body;



    const job = await Job.findById(jobId);

    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });



    const candidates = await Candidate.find({

      jobId,

      aiScore: { $gte: minScore },

    }).sort({ aiScore: -1, appliedAt: 1 }).limit(topN);



    if (!candidates.length) {

      return res.status(400).json({

        success: false,

        message: `No screened candidates with score ≥ ${minScore}. Run AI screening first.`,

      });

    }



    const results = [];

    for (const c of candidates) {

      let recommendation = `Strong match (${c.aiScore}/100) for ${job.title}. Skills align with role requirements.`;



      if (c.resumeText) {

        const ai = await chatText(

          `You are an HR AI. Job: ${job.title}. Required: ${(job.requirements || []).join(', ')}. Candidate score: ${c.aiScore}. Skills: ${(c.skillsFound || []).join(', ')}. Gaps: ${(c.skillGaps || []).join(', ')}. Write a 2-sentence hiring recommendation (Hire/Consider/Pass). Return plain text only.`,

          120

        );

        if (ai?.text) recommendation = ai.text.trim();

      }



      const updated = await Candidate.findByIdAndUpdate(c._id, {

        stage: 'Shortlisted',

        hiringRecommendation: recommendation,

        aiAnalysis: { ...(c.aiAnalysis || {}), recommendation },

      }, { new: true });



      results.push({

        id: updated._id,

        name: updated.name,

        aiScore: updated.aiScore,

        screeningRank: updated.screeningRank,

        recommendation,

      });

    }



    res.json({

      success: true,

      message: `AI shortlisted top ${results.length} candidate(s) for ${job.title}`,

      data: results,

    });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



const generateInterviewQuestions = async (req, res) => {

  try {

    const { jobTitle, skills = [], level } = req.body;

    const questions = await buildInterviewQuestions({ jobTitle, skills, level });

    res.json({ success: true, data: questions });

  } catch (err) {

    res.status(500).json({ success: false, message: err.message });

  }

};



const getAiStatus = async (_req, res) => {

  res.json({ success: true, data: getAiConfig() });

};



module.exports = {

  screenCandidatePdf, screenText, bulkScreen,

  generateInterviewQuestions, generateAndSaveQuestions, aiShortlist, getAiStatus,

};


