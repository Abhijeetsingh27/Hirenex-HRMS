function slugify(text) {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
}

async function uniqueJobSlug(Job, title, excludeId = null) {
  let base = slugify(title) || 'job';
  let slug = base;
  let n = 1;
  while (true) {
    const filter = { slug };
    if (excludeId) filter._id = { $ne: excludeId };
    const exists = await Job.findOne(filter);
    if (!exists) return slug;
    slug = `${base}-${++n}`;
  }
}

function generateApplicationRef() {
  const part = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `HNX-${part}`;
}

module.exports = { slugify, uniqueJobSlug, generateApplicationRef };
