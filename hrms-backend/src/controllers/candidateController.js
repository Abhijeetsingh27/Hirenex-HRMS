const fs = require('fs');
const path = require('path');
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');
const { screenCandidate, extractTextFromPDF, stageFromScore } = require('../utils/aiScreening');
const { generateApplicationRef } = require('../utils/slugify');
const { sendStageChangeEmail } = require('../services/emailService');
const { UPLOAD_DIR } = require('../middleware/uploadResume');

function applyScreeningFields(result) {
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

async function resolveResumeText({ file, bodyText, existingText, existingResumeUrl }) {
  if (file?.buffer || file?.path) {
    const buffer = file.buffer || fs.readFileSync(file.path);
    const text = await extractTextFromPDF(buffer);
    if (!text || text.length < 20) {
      return {
        error: 'Could not extract enough text from PDF. Use a text-based PDF (not a scanned image), or paste resume text manually.',
      };
    }
    return {
      text,
      parsedFromPdf: true,
      filePath: file.path,
      fileName: file.originalname,
    };
  }

  const text = bodyText || existingText || '';
  if (text && text.trim().length >= 20) {
    return { text };
  }

  if (existingResumeUrl) {
    const filePath = path.join(UPLOAD_DIR, path.basename(existingResumeUrl));
    if (fs.existsSync(filePath)) {
      const buffer = fs.readFileSync(filePath);
      const parsed = await extractTextFromPDF(buffer);
      if (parsed && parsed.length >= 20) {
        return { text: parsed, parsedFromPdf: true };
      }
    }
  }

  return { text: text || '' };
}

async function assignScreeningRanks(jobId) {
  const filter = { aiScore: { $gt: 0 } };
  if (jobId) filter.jobId = jobId;
  const jobs = jobId ? [jobId] : [...new Set((await Candidate.find(filter).distinct('jobId')).map(String))];

  for (const jid of jobs) {
    const ranked = await Candidate.find({ jobId: jid, aiScore: { $gt: 0 } })
      .sort({ aiScore: -1, appliedAt: 1 });
    for (let i = 0; i < ranked.length; i++) {
      await Candidate.findByIdAndUpdate(ranked[i]._id, { screeningRank: i + 1 });
    }
  }
}

// GET /api/candidates?jobId=&stage=
const getAll = async (req, res) => {
  try {
    const { jobId, stage } = req.query;
    const filter = {};
    if (jobId) filter.jobId = jobId;
    if (stage) filter.stage = stage;

    const candidates = await Candidate.find(filter)
      .populate('jobId', 'title department requirements')
      .sort({ screeningRank: 1, aiScore: -1, appliedAt: -1 });

    res.json({ success: true, data: candidates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/candidates  (JSON or multipart with resume PDF)
const create = async (req, res) => {
  try {
    const { jobId, name, email, phone, resumeText, autoScreen } = req.body;

    const resume = await resolveResumeText({ file: req.file, bodyText: resumeText });
    if (resume.error) {
      return res.status(400).json({ success: false, message: resume.error });
    }

    const resumeUrl = req.file?.path
      ? `/uploads/resumes/${path.basename(req.file.path)}`
      : undefined;

    let candidate = await Candidate.create({
      jobId, name, email, phone,
      resumeText: resume.text || '',
      resumeUrl,
      resumeFileName: req.file?.originalname,
      applicationRef: generateApplicationRef(),
      appliedVia: 'internal',
      stage: 'Applied',
    });
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationCount: 1 } });

    const shouldScreen = (autoScreen === true || autoScreen === 'true') && resume.text && resume.text.trim().length >= 20;
    if (shouldScreen) {
      const job = await Job.findById(jobId);
      if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
      const result = await screenCandidate(job, resume.text);
      const stage = stageFromScore(result, 'Applied');
      candidate = await Candidate.findByIdAndUpdate(candidate._id, {
        ...applyScreeningFields(result),
        stage,
      }, { new: true }).populate('jobId', 'title department');
      await assignScreeningRanks(jobId);
    }

    res.status(201).json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/candidates/:id/screen  (re-screen; optional PDF upload)
const screenOne = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });

    const resume = await resolveResumeText({
      file: req.file,
      bodyText: req.body.resumeText,
      existingText: candidate.resumeText,
      existingResumeUrl: candidate.resumeUrl,
    });
    if (resume.error) {
      return res.status(400).json({ success: false, message: resume.error });
    }
    if (!resume.text || resume.text.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Resume required — upload a PDF or ensure resume text exists (min 20 characters)',
      });
    }

    const job = await Job.findById(candidate.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Associated job not found' });

    const result = await screenCandidate(job, resume.text);
    const newStage = req.body.autoAdvance !== false
      ? stageFromScore(result, candidate.stage)
      : candidate.stage;

    const update = {
      ...applyScreeningFields(result),
      resumeText: resume.text,
      stage: newStage,
    };
    if (req.file?.path) {
      if (candidate.resumeUrl) {
        const oldPath = path.join(UPLOAD_DIR, path.basename(candidate.resumeUrl));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      update.resumeUrl = `/uploads/resumes/${path.basename(req.file.path)}`;
      update.resumeFileName = req.file.originalname;
    }

    const updated = await Candidate.findByIdAndUpdate(candidate._id, update, { new: true })
      .populate('jobId', 'title department requirements');

    await assignScreeningRanks(candidate.jobId);

    res.json({ success: true, data: updated, screening: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/candidates/screen-bulk
const screenBulk = async (req, res) => {
  try {
    const { jobId } = req.body;
    const filter = { stage: 'Applied' };
    if (jobId) filter.jobId = jobId;

    const candidates = await Candidate.find(filter);
    const results = [];

    for (const candidate of candidates) {
      if (!candidate.resumeText || candidate.resumeText.length < 20) {
        results.push({ id: candidate._id, name: candidate.name, skipped: true, reason: 'No resume text — upload PDF first' });
        continue;
      }

      const job = await Job.findById(candidate.jobId);
      if (!job) continue;

      const result = await screenCandidate(job, candidate.resumeText);
      const newStage = stageFromScore(result, candidate.stage);

      await Candidate.findByIdAndUpdate(candidate._id, {
        ...applyScreeningFields(result),
        stage: newStage,
      });

      results.push({ id: candidate._id, name: candidate.name, aiScore: result.aiScore, stage: newStage, provider: result.screeningProvider });
    }

    if (jobId) await assignScreeningRanks(jobId);
    else await assignScreeningRanks();

    res.json({
      success: true,
      message: `Screened ${results.filter(r => !r.skipped).length} candidates`,
      data: results,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/candidates/:id/stage
const updateStage = async (req, res) => {
  try {
    const { stage, interviewNotes } = req.body;
    const prev = await Candidate.findById(req.params.id);
    if (!prev) return res.status(404).json({ success: false, message: 'Candidate not found' });

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { stage, ...(interviewNotes && { interviewNotes }) },
      { new: true }
    ).populate('jobId', 'title department');

    if (stage !== prev.stage) {
      const job = await Job.findById(candidate.jobId?._id || candidate.jobId);
      await sendStageChangeEmail(candidate, job, stage);
    }

    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/candidates/pipeline
const getPipeline = async (req, res) => {
  try {
    const stages = ['Applied', 'AI Screened', 'Shortlisted', 'Interviewed', 'Offer Sent', 'Hired', 'Rejected'];
    const counts = await Candidate.aggregate([
      { $group: { _id: '$stage', count: { $sum: 1 } } },
    ]);
    const map = {};
    counts.forEach(c => { map[c._id] = c.count; });
    const pipeline = stages.map(s => ({ stage: s, count: map[s] || 0 }));
    res.json({ success: true, data: pipeline });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/candidates/:id/resume — serve uploaded PDF (auth-protected)
const getResume = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    if (!candidate.resumeUrl) {
      return res.status(404).json({ success: false, message: 'No PDF resume — only text was submitted' });
    }

    const filePath = path.join(UPLOAD_DIR, path.basename(candidate.resumeUrl));
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Resume file not found. Re-upload the PDF.' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${candidate.resumeFileName || 'resume.pdf'}"`);
    return res.sendFile(path.resolve(filePath));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id).populate('jobId', 'title department requirements description');
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    if (candidate.resumeUrl) {
      const filePath = path.join(UPLOAD_DIR, path.basename(candidate.resumeUrl));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await Job.findByIdAndUpdate(candidate.jobId, { $inc: { applicationCount: -1 } });
    res.json({ success: true, message: 'Candidate deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const releaseResults = async (req, res) => {
  try {
    const { released = true } = req.body;
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { resultsReleased: !!released, resultsReleasedAt: released ? new Date() : null },
      { new: true }
    ).populate('jobId', 'title department');
    if (!candidate) return res.status(404).json({ success: false, message: 'Candidate not found' });
    res.json({
      success: true,
      message: released ? 'Results released — candidate can view on Track Application' : 'Results hidden from candidate',
      data: candidate,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const releaseBulk = async (req, res) => {
  try {
    const { jobId, screenedOnly = true } = req.body;
    const filter = { resultsReleased: false };
    if (jobId) filter.jobId = jobId;
    if (screenedOnly) filter.aiScore = { $gt: 0 };

    const result = await Candidate.updateMany(filter, {
      resultsReleased: true,
      resultsReleasedAt: new Date(),
    });

    res.json({
      success: true,
      message: `Released results for ${result.modifiedCount} candidate(s)`,
      data: { modifiedCount: result.modifiedCount },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAll, getOne, getResume, create, update, updateStage, remove,
  getPipeline, screenOne, screenBulk, releaseResults, releaseBulk,
};
