const Job = require('../models/Job');
const Candidate = require('../models/Candidate');
const { extractTextFromPDF } = require('../utils/aiScreening');
const { generateApplicationRef } = require('../utils/slugify');
const { findPublicJob, backfillJobSlugs } = require('../utils/jobSlug');
const { sendApplicationReceivedEmail } = require('../services/emailService');
const path = require('path');

// GET /api/public/jobs
const listJobs = async (_req, res) => {
  try {
    const jobs = await Job.find({ status: 'Active' }).sort({ createdAt: -1 });
    const withSlugs = await backfillJobSlugs(jobs);
    const data = withSlugs.map(j => ({
      _id: j._id,
      title: j.title,
      department: j.department,
      description: j.description,
      location: j.location,
      type: j.type,
      requirements: j.requirements,
      slug: j.slug,
      applicationCount: j.applicationCount,
      createdAt: j.createdAt,
    }));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getJob = async (req, res) => {
  try {
    const job = await findPublicJob(req.params.slug);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found or no longer accepting applications' });
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const applyToJob = async (req, res) => {
  try {
    const job = await findPublicJob(req.params.slug);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    const { name, email, phone, resumeText } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }

    let text = resumeText || '';
    if (req.file?.path) {
      const fs = require('fs');
      const buffer = fs.readFileSync(req.file.path);
      text = await extractTextFromPDF(buffer);
      if (!text || text.length < 20) {
        return res.status(400).json({ success: false, message: 'Could not read PDF. Paste resume text or use a text-based PDF.' });
      }
    }
    if (!text || text.length < 20) {
      return res.status(400).json({ success: false, message: 'Resume PDF or text (min 20 chars) is required' });
    }

    const applicationRef = generateApplicationRef();
    const resumeUrl = req.file?.path ? `/uploads/resumes/${path.basename(req.file.path)}` : undefined;

    const applicantUserId = req.user?.role === 'applicant' ? req.user._id : undefined;
    const applyEmail = req.user?.role === 'applicant' ? req.user.email : email;
    const applyName = req.user?.role === 'applicant'
      ? `${req.user.firstName} ${req.user.lastName}`.trim()
      : name;
    const applyPhone = phone || req.user?.phone;

    let candidate = await Candidate.create({
      jobId: job._id,
      name: applyName,
      email: applyEmail.toLowerCase(),
      phone: applyPhone,
      resumeText: text,
      resumeUrl,
      resumeFileName: req.file?.originalname,
      applicationRef,
      applicantUserId,
      appliedVia: 'careers',
      stage: 'Applied',
    });
    await Job.findByIdAndUpdate(job._id, { $inc: { applicationCount: 1 } });

    await sendApplicationReceivedEmail(
      await Candidate.findById(candidate._id),
      job
    );

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully. HR will review your application.',
      data: {
        applicationRef,
        name: candidate.name,
        email: candidate.email,
        stage: 'Applied',
        jobTitle: job.title,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/public/applications/status?email=&ref=
const checkApplicationStatus = async (req, res) => {
  try {
    const { email, ref } = req.query;
    if (!email || !ref) {
      return res.status(400).json({ success: false, message: 'Email and application reference are required' });
    }

    const candidate = await Candidate.findOne({
      email: email.toLowerCase(),
      applicationRef: ref.toUpperCase(),
    }).populate('jobId', 'title department');

    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Application not found. Check your email and reference ID.' });
    }

    res.json({
      success: true,
      data: {
        applicationRef: candidate.applicationRef,
        name: candidate.name,
        jobTitle: candidate.jobId?.title,
        department: candidate.jobId?.department,
        stage: candidate.stage,
        resultsReleased: candidate.resultsReleased,
        screeningRank: candidate.resultsReleased ? candidate.screeningRank : null,
        aiScore: candidate.resultsReleased && candidate.aiScore > 0 ? candidate.aiScore : null,
        matchScore: candidate.resultsReleased ? candidate.matchScore : null,
        atsScore: candidate.resultsReleased ? candidate.atsScore : null,
        aiSummary: candidate.resultsReleased ? candidate.aiSummary : null,
        skillsFound: candidate.resultsReleased ? candidate.skillsFound : undefined,
        appliedAt: candidate.appliedAt,
        lastUpdated: candidate.updatedAt,
        message: candidate.resultsReleased
          ? null
          : 'Your application is under review. AI screening results will appear here once HR releases them.',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { listJobs, getJob, applyToJob, checkApplicationStatus };
