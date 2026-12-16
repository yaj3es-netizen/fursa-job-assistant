// Fursa – OPTIONAL AI helper for any OpenAI-compatible API. Used only when the user enables it and provides a key.
// Output is treated strictly as text/data (never executed).

export function chatUrl(baseUrl) {
  const b = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!/^https:\/\//i.test(b)) throw new Error('Base URL must start with https://');
  return /\/chat\/completions$/.test(b) ? b : `${b}/chat/completions`;
}

export function originPattern(baseUrl) {
  const u = new URL(chatUrl(baseUrl));
  return `${u.origin}/*`;
}

export async function chat(cfg, messages, { temperature = 0.4, maxTokens = 700, fetchImpl = globalThis.fetch, timeoutMs = 45000 } = {}) {
  if (!cfg || !cfg.apiKey || !cfg.baseUrl || !cfg.model) throw new Error('AI is not configured');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetchImpl(chatUrl(cfg.baseUrl), {
      method: 'POST',
      signal: ctl.signal,
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({ model: cfg.model, messages, temperature, max_tokens: maxTokens }),
    });
    const txt = await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${txt.slice(0, 160)}`);
    const data = JSON.parse(txt);
    const out = data.choices?.[0]?.message?.content;
    if (typeof out !== 'string') throw new Error('Unexpected response format');
    return out.trim();
  } finally { clearTimeout(timer); }
}

export function profileBrief(p = {}) {
  return [
    p.degree && `Degree: ${p.degree}`,
    p.graduationYear && `Graduation year: ${p.graduationYear}`,
    p.titles?.length && `Titles: ${p.titles.join(', ')}`,
    p.skills?.length && `Skills: ${p.skills.slice(0, 25).join(', ')}`,
    p.experience?.length && `Experience: ${p.experience.slice(0, 6).join(' | ')}`,
    p.city && `City: ${p.city}`,
  ].filter(Boolean).join('\n');
}

export async function aiExpandKeywords(cfg, profile, existing = [], opts) {
  const sys = 'You help fresh graduates in Saudi Arabia and the GCC search for jobs. Reply ONLY with a JSON array of strings.';
  const user = `Suggest 12 job-title search keywords for this candidate: 7 in English and 5 in Arabic, matching titles used by employers in Saudi Arabia (entry-level friendly). Avoid duplicates of: ${existing.join(', ') || 'none'}.\n\n${profileBrief(profile)}`;
  return chat(cfg, [{ role: 'system', content: sys }, { role: 'user', content: user }], { temperature: 0.5, maxTokens: 300, ...opts });
}

export async function aiCoverLetter(cfg, profile, job, lang = 'en', opts) {
  const sys = 'You write concise, honest cover letters for entry-level candidates. Never invent experience or skills that are not in the profile. Plain text only, no markdown.';
  const user = `Write a ${lang === 'ar' ? 'formal Arabic (Modern Standard Arabic)' : 'professional English'} cover letter of 150-220 words for the role "${job.title || 'the position'}" at "${job.company || 'the company'}"${job.location ? ` in ${job.location}` : ''}. Sign it with the candidate's name: ${profile.name || ''}.\n\nCandidate profile:\n${profileBrief(profile)}`;
  return chat(cfg, [{ role: 'system', content: sys }, { role: 'user', content: user }], { temperature: 0.6, maxTokens: 700, ...opts });
}

export async function aiTest(cfg, opts) {
  return chat(cfg, [{ role: 'user', content: 'Reply with the single word: OK' }], { maxTokens: 5, temperature: 0, ...opts });
}
