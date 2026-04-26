// AI Provider abstraction layer
// Handles Groq, OpenAI, Google Gemini, and OpenRouter

export const AI_PROVIDERS = {
  groq: {
    name: 'Groq',
    label: 'Groq (Free & Fast)',
    badge: 'Recommended',
    badgeColor: 'emerald',
    placeholder: 'gsk_...',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    models: ['llama-3.3-70b-versatile', 'llama3-8b-8192', 'mixtral-8x7b-32768'],
    docsUrl: 'https://console.groq.com/keys',
    docsLabel: 'Get free API key at console.groq.com',
    authHeader: (key) => `Bearer ${key}`,
    buildRequest: (model, messages) => ({ model, messages, temperature: 0.3, max_tokens: 4096, response_format: { type: 'json_object' } }),
  },
  openai: {
    name: 'OpenAI',
    label: 'OpenAI (GPT-4o)',
    badge: 'Powerful',
    badgeColor: 'blue',
    placeholder: 'sk-...',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo'],
    docsUrl: 'https://platform.openai.com/api-keys',
    docsLabel: 'Get API key at platform.openai.com',
    authHeader: (key) => `Bearer ${key}`,
    buildRequest: (model, messages) => ({ model, messages, temperature: 0.3, max_tokens: 4096, response_format: { type: 'json_object' } }),
  },
  gemini: {
    name: 'Google Gemini',
    label: 'Google Gemini',
    badge: 'Free Tier',
    badgeColor: 'amber',
    placeholder: 'AIza...',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models',
    defaultModel: 'gemini-1.5-flash',
    models: ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash'],
    docsUrl: 'https://aistudio.google.com/apikey',
    docsLabel: 'Get free API key at aistudio.google.com',
    authHeader: null, // uses ?key= param
    buildRequest: null, // custom format
  },
  openrouter: {
    name: 'OpenRouter',
    label: 'OpenRouter (Free Models)',
    badge: 'Free Models',
    badgeColor: 'purple',
    placeholder: 'sk-or-...',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
    models: [
      'meta-llama/llama-3.3-70b-instruct:free',
      'google/gemma-3-27b-it:free',
      'deepseek/deepseek-r1:free',
      'microsoft/phi-4-reasoning:free',
    ],
    docsUrl: 'https://openrouter.ai/keys',
    docsLabel: 'Get API key at openrouter.ai (has free models)',
    authHeader: (key) => `Bearer ${key}`,
    buildRequest: (model, messages) => ({
      model,
      messages,
      temperature: 0.3,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    }),
  },
};

/**
 * Call the selected AI provider and get a JSON response
 * @param {string} systemPrompt - System instruction
 * @param {string} userPrompt - User content
 * @param {string} apiKey - User's API key
 * @param {string} providerId - One of: groq | openai | gemini | openrouter
 * @param {string} model - Model ID
 * @returns {Promise<object>} - Parsed JSON response
 */
export async function callAI(systemPrompt, userPrompt, apiKey, providerId, model) {
  const provider = AI_PROVIDERS[providerId];
  if (!provider) throw new Error(`Unknown provider: ${providerId}`);
  if (!apiKey?.trim()) throw new Error('No API key configured. Click "API Settings" to add your key.');

  const selectedModel = model || provider.defaultModel;
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ];

  // Google Gemini uses a different API format
  if (providerId === 'gemini') {
    return callGemini(userPrompt, systemPrompt, apiKey, selectedModel);
  }

  const requestBody = provider.buildRequest(selectedModel, messages);
  const response = await fetch(provider.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': provider.authHeader(apiKey),
      ...(providerId === 'openrouter' ? {
        'HTTP-Referer': window.location.origin,
        'X-Title': 'ATS Resume Pro',
      } : {}),
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = err?.error?.message || `API error ${response.status}`;
    throw new Error(msg);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty response from AI provider.');

  return JSON.parse(content);
}

async function callGemini(userPrompt, systemPrompt, apiKey, model) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const fullPrompt = `${systemPrompt}\n\nIMPORTANT: Respond ONLY with valid JSON, no markdown fences.\n\n${userPrompt}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: fullPrompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 4096 },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = err?.error?.message || `Gemini API error ${response.status}`;
    throw new Error(msg);
  }

  const data = await response.json();
  let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  // Strip potential markdown fences
  text = text.replace(/^```json?\n?/i, '').replace(/```$/i, '').trim();
  return JSON.parse(text);
}

// Prompts
export const ATS_SCORE_SYSTEM = `You are an expert ATS (Applicant Tracking System) analyzer and resume coach. 
Analyze the provided resume against the job description and return ONLY valid JSON with this exact structure:
{
  "overall_score": <0-100 integer>,
  "keyword_score": <0-100>,
  "skills_score": <0-100>,
  "experience_score": <0-100>,
  "education_score": <0-100>,
  "formatting_score": <0-100>,
  "matched_keywords": ["keyword1", "keyword2", ...],
  "missing_keywords": ["keyword1", "keyword2", ...],
  "strengths": ["strength1", "strength2", ...],
  "recommendations": ["rec1", "rec2", "rec3", "rec4", "rec5"],
  "summary": "Brief 2-sentence summary of the match"
}`;

export const ATS_SCORE_USER = (resume, jd) => `
## JOB DESCRIPTION:
${jd}

## RESUME:
${resume}

Analyze the resume against the job description. Be honest and accurate.`;

export const INTERVIEW_PREP_SYSTEM = `You are an expert interview coach. Based on the resume and job description, generate targeted interview preparation content. Return ONLY valid JSON with this exact structure:
{
  "questions": [
    {
      "id": 1,
      "question": "...",
      "type": "Behavioral|Technical|Situational|General",
      "difficulty": "Easy|Medium|Hard",
      "answer_hint": "Detailed answer guidance using STAR format where applicable...",
      "why_asked": "Brief reason this question is likely"
    }
  ],
  "key_topics": ["topic1", "topic2", ...],
  "resume_gaps": ["gap1", "gap2", ...],
  "preparation_tips": ["tip1", "tip2", "tip3"],
  "role_insights": "2-3 sentences about what the interviewer is really looking for"
}`;

export const INTERVIEW_PREP_USER = (resume, jd) => `
## JOB DESCRIPTION:
${jd}

## CANDIDATE'S RESUME:
${resume}

Generate 10 highly targeted interview questions with detailed preparation guidance.`;
