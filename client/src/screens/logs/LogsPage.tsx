'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Trash2 } from 'lucide-react';
import { LogoMark } from '@/components/ui/Logo';

type Level = 'debug' | 'info' | 'warn' | 'error';
type LogEntry = { level: Level; time: string; service: string; message: string; [key: string]: unknown };

const levelStyles: Record<Level, string> = {
  debug: 'text-slate-500',
  info: 'text-blue-600 dark:text-blue-400',
  warn: 'text-amber-600 dark:text-amber-400',
  error: 'text-red-600 dark:text-red-400',
};

export function LogsPage() {
  const [key, setKey] = useState('');
  const [connected, setConnected] = useState(false);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [level, setLevel] = useState('');
  const [service, setService] = useState('');
  const [search, setSearch] = useState('');
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState('');
  const streamRef = useRef<EventSource | null>(null);

  const filtered = useMemo(() => entries.filter((entry) => {
    if (level && entry.level !== level) return false;
    if (service && !entry.service.toLowerCase().includes(service.toLowerCase())) return false;
    return !search || JSON.stringify(entry).toLowerCase().includes(search.toLowerCase());
  }), [entries, level, search, service]);

  const connect = async () => {
    streamRef.current?.close();
    setError('');
    const response = await fetch(`/api/ops/logs?access_key=${encodeURIComponent(key)}&limit=500`);
    if (!response.ok) {
      setError((await response.json().catch(() => ({}))).error ?? 'Unable to authenticate.');
      return;
    }
    const initial = await response.json() as { entries: LogEntry[] };
    setEntries(initial.entries);
    const stream = new EventSource(`/api/ops/logs/stream?access_key=${encodeURIComponent(key)}&level=${encodeURIComponent(level)}&service=${encodeURIComponent(service)}&search=${encodeURIComponent(search)}`);
    stream.onopen = () => setConnected(true);
    stream.onmessage = (event) => {
      if (!paused) setEntries((current) => [...current, JSON.parse(event.data) as LogEntry].slice(-2_000));
    };
    stream.onerror = () => setConnected(false);
    streamRef.current = stream;
  };

  useEffect(() => () => streamRef.current?.close(), []);

  return (
    <main className="min-h-screen bg-[#f7f8fa] dark:bg-[#0b0d12] px-4 py-8 text-neutral-900 dark:text-neutral-100">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3"><LogoMark className="h-10 w-10" /><div><h1 className="text-2xl font-bold">Live logs</h1><p className="text-sm text-neutral-500">Raw JSON operations stream</p></div></div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${connected ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-neutral-200 text-neutral-600 dark:bg-white/10 dark:text-neutral-400'}`}>{connected ? '● LIVE' : '○ DISCONNECTED'}</span>
        </header>

        <section className="mb-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#151820]">
          <div className="grid gap-3 md:grid-cols-[minmax(220px,1fr)_150px_180px_minmax(220px,1fr)_auto]">
            <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Logs access key" aria-label="Logs access key" className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-white/15" />
            <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level filter" className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-white/15"><option value="">All levels</option><option value="debug">Debug</option><option value="info">Info</option><option value="warn">Warn</option><option value="error">Error</option></select>
            <input value={service} onChange={(e) => setService(e.target.value)} placeholder="Service" aria-label="Service filter" className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-white/15" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search JSON fields…" aria-label="Search logs" className="rounded-lg border border-neutral-300 bg-transparent px-3 py-2 text-sm dark:border-white/15" />
            <button type="button" onClick={connect} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Connect</button>
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        </section>

        <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#151820]">
          <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-white/10"><span className="text-sm font-semibold">{filtered.length} visible events</span><div className="flex gap-2"><button type="button" onClick={() => setPaused((value) => !value)} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium">{paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}{paused ? 'Resume' : 'Pause'}</button><button type="button" onClick={() => setEntries([])} className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium"><Trash2 className="h-3.5 w-3.5" />Clear</button></div></div>
          <div className="max-h-[70vh] overflow-auto bg-[#0d1117] p-4 font-mono text-xs text-neutral-200">
            {filtered.length === 0 ? <p className="text-neutral-500">No events match the current filters.</p> : filtered.map((entry, index) => <div key={`${entry.time}-${index}`} className="border-b border-white/5 py-2 last:border-0"><span className="mr-3 text-neutral-500">{new Date(entry.time).toLocaleTimeString()}</span><span className={`mr-3 font-bold uppercase ${levelStyles[entry.level]}`}>{entry.level}</span><span className="mr-3 text-purple-300">{entry.service}</span><span className="text-neutral-100">{JSON.stringify(entry)}</span></div>)}
          </div>
        </section>
      </div>
    </main>
  );
}
