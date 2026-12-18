/**
 * Serviciu tipizat pentru persistența finalurilor descoperite și a preferințelor.
 */

import { EndingId } from '../enums/StoryEnums.js';

export class StorageService {
  private readonly prefix: string;

  public constructor(prefix = 'cbt_vn_dulce_') {
    this.prefix = prefix;
  }

  private read<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(`${this.prefix}${key}`);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private write<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(`${this.prefix}${key}`, JSON.stringify(value));
    } catch {
      // Silențios în browsere cu storage restricționat
    }
  }

  public getDiscoveredEndings(): EndingId[] {
    const data = this.read<EndingId[]>('endings', []);
    return Array.isArray(data) ? data : [];
  }

  public markEndingDiscovered(endingId: EndingId): EndingId[] {
    const unique = new Set<EndingId>(this.getDiscoveredEndings());
    unique.add(endingId);
    const result = Array.from(unique);
    this.write('endings', result);
    return result;
  }

  public getShowCbtTags(): boolean {
    return this.read<boolean>('show_cbt_tags', true);
  }

  public saveShowCbtTags(show: boolean): void {
    this.write('show_cbt_tags', show);
  }
}
