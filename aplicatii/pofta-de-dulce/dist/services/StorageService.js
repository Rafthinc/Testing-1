// Compiled from src/services/StorageService.ts
export class StorageService {
  prefix;

  constructor(prefix = 'cbt_vn_dulce_') {
    this.prefix = prefix;
  }

  read(key, fallback) {
    try {
      const raw = window.localStorage.getItem(`${this.prefix}${key}`);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  write(key, value) {
    try {
      window.localStorage.setItem(`${this.prefix}${key}`, JSON.stringify(value));
    } catch {
      // Silențios
    }
  }

  getDiscoveredEndings() {
    const data = this.read('endings', []);
    return Array.isArray(data) ? data : [];
  }

  markEndingDiscovered(endingId) {
    const unique = new Set(this.getDiscoveredEndings());
    unique.add(endingId);
    const result = Array.from(unique);
    this.write('endings', result);
    return result;
  }

  getShowCbtTags() {
    return this.read('show_cbt_tags', true);
  }

  saveShowCbtTags(show) {
    this.write('show_cbt_tags', show);
  }
}
