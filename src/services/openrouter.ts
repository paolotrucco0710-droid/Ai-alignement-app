import { CONFIG } from '../../config';
import { getSettings } from '../db/database';
import type { AnalysisPayload } from '../db/types';
import { buildUserPrompt, COACH_SYSTEM_PROMPT } from '../prompts/coachPrompt';
import { formatTime } from '../db/database';
import type { Note } from '../db/types';

export class OpenRouterError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OpenRouterError';
  }
}

async function resolveCredentials(): Promise<{ apiKey: string; model: string }> {
  const settings = await getSettings();
  const apiKey = (settings.apiKey || CONFIG.OPENROUTER_API_KEY || '').trim();
  const model = (settings.model || CONFIG.OPENROUTER_MODEL || '').trim();

  if (!apiKey || apiKey === 'YOUR_OPENROUTER_API_KEY_HERE') {
    throw new OpenRouterError(
      'API Key mancante. Apri Impostazioni e inserisci la tua chiave OpenRouter.'
    );
  }
  if (!model) {
    throw new OpenRouterError('Modello OpenRouter non configurato.');
  }
  return { apiKey, model };
}

function extractJson(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) return trimmed;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced?.[1]) return fenced[1].trim();

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1);

  throw new OpenRouterError('La risposta del modello non contiene JSON valido.');
}

function validatePayload(data: any): AnalysisPayload {
  if (typeof data !== 'object' || data == null) {
    throw new OpenRouterError('Payload analisi non valido.');
  }

  const score = Number(data.alignment_score);
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new OpenRouterError('Alignment score non valido.');
  }

  const compound = data.compound_effect ?? {};
  const asString = (v: unknown, fallback = '') =>
    typeof v === 'string' ? v : fallback;
  const asStringArray = (v: unknown) =>
    Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];

  return {
    alignment_score: Math.round(score),
    score_rationale: asString(data.score_rationale),
    analysis: asString(data.analysis),
    aligned_actions: asStringArray(data.aligned_actions),
    misaligned_actions: asStringArray(data.misaligned_actions),
    blind_spot: asString(data.blind_spot),
    compound_effect: {
      one_month: asString(compound.one_month),
      one_year: asString(compound.one_year),
      five_years: asString(compound.five_years),
    },
    tomorrow_priority: asString(data.tomorrow_priority),
    final_question: asString(data.final_question),
  };
}

export async function analyzeDay(params: {
  identityMarkdown: string;
  dayKey: string;
  dateLabel: string;
  notes: Note[];
}): Promise<{ payload: AnalysisPayload; rawJson: string }> {
  const { apiKey, model } = await resolveCredentials();

  const userPrompt = buildUserPrompt({
    identityMarkdown: params.identityMarkdown,
    dateLabel: params.dateLabel,
    notes: params.notes.map((n) => ({
      time: formatTime(n.createdAt),
      content: n.content,
    })),
  });

  const response = await fetch(`${CONFIG.OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://align.local',
      'X-Title': 'ALIGN',
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      messages: [
        { role: 'system', content: COACH_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const err = await response.json();
      detail = err?.error?.message || JSON.stringify(err);
    } catch {
      detail = await response.text();
    }
    throw new OpenRouterError(
      `OpenRouter errore ${response.status}: ${detail || 'richiesta fallita'}`
    );
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new OpenRouterError('Risposta vuota da OpenRouter.');
  }

  const rawJson = extractJson(content);
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new OpenRouterError('Impossibile parsare il JSON dell\'analisi.');
  }

  return { payload: validatePayload(parsed), rawJson };
}
