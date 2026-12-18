/**
 * Serviciu de persistență locală privată (`localStorage`) pentru Jurnalul de Gânduri Automate.
 */

import { EMOTION_MAP } from '../data/ClinicalCatalog.js';
import { IThoughtEntryDTO } from '../interfaces/AppTypes.js';
import { ThoughtEntry } from '../models/ThoughtEntry.js';

export class JournalStorage {
  private readonly storageKey: string;

  public constructor(storageKey = 'pn_ganduri_automate_entries_v1') {
    this.storageKey = storageKey;
  }

  public getAll(): ThoughtEntry[] {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as IThoughtEntryDTO[];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((dto) => {
          try {
            return new ThoughtEntry(dto);
          } catch {
            return null;
          }
        })
        .filter((e): e is ThoughtEntry => e !== null);
    } catch {
      return [];
    }
  }

  public add(entry: ThoughtEntry): ThoughtEntry[] {
    const entries = this.getAll();
    entries.push(entry);
    this.saveAll(entries);
    return entries;
  }

  public remove(entryId: string): ThoughtEntry[] {
    const filtered = this.getAll().filter((e) => e.id !== entryId);
    this.saveAll(filtered);
    return filtered;
  }

  public clear(): void {
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch {
      // Ignoră în mod privat restrictiv
    }
  }

  public formatSessionReport(entries: readonly ThoughtEntry[]): string {
    const formatter = new Intl.DateTimeFormat('ro-RO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const lines: string[] = [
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

  private saveAll(entries: readonly ThoughtEntry[]): void {
    try {
      window.localStorage.setItem(
        this.storageKey,
        JSON.stringify(entries.map((e) => e.toDTO()))
      );
    } catch {
      // Silențios dacă storage-ul este plin/blocat
    }
  }
}
