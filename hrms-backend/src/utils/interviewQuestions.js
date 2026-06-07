const { chatJson } = require('./aiProvider');

const techBank = {
  react: ['Explain the React reconciliation algorithm and when it matters in production.', 'How do you prevent unnecessary re-renders in a large React tree?'],
  nodejs: ['Walk through the Node.js event loop with a real debugging example.', 'How do you design graceful shutdown for a Node.js service?'],
  python: ['When would you choose asyncio vs multiprocessing in Python?', 'Explain decorators and a production use case.'],
  mongodb: ['Design a schema for high-write analytics — when would you embed vs reference?', 'Explain aggregation pipelines for reporting dashboards.'],
  aws: ['Design a fault-tolerant deployment on AWS for a stateless API.', 'Compare Lambda vs ECS for bursty workloads.'],
};

async function buildInterviewQuestions({ jobTitle, skills = [], level }) {
  const behavioural = [
    'Describe a time you delivered under a hard deadline with incomplete requirements.',
    'How do you handle technical disagreement with a senior stakeholder?',
    'Tell me about a production incident you owned end-to-end.',
  ];

  let questions = [
    `As a ${level || 'mid-level'} ${jobTitle || 'engineer'}, walk me through your most impactful project.`,
    ...behavioural,
  ];

  skills.forEach(skill => {
    const key = Object.keys(techBank).find(k => String(skill).toLowerCase().includes(k));
    if (key) questions.push(...techBank[key]);
  });

  const ai = await chatJson(
    `Generate 5 technical interview questions for a ${level || 'Mid'} ${jobTitle} with skills: ${skills.join(', ')}. Return JSON: {"questions":["q1","q2","q3","q4","q5"]}`,
    500
  );
  if (ai?.parsed?.questions?.length) {
    questions = [...ai.parsed.questions, ...questions];
  }

  return [...new Set(questions)].slice(0, 12);
}

module.exports = { buildInterviewQuestions };
