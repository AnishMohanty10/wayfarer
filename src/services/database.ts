import * as SQLite from 'expo-sqlite';
import { JournalEntry, CreateJournalEntryDTO, UpdateJournalEntryDTO } from '../types/journal';
import { Platform } from 'react-native';

const DB_NAME = 'wayfarer.db';

// In-memory fallback for environments where expo-sqlite native module isn't loaded (e.g. Node/Jest or web)
let memoryStore: JournalEntry[] = [];
let dbInstance: SQLite.SQLiteDatabase | null = null;
let isNativeDb = false;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  if (!dbInstance) {
    try {
      dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
      isNativeDb = true;
      await initSchema(dbInstance);
    } catch (e) {
      console.warn('SQLite native database not available, using in-memory store:', e);
      isNativeDb = false;
      return null;
    }
  }
  return dbInstance;
}

async function initSchema(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      note TEXT NOT NULL,
      photoUri TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      placeName TEXT NOT NULL,
      address TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      isFavorite INTEGER NOT NULL DEFAULT 0,
      tags TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_entries_createdAt ON entries(createdAt DESC);
  `);
}

export const DatabaseService = {
  async init(): Promise<void> {
    await getDatabase();
  },

  async getAllEntries(): Promise<JournalEntry[]> {
    const db = await getDatabase();
    if (!db || !isNativeDb) {
      return [...memoryStore].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    const rows = await db.getAllAsync<{
      id: string;
      title: string;
      note: string;
      photoUri: string;
      latitude: number;
      longitude: number;
      placeName: string;
      address: string | null;
      createdAt: string;
      updatedAt: string;
      isFavorite: number;
      tags: string | null;
    }>('SELECT * FROM entries ORDER BY createdAt DESC;');

    return rows.map((r) => ({
      ...r,
      address: r.address ?? undefined,
      isFavorite: Boolean(r.isFavorite),
      tags: r.tags ? JSON.parse(r.tags) : undefined,
    }));
  },

  async getEntryById(id: string): Promise<JournalEntry | null> {
    const db = await getDatabase();
    if (!db || !isNativeDb) {
      return memoryStore.find((e) => e.id === id) || null;
    }

    const row = await db.getFirstAsync<{
      id: string;
      title: string;
      note: string;
      photoUri: string;
      latitude: number;
      longitude: number;
      placeName: string;
      address: string | null;
      createdAt: string;
      updatedAt: string;
      isFavorite: number;
      tags: string | null;
    }>('SELECT * FROM entries WHERE id = ?;', [id]);

    if (!row) return null;

    return {
      ...row,
      address: row.address ?? undefined,
      isFavorite: Boolean(row.isFavorite),
      tags: row.tags ? JSON.parse(row.tags) : undefined,
    };
  },

  async insertEntry(dto: CreateJournalEntryDTO): Promise<JournalEntry> {
    const id = Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
    const now = new Date().toISOString();
    const entry: JournalEntry = {
      id,
      title: dto.title,
      note: dto.note,
      photoUri: dto.photoUri,
      latitude: dto.latitude,
      longitude: dto.longitude,
      placeName: dto.placeName,
      address: dto.address,
      createdAt: now,
      updatedAt: now,
      isFavorite: dto.isFavorite ?? false,
      tags: dto.tags,
    };

    const db = await getDatabase();
    if (!db || !isNativeDb) {
      memoryStore.unshift(entry);
      return entry;
    }

    await db.runAsync(
      `INSERT INTO entries (id, title, note, photoUri, latitude, longitude, placeName, address, createdAt, updatedAt, isFavorite, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        entry.id,
        entry.title,
        entry.note,
        entry.photoUri,
        entry.latitude,
        entry.longitude,
        entry.placeName,
        entry.address ?? null,
        entry.createdAt,
        entry.updatedAt,
        entry.isFavorite ? 1 : 0,
        entry.tags ? JSON.stringify(entry.tags) : null,
      ]
    );

    return entry;
  },

  async updateEntry(id: string, updates: UpdateJournalEntryDTO): Promise<JournalEntry | null> {
    const existing = await this.getEntryById(id);
    if (!existing) return null;

    const updated: JournalEntry = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    const db = await getDatabase();
    if (!db || !isNativeDb) {
      memoryStore = memoryStore.map((e) => (e.id === id ? updated : e));
      return updated;
    }

    await db.runAsync(
      `UPDATE entries SET
        title = ?,
        note = ?,
        photoUri = ?,
        latitude = ?,
        longitude = ?,
        placeName = ?,
        address = ?,
        updatedAt = ?,
        isFavorite = ?,
        tags = ?
      WHERE id = ?;`,
      [
        updated.title,
        updated.note,
        updated.photoUri,
        updated.latitude,
        updated.longitude,
        updated.placeName,
        updated.address ?? null,
        updated.updatedAt,
        updated.isFavorite ? 1 : 0,
        updated.tags ? JSON.stringify(updated.tags) : null,
        id,
      ]
    );

    return updated;
  },

  async deleteEntry(id: string): Promise<boolean> {
    const db = await getDatabase();
    if (!db || !isNativeDb) {
      const initialLen = memoryStore.length;
      memoryStore = memoryStore.filter((e) => e.id !== id);
      return memoryStore.length < initialLen;
    }

    const result = await db.runAsync('DELETE FROM entries WHERE id = ?;', [id]);
    return result.changes > 0;
  },

  async clearAll(): Promise<void> {
    const db = await getDatabase();
    if (!db || !isNativeDb) {
      memoryStore = [];
      return;
    }
    await db.runAsync('DELETE FROM entries;');
  },
};
