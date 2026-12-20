import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  SEED_DISCIPLINES,
  SEED_FAQ_CATEGORIES,
  SEED_HERO_STATS,
  SEED_PROCESS_STEPS,
  SEED_PROFILE,
  SEED_RAIL_SLIDES,
  SEED_SKILL_GROUPS,
  SEED_TECHNOLOGIES,
} from './seedData.js';

export type InquiryStatus = 'new' | 'read' | 'archived';

export interface InquiryRecord {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export function createDatabase(dbPath: string) {
  if (dbPath !== ':memory:') {
    mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS portfolio_content (
      key TEXT PRIMARY KEY,
      payload TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'archived')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS metrics (
      key TEXT PRIMARY KEY,
      value INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Idempotent seed of portfolio content stored in SQLite
  const upsertContent = db.prepare(`
    INSERT INTO portfolio_content (key, payload, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET payload = excluded.payload, updated_at = datetime('now')
  `);

  upsertContent.run('profile', JSON.stringify(SEED_PROFILE));
  upsertContent.run('heroStats', JSON.stringify(SEED_HERO_STATS));
  upsertContent.run('railSlides', JSON.stringify(SEED_RAIL_SLIDES));
  upsertContent.run('technologies', JSON.stringify(SEED_TECHNOLOGIES));
  upsertContent.run('disciplines', JSON.stringify(SEED_DISCIPLINES));
  upsertContent.run('skillGroups', JSON.stringify(SEED_SKILL_GROUPS));
  upsertContent.run('processSteps', JSON.stringify(SEED_PROCESS_STEPS));
  upsertContent.run('faqCategories', JSON.stringify(SEED_FAQ_CATEGORIES));

  db.prepare(`INSERT OR IGNORE INTO metrics (key, value) VALUES ('page_views', 0)`).run();

  return {
    getPortfolio() {
      const rows = db.prepare('SELECT key, payload FROM portfolio_content').all() as {
        key: string;
        payload: string;
      }[];
      const data: Record<string, unknown> = {};
      for (const row of rows) {
        data[row.key] = JSON.parse(row.payload);
      }
      const viewsRow = db.prepare(`SELECT value FROM metrics WHERE key = 'page_views'`).get() as
        | { value: number }
        | undefined;
      const inqRow = db.prepare(`SELECT COUNT(*) AS count FROM inquiries`).get() as
        | { count: number }
        | undefined;
      return {
        ...data,
        metrics: {
          pageViews: viewsRow?.value ?? 0,
          inquiriesReceived: inqRow?.count ?? 0,
        },
      };
    },

    incrementPageViews(): number {
      db.prepare(`UPDATE metrics SET value = value + 1 WHERE key = 'page_views'`).run();
      const row = db.prepare(`SELECT value FROM metrics WHERE key = 'page_views'`).get() as {
        value: number;
      };
      return row.value;
    },

    createInquiry(input: { name: string; email: string; subject: string; message: string }): InquiryRecord {
      const stmt = db.prepare(`
        INSERT INTO inquiries (name, email, subject, message, status)
        VALUES (?, ?, ?, ?, 'new')
      `);
      const res = stmt.run(input.name, input.email, input.subject, input.message);
      const id = Number(res.lastInsertRowid);
      const row = db
        .prepare(
          `SELECT id, name, email, subject, message, status, created_at AS createdAt FROM inquiries WHERE id = ?`,
        )
        .get(id) as unknown as InquiryRecord;
      return row;
    },

    listInquiries(status?: InquiryStatus): InquiryRecord[] {
      if (status) {
        return db
          .prepare(
            `SELECT id, name, email, subject, message, status, created_at AS createdAt FROM inquiries WHERE status = ? ORDER BY id DESC LIMIT 200`,
          )
          .all(status) as unknown as InquiryRecord[];
      }
      return db
        .prepare(
          `SELECT id, name, email, subject, message, status, created_at AS createdAt FROM inquiries ORDER BY id DESC LIMIT 200`,
        )
        .all() as unknown as InquiryRecord[];
    },

    updateInquiryStatus(id: number, status: InquiryStatus): InquiryRecord | null {
      const res = db.prepare(`UPDATE inquiries SET status = ? WHERE id = ?`).run(status, id);
      if (res.changes === 0) return null;
      return db
        .prepare(
          `SELECT id, name, email, subject, message, status, created_at AS createdAt FROM inquiries WHERE id = ?`,
        )
        .get(id) as unknown as InquiryRecord;
    },

    deleteInquiry(id: number): boolean {
      const res = db.prepare(`DELETE FROM inquiries WHERE id = ?`).run(id);
      return res.changes > 0;
    },

    close() {
      db.close();
    },
  };
}

export type PortfolioDB = ReturnType<typeof createDatabase>;
