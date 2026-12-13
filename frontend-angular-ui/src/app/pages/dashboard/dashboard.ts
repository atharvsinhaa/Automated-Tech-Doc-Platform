import {
  Component,
  ChangeDetectorRef,
  OnInit,
  OnDestroy
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription, interval, switchMap, takeWhile, tap } from 'rxjs';
import JSZip from 'jszip';

import { ApiService, JobStatus } from '../../services/api.service';
import { JobStateService } from '../../services/job-state.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit, OnDestroy {

  constructor(
    private cdr: ChangeDetectorRef,
    private api: ApiService,
    public jobState: JobStateService
  ) {}

  // ── Input bindings (local to component — not persisted) ────────
  folderPath = '';
  repositoryUrl = '';
  sourceCode = '';
  codeFilename = 'main.py';
  useLlm = true;
  showCodeModal = false;

  activeInput: 'folder' | 'upload' | 'github' | 'code' | null = null;
  pendingFolderUpload: FormData | null = null;

  EXCLUDE_DIRS = ['node_modules','.git','.angular','dist','venv',
                  '.venv','__pycache__','build','.pytest_cache',
                  '.idea','.vscode','.next','target'];

  private pollSub: Subscription | null = null;

  // ── Convenience getters (delegate to service) ─────────────────
  get isGenerating(): boolean { return this.jobState.isGenerating; }
  set isGenerating(v: boolean) { this.jobState.isGenerating = v; }

  get generationCompleted(): boolean { return this.jobState.generationCompleted; }
  set generationCompleted(v: boolean) { this.jobState.generationCompleted = v; }

  get currentStep(): string { return this.jobState.currentStep; }
  set currentStep(v: string) { this.jobState.currentStep = v; }

  get errorMessage(): string { return this.jobState.errorMessage; }
  set errorMessage(v: string) { this.jobState.errorMessage = v; }

  get generatedDocuments() { return this.jobState.generatedDocuments; }
  set generatedDocuments(v) { this.jobState.generatedDocuments = v; }

  // ── Lifecycle ─────────────────────────────────────────────────

  ngOnInit(): void {
    // Resume polling if we navigated away while a job was running
    if (this.jobState.isGenerating && this.jobState.jobId) {
      this.startPolling(this.jobState.jobId);
    }
  }

  // ── Input selection helpers ───────────────────────────────────

  selectFolderInput() {
    if (this.folderPath.trim()) {
      this.activeInput = 'folder';
    }
  }

  async onFolderSelected(event: any) {
    const fileList: FileList = event.target.files;
    if (!fileList?.length) return;

    const zip = new JSZip();
    let count = 0;
    for (const file of Array.from(fileList) as File[]) {
      const segments = file.webkitRelativePath.split('/');
      if (segments.some(s => this.EXCLUDE_DIRS.includes(s))) continue;
      zip.file(file.webkitRelativePath, file);
      count++;
    }
    if (count === 0) {
      this.errorMessage = 'No usable files found in that folder.';
      return;
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    const form = new FormData();
    form.append('file', blob, 'folder.zip');

    this.activeInput = 'folder';
    this.pendingFolderUpload = form;
  }

  selectUploadInput() {
    this.activeInput = 'upload';
  }

  selectGithubInput() {
    if (this.repositoryUrl.trim()) {
      this.activeInput = 'github';
    }
  }

  openCodeModal() {
    if (this.activeInput && this.activeInput !== 'code') {
      return;
    }
    this.activeInput = 'code';
    this.showCodeModal = true;
  }

  closeCodeModal() {
    this.showCodeModal = false;
  }

  // ── Generate ──────────────────────────────────────────────────

  generateDocumentation() {
    let apiCall$;

    if (this.activeInput === 'folder' && this.pendingFolderUpload) {
      apiCall$ = this.api.uploadFolderZip(this.pendingFolderUpload);
    } else if (this.activeInput === 'github' && this.repositoryUrl.trim()) {
      apiCall$ = this.api.createJob('github', this.repositoryUrl.trim(), undefined, this.useLlm);
    } else if (this.activeInput === 'code' && this.sourceCode.trim()) {
      apiCall$ = this.api.createJob('code', this.sourceCode, this.codeFilename || 'main.py', this.useLlm);
    } else {
      this.errorMessage = 'Please select an input source and provide a value.';
      return;
    }

    // Reset state for new job
    this.jobState.resetForNewJob();
    this.isGenerating = true;
    this.currentStep = 'Submitting job…';

    // POST /api/jobs (or /api/jobs/upload-folder)
    apiCall$.subscribe({
      next: (res: any) => {
        this.jobState.jobId = res.job_id;
        this.currentStep = 'Job queued — waiting for pipeline…';
        this.cdr.detectChanges();
        this.startPolling(res.job_id);
      },
      error: (err) => {
        this.isGenerating = false;
        this.errorMessage = `${err.status}: ${err.error?.detail || err.message}`;
        this.currentStep = 'Generate Documentation';
        this.cdr.detectChanges();
      }
    });
  }

  // ── Polling ───────────────────────────────────────────────────

  private startPolling(jobId: string) {
    let alive = true;

    this.pollSub = interval(3000)
      .pipe(
        takeWhile(() => alive),
        switchMap(() => this.api.getJobStatus(jobId)),
        tap((status: JobStatus) => {
          // Update progress label
          if (status.current_step) {
            this.currentStep = status.current_step;
          }

          if (status.status === 'done') {
            alive = false;
            this.onJobDone(jobId, status);
          } else if (status.status === 'failed') {
            alive = false;
            this.onJobFailed(status);
          }
          // 'queued' / 'running' → keep polling
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        error: (err) => {
          alive = false;
          this.isGenerating = false;
          this.errorMessage = `${err.status}: ${err.error?.detail || err.message}`;
          this.currentStep = 'Generate Documentation';
          this.cdr.detectChanges();
        }
      });
  }

  // ── Job completed handlers ────────────────────────────────────

  private onJobDone(jobId: string, status: JobStatus) {
    this.isGenerating = false;
    this.generationCompleted = true;
    this.currentStep = 'Generate Documentation';

    const docs: typeof this.generatedDocuments = [];

    if (status.files?.hld) {
      docs.push({
        title: 'High Level Design (HLD)',
        description:
          'Architecture overview, modules, dependencies and workflows.',
        docType: 'hld',
        downloadUrl: this.api.getDownloadUrl(jobId, 'hld')
      });
    }

    if (status.files?.lld) {
      docs.push({
        title: 'Low Level Design (LLD)',
        description:
          'Detailed implementation, APIs, functions and class relationships.',
        docType: 'lld',
        downloadUrl: this.api.getDownloadUrl(jobId, 'lld')
      });
    }

    if (status.files?.commented_code_dir) {
      docs.push({
        title: 'Commented Source Code',
        description: 'Source code enriched with AI-generated comments.',
        docType: 'commented-code',
        downloadUrl: this.api.getCommentedCodeDownloadUrl(jobId)
      });
    }

    this.generatedDocuments = docs;

    if (status.warning) {
      this.errorMessage = `⚠ ${status.warning}`;
    }
  }

  private onJobFailed(status: JobStatus) {
    this.isGenerating = false;
    this.currentStep = 'Generate Documentation';
    this.errorMessage = status.error || 'Pipeline failed — unknown error.';
  }

  // ── Download ──────────────────────────────────────────────────

  downloadDocument(doc: typeof this.generatedDocuments[number]) {
    if (doc.downloadUrl) {
      window.open(doc.downloadUrl, '_blank');
    } else {
      alert(`${doc.title} — download not available for this artefact.`);
    }
  }

  // ── Cleanup ───────────────────────────────────────────────────

  ngOnDestroy() {
    this.pollSub?.unsubscribe();
  }
}