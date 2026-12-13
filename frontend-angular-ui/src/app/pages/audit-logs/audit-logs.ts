import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-logs.html',
  styleUrls: ['./audit-logs.css']
})
export class AuditLogs implements OnInit {

  activityLogs: any[] = [];
  complianceLogs: any[] = [];
  metrics: any = { total: 0, done: 0, failed: 0, by_source_type: {}, avg_duration_seconds: null };

  // View modal state
  selectedLog: any = null;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.apiService.getAuditLogs().subscribe((res: any) => {
      this.activityLogs = res.activityLogs || [];
      this.complianceLogs = res.complianceLogs || [];
    });
    this.apiService.getAuditMetrics().subscribe((res: any) => {
      this.metrics = res;
    });
  }

  get filteredLogs() {
    return this.activityLogs;
  }

  // ── View modal ──────────────────────────────────────────────────

  openViewModal(log: any): void {
    this.selectedLog = log;
  }

  closeViewModal(): void {
    this.selectedLog = null;
  }

  /** Format avg_duration_seconds for display. */
  get avgDurationDisplay(): string {
    const s = this.metrics?.avg_duration_seconds;
    if (s == null) return '—';
    if (s < 60) return `${Math.round(s)}s`;
    const m = Math.floor(s / 60);
    const sec = Math.round(s % 60);
    return `${m}m ${sec}s`;
  }
}
