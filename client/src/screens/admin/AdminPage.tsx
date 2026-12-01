'use client';

import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { apiRequest } from '@/lib/api';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';
import type { AdminReport, AdminStats, AdminUserRow } from './types';

export function AdminPage() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    apiRequest<{ configured: boolean }>('/api/admin/status')
      .then((res) => setConfigured(res.configured))
      .catch(() => setConfigured(true));
  }, []);

  const loadOverview = useCallback(async (token: string) => {
    setLoadingData(true);
    try {
      const res = await apiRequest<{
        stats: AdminStats;
        reports: AdminReport[];
        users: AdminUserRow[];
      }>('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.stats);
      setReports(res.reports);
      setUsers(res.users);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to load moderation data.');
      setAdminToken(null);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError(null);
    try {
      const endpoint = configured ? '/api/admin/login' : '/api/admin/claim';
      const res = await apiRequest<{ adminToken: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ passcode }),
      });
      setConfigured(true);
      setAdminToken(res.adminToken);
      setPasscode('');
      await loadOverview(res.adminToken);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleBan = async (userId: string) => {
    if (!adminToken) return;
    try {
      const res = await apiRequest<{ user: { id: string; banned: boolean } }>(
        `/api/admin/users/${encodeURIComponent(userId)}/toggle-ban`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === res.user.id ? { ...u, banned: res.user.banned } : u))
      );
    } catch {
      // ignore
    }
  };

  const handleToggleResolve = async (reportId: string) => {
    if (!adminToken) return;
    try {
      const res = await apiRequest<{ report: AdminReport }>(
        `/api/admin/reports/${encodeURIComponent(reportId)}/resolve`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      setReports((prev) => prev.map((r) => (r.id === reportId ? res.report : r)));
      await loadOverview(adminToken);
    } catch {
      // ignore
    }
  };

  if (configured === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-[#0E0A1C] text-neutral-600 dark:text-neutral-300 text-sm">
        Checking moderation console status…
      </div>
    );
  }

  if (!adminToken) {
    return (
      <AdminLogin
        configured={configured}
        passcode={passcode}
        onPasscodeChange={setPasscode}
        authError={authError}
        submitting={submitting}
        onSubmit={handleAuthSubmit}
      />
    );
  }

  return (
    <AdminDashboard
      stats={stats}
      reports={reports}
      users={users}
      loadingData={loadingData}
      onRefresh={() => loadOverview(adminToken)}
      onLock={() => setAdminToken(null)}
      onToggleResolve={handleToggleResolve}
      onToggleBan={handleToggleBan}
    />
  );
}
