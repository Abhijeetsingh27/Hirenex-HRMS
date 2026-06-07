const Job = require('../models/Job');
const { uniqueJobSlug } = require('./slugify');

async function ensureJobSlug(job) {
  if (!job.slug) {
    job.slug = await uniqueJobSlug(Job, job.title, job._id);
    await job.save();
  }
  return job;
}

async function findPublicJob(param) {
  if (!param) return null;

  let job = await Job.findOne({ slug: param, status: 'Active' });
  if (job) return ensureJobSlug(job);

  if (/^[a-f0-9]{24}$/i.test(param)) {
    job = await Job.findOne({ _id: param, status: 'Active' });
    if (job) return ensureJobSlug(job);
  }

  const activeJobs = await Job.find({ status: 'Active' });
  for (const j of activeJobs) {
    await ensureJobSlug(j);
    if (j.slug === param) return j;
  }
  return null;
}

async function backfillJobSlugs(jobs) {
  const out = [];
  for (const job of jobs) {
    out.push(await ensureJobSlug(job));
  }
  return out;
}

module.exports = { ensureJobSlug, findPublicJob, backfillJobSlugs };
