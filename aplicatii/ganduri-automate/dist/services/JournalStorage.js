// Compiled from src/services/JournalStorage.ts
import { EMOTION_MAP } from '../data/ClinicalCatalog.js';
import { ThoughtEntry } from '../models/ThoughtEntry.js';

export class JournalStorage {
  storageKey;

  constructor(storageKey = 'pn_ganduri_automate_entries_v1') {
    this.storageKey = storageKey;
  }

  getAll() {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((dto) => {
          try {
            return new ThoughtEntry(dto);
          } catch {
            return null;
          }
        })
        .filter((e) => e !== null);
    } catch {
      return [];
    }
  }

  add(entry) {
    const entries = this.getAll();
    entries.push(entry);
    this.saveAll(entries);
    return entries;
  }

  remove(entryId) {
    const filtered = this.getAll().filter((e) => e.id !== entryId);
    this.saveAll(filtered);
    return filtered;
  }

  clear() {
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch {
      // Silențios
    }
  }

  formatSessionReport(entries) {
    const formatter = new Intl.DateTimeFormat('ro-RO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const lines = [
      'JURNAL GÂNDURI AUTOMATE & EMOȚII (psihoterapie-nutritie.ro)',
      `Total înregistrări: ${entries.length}`,
      '',
    ];

    entries.slice(-10).forEach((entry, idx) => {
      const emotion = EMOTION_MAP.get(entry.emotionId);
      const dateStr = formatter.format(new Date(entry.createdAt));
      lines.push(
        `${idx + 1}. [${dateStr}] ${emotion?.label ?? entry.emotionId} (${entry.intensity}/10 — ${emotion?.beckTheme ?? ''})`,
        `   Situație: ${entry.situation}`,
        `   Gând automat: „${entry.automaticThought}”`,
        `   Comportament: ${entry.behavior || '—'}`,
        ''
      );
    });

    return lines.join('\n');
  }

  saveAll(entries) {
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(entries.map((e) => e.toDTO())));
    } catch {
      // Silențios
    }
  }
}
