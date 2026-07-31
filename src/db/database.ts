import * as SQLite from 'expo-sqlite';
import type { Analysis, AnalysisPayload, AppSettings, Note } from './types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('align.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS notes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          content TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          day_key TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_notes_day ON notes(day_key);
        CREATE INDEX IF NOT EXISTS idx_notes_created ON notes(created_at);

        CREATE TABLE IF NOT EXISTS analyses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          day_key TEXT NOT NULL,
          created_at TEXT NOT NULL,
          alignment_score INTEGER NOT NULL,
          score_rationale TEXT NOT NULL,
          analysis TEXT NOT NULL,
          aligned_actions TEXT NOT NULL,
          misaligned_actions TEXT NOT NULL,
          blind_spot TEXT NOT NULL,
          compound_one_month TEXT NOT NULL,
          compound_one_year TEXT NOT NULL,
          compound_five_years TEXT NOT NULL,
          tomorrow_priority TEXT NOT NULL,
          final_question TEXT NOT NULL,
          raw_json TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_analyses_day ON analyses(day_key);
        CREATE INDEX IF NOT EXISTS idx_analyses_created ON analyses(created_at);

        CREATE TABLE IF NOT EXISTS identity (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          content TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          api_key TEXT,
          model TEXT
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export function localDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}

export function formatDayLabel(dayKey: string): string {
  const [y, m, d] = dayKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function mapNote(row: any): Note {
  return {
    id: row.id,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    dayKey: row.day_key,
  };
}

function mapAnalysis(row: any): Analysis {
  return {
    id: row.id,
    dayKey: row.day_key,
    createdAt: row.created_at,
    alignmentScore: row.alignment_score,
    scoreRationale: row.score_rationale,
    analysis: row.analysis,
    alignedActions: JSON.parse(row.aligned_actions || '[]'),
    misalignedActions: JSON.parse(row.misaligned_actions || '[]'),
    blindSpot: row.blind_spot,
    compoundOneMonth: row.compound_one_month,
    compoundOneYear: row.compound_one_year,
    compoundFiveYears: row.compound_five_years,
    tomorrowPriority: row.tomorrow_priority,
    finalQuestion: row.final_question,
    rawJson: row.raw_json,
  };
}

export async function createNote(content: string, dayKey?: string): Promise<Note> {
  const db = await getDb();
  const now = new Date().toISOString();
  const key = dayKey ?? localDayKey();
  const result = await db.runAsync(
    `INSERT INTO notes (content, created_at, updated_at, day_key) VALUES (?, ?, ?, ?)`,
    content.trim(),
    now,
    now,
    key
  );
  return {
    id: Number(result.lastInsertRowId),
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
    dayKey: key,
  };
}

export async function updateNote(id: number, content: string): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE notes SET content = ?, updated_at = ? WHERE id = ?`,
    content.trim(),
    now,
    id
  );
}

export async function deleteNote(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM notes WHERE id = ?`, id);
}

export async function getNotesForDay(dayKey: string): Promise<Note[]> {
  const db = await getDb();
  const rows = await db.getAllAsync(
    `SELECT * FROM notes WHERE day_key = ? ORDER BY created_at ASC, id ASC`,
    dayKey
  );
  return rows.map(mapNote);
}

export async function getNoteById(id: number): Promise<Note | null> {
  const db = await getDb();
  const row = await db.getFirstAsync(`SELECT * FROM notes WHERE id = ?`, id);
  return row ? mapNote(row) : null;
}

export async function saveAnalysis(
  dayKey: string,
  payload: AnalysisPayload,
  rawJson: string
): Promise<Analysis> {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO analyses (
      day_key, created_at, alignment_score, score_rationale, analysis,
      aligned_actions, misaligned_actions, blind_spot,
      compound_one_month, compound_one_year, compound_five_years,
      tomorrow_priority, final_question, raw_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    dayKey,
    now,
    Math.round(payload.alignment_score),
    payload.score_rationale,
    payload.analysis,
    JSON.stringify(payload.aligned_actions ?? []),
    JSON.stringify(payload.misaligned_actions ?? []),
    payload.blind_spot,
    payload.compound_effect.one_month,
    payload.compound_effect.one_year,
    payload.compound_effect.five_years,
    payload.tomorrow_priority,
    payload.final_question,
    rawJson
  );

  return {
    id: Number(result.lastInsertRowId),
    dayKey,
    createdAt: now,
    alignmentScore: Math.round(payload.alignment_score),
    scoreRationale: payload.score_rationale,
    analysis: payload.analysis,
    alignedActions: payload.aligned_actions ?? [],
    misalignedActions: payload.misaligned_actions ?? [],
    blindSpot: payload.blind_spot,
    compoundOneMonth: payload.compound_effect.one_month,
    compoundOneYear: payload.compound_effect.one_year,
    compoundFiveYears: payload.compound_effect.five_years,
    tomorrowPriority: payload.tomorrow_priority,
    finalQuestion: payload.final_question,
    rawJson,
  };
}

export async function getLatestAnalysis(): Promise<Analysis | null> {
  const db = await getDb();
  const row = await db.getFirstAsync(
    `SELECT * FROM analyses ORDER BY created_at DESC, id DESC LIMIT 1`
  );
  return row ? mapAnalysis(row) : null;
}

export async function getAnalysisById(id: number): Promise<Analysis | null> {
  const db = await getDb();
  const row = await db.getFirstAsync(`SELECT * FROM analyses WHERE id = ?`, id);
  return row ? mapAnalysis(row) : null;
}

export async function getAllAnalyses(): Promise<Analysis[]> {
  const db = await getDb();
  const rows = await db.getAllAsync(
    `SELECT * FROM analyses ORDER BY day_key DESC, created_at DESC, id DESC`
  );
  return rows.map(mapAnalysis);
}

export async function getAverageScore(days: number): Promise<number | null> {
  const db = await getDb();
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));
  const sinceKey = localDayKey(since);

  const row = await db.getFirstAsync<{ avg: number | null; cnt: number }>(
    `SELECT AVG(alignment_score) as avg, COUNT(*) as cnt
     FROM analyses
     WHERE day_key >= ?`,
    sinceKey
  );

  if (!row || !row.cnt) return null;
  return Math.round(row.avg ?? 0);
}

export async function getIdentity(): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ content: string }>(
    `SELECT content FROM identity WHERE id = 1`
  );
  return row?.content ?? null;
}

export async function setIdentity(content: string): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO identity (id, content, updated_at) VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at`,
    content,
    now
  );
}

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ api_key: string | null; model: string | null }>(
    `SELECT api_key, model FROM settings WHERE id = 1`
  );
  return {
    apiKey: row?.api_key ?? null,
    model: row?.model ?? null,
  };
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  const db = await getDb();
  const current = await getSettings();
  const apiKey = settings.apiKey !== undefined ? settings.apiKey : current.apiKey;
  const model = settings.model !== undefined ? settings.model : current.model;
  await db.runAsync(
    `INSERT INTO settings (id, api_key, model) VALUES (1, ?, ?)
     ON CONFLICT(id) DO UPDATE SET api_key = excluded.api_key, model = excluded.model`,
    apiKey,
    model
  );
}

export async function initDatabase(): Promise<void> {
  await getDb();
}
