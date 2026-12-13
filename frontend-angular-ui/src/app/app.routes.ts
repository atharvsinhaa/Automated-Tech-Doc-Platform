import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { AuditLogs } from './pages/audit-logs/audit-logs';

export const routes: Routes = [

  {
    path: '',
    component: Dashboard
  },

  {
    path: 'audit-logs',
    component: AuditLogs
  },

  {
    path: '**',
    redirectTo: ''
  }

];
