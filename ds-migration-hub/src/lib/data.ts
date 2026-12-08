import { useEffect, useState } from 'react';
import type { RunIndexEntry, Snapshot } from '../types';

type State<T> = { status: 'loading' } | { status: 'error'; error: string } | { status: 'ready'; data: T };

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json() as Promise<T>;
}

/** Loads the run index and the selected run (latest by default), plus the previous run for comparisons. */
export function useAudit(runId: string | null) {
  const [state, setState] = useState<State<{ runs: RunIndexEntry[]; current: Snapshot; previous: Snapshot | null }>>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { runs } = await getJson<{ runs: RunIndexEntry[] }>('data/index.json');
        if (!runs.length) throw new Error('No audit runs yet. Run `npm run audit` first.');
        const idx = Math.max(0, runId ? runs.findIndex((r) => r.id === runId) : 0);
        const current = await getJson<Snapshot>(`data/runs/${runs[idx].id}.json`);
        const previous = runs[idx + 1] ? await getJson<Snapshot>(`data/runs/${runs[idx + 1].id}.json`) : null;
        if (!cancelled) setState({ status: 'ready', data: { runs, current, previous } });
      } catch (e) {
        if (!cancelled) setState({ status: 'error', error: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [runId]);

  return state;
}
