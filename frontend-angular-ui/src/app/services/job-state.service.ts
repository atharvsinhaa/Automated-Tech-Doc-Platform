import { Injectable } from '@angular/core';

// ── Types ───────────────────────────────────────────────────────────

export interface GeneratedDocument {
  title: string;
  description: string;
  docType?: 'hld' | 'lld' | 'commented-code';
  downloadUrl?: string;
}

// ── Service ─────────────────────────────────────────────────────────

/**
 * Singleton service that holds dashboard generation state.
 *
 * Because it is `providedIn: 'root'`, it lives for the entire
 * browser session — navigating between routes does NOT destroy it.
 * State resets only on a full page reload.
 */
@Injectable({ providedIn: 'root' })
export class JobStateService {

  // ── Job identity ────────────────────────────────────────────────
  jobId: string | null = null;

  // ── Generation lifecycle ────────────────────────────────────────
  isGenerating = false;
  generationCompleted = false;
  currentStep = 'Generate Documentation';
  errorMessage = '';
  warningMessage = '';

  // ── Results ─────────────────────────────────────────────────────
  generatedDocuments: GeneratedDocument[] = [];

  // ── Reset (called only when starting a NEW generation) ─────────
  resetForNewJob(): void {
    this.jobId = null;
    this.isGenerating = false;
    this.generationCompleted = false;
    this.currentStep = 'Generate Documentation';
    this.errorMessage = '';
    this.warningMessage = '';
    this.generatedDocuments = [];
  }
}
