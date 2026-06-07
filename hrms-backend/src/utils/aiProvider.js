/**
 * Unified AI provider — prefers free Gemini when GEMINI_API_KEY is set, then OpenAI.
 */

function parseJsonFromText(content) {
  if (!content) return null;
  try {
    return JSON.parse(content);
  } catch {
    const match = String(content).match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function geminiChat(prompt, maxTokens = 700) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: maxTokens,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Gemini ${res.status}: ${errBody.slice(0, 160)}`);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return text.trim() || null;
  } catch (err) {
    console.warn('Gemini request failed:', err.message);
    return null;
  }
}

async function openaiChat(prompt, maxTokens = 700) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`OpenAI ${res.status}: ${errBody.slice(0, 160)}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch (err) {
    console.warn('OpenAI request failed:', err.message);
    return null;
  }
}

async function chatJson(prompt, maxTokens = 700) {
  const geminiContent = await geminiChat(prompt, maxTokens);
  if (geminiContent) {
    const parsed = parseJsonFromText(geminiContent);
    if (parsed) return { parsed, provider: 'gemini', raw: geminiContent };
  }

  const openaiContent = await openaiChat(prompt, maxTokens);
  if (openaiContent) {
    const parsed = parseJsonFromText(openaiContent);
    if (parsed) return { parsed, provider: 'openai', raw: openaiContent };
  }

  return null;
}

async function chatText(prompt, maxTokens = 300) {
  const gemini = await geminiChat(prompt, maxTokens);
  if (gemini) return { text: gemini.replace(/^["']|["']$/g, ''), provider: 'gemini' };

  const openai = await openaiChat(prompt, maxTokens);
  if (openai) return { text: openai, provider: 'openai' };

  return null;
}

function getAiConfig() {
  const gemini = !!process.env.GEMINI_API_KEY;
  const openai = !!process.env.OPENAI_API_KEY;
  let engine = 'local';
  if (gemini && openai) engine = 'gemini+openai+local';
  else if (gemini) engine = 'gemini+local';
  else if (openai) engine = 'openai+local';

  return {
    geminiConfigured: gemini,
    openaiConfigured: openai,
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    engine,
    primaryProvider: gemini ? 'gemini' : openai ? 'openai' : 'local',
  };
}

module.exports = {
  chatJson,
  chatText,
  parseJsonFromText,
  getAiConfig,
  geminiChat,
  openaiChat,
};
