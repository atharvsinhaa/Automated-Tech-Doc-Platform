import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

// ── Response types ──────────────────────────────────────────────────

export interface JobCreatedResponse {
  job_id: string;
  status: string;
}

export interface JobStatus {
  status: 'queued' | 'running' | 'done' | 'failed';
  current_step?: string;
  error?: string;
  warning?: string;
  files?: {
    hld: string | null;
    lld: string | null;
    commented_code_dir: string | null;
  };
}

// ── Service ─────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class ApiService {

  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * POST /api/jobs — enqueue a pipeline job and return immediately.
   */
  createJob(
    sourceType: 'folder' | 'github' | 'code',
    value: string,
    filename?: string,
    useLlm?: boolean
  ): Observable<JobCreatedResponse> {
    return this.http.post<JobCreatedResponse>(`${this.base}/api/jobs`, {
      source_type: sourceType,
      value,
      filename: filename ?? undefined,
      use_llm: useLlm ?? false
    });
  }

  /**
   * POST /api/jobs/upload-folder — Upload a zipped local folder directly.
   */
  uploadFolderZip(form: FormData): Observable<any> {
    return this.http.post(`${this.base}/api/jobs/upload-folder`, form);
  }

  /**
   * GET /api/jobs/{jobId} — poll current job status.
   */
  getJobStatus(jobId: string): Observable<JobStatus> {
    return this.http.get<JobStatus>(`${this.base}/api/jobs/${jobId}`);
  }

  /**
   * Build the download URL for a completed job's document.
   * Returns an absolute URL string (used as an href or window.open target).
   */
  getDownloadUrl(jobId: string, docType: 'hld' | 'lld'): string {
    return `${this.base}/api/jobs/${jobId}/download/${docType}`;
  }

  /**
   * Build the download URL for the commented code zip archive.
   */
  getCommentedCodeDownloadUrl(jobId: string): string {
    return `${this.base}/api/jobs/${jobId}/download/commented-code`;
  }

  /**
   * GET /api/audit/logs — fetch formatted job logs.
   */
  getAuditLogs(limit: number = 50): Observable<any> {
    return this.http.get(`${this.base}/api/audit/logs?limit=${limit}`);
  }

  /**
   * GET /api/audit/metrics — fetch job metrics.
   */
  getAuditMetrics(): Observable<any> {
    return this.http.get(`${this.base}/api/audit/metrics`);
  }
}
