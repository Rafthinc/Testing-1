/**
 * @fileoverview Punctul de intrare (Composition Root) pentru aplicația „Fără Țigări”.
 */

import { SmokingStorageService } from './js/services/StorageService.js';
import { AppController } from './js/ui/AppController.js';

document.addEventListener('DOMContentLoaded', () => {
  const storage = new SmokingStorageService();
  const app = new AppController(storage);
  app.init();
});
