import { useEffect, useMemo, useState } from 'react';
import type { Garment, GradedSpec } from '@textiledb/core';

type FlatView = 'front' | 'back';

interface StudioItem {
  garment: Garment;
  graded: GradedSpec;
  flats: { front: string; back: string };
}

interface Payload {
  garments: StudioItem[];
}

export function App() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<FlatView>('front');
  const [status, setStatus] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setError(null);
    const res = await fetch('/api/garments');
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(body.error ?? `Failed to load garments (${res.status})`);
    }
    const payload = (await res.json()) as Payload;
    setData(payload);
    setSelectedId((current) => current ?? payload.garments[0]?.garment.id ?? null);
  };

  useEffect(() => {
    load().catch((err: Error) => setError(err.message));
  }, []);

  const selected = useMemo(
    () => data?.garments.find((g) => g.garment.id === selectedId) ?? null,
    [data, selectedId],
  );

  const reload = async () => {
    setBusy(true);
    setStatus('Reloading…');
    try {
      const res = await fetch('/api/reload', { method: 'POST' });
      const payload = (await res.json()) as Payload & { error?: string };
      if (!res.ok) throw new Error(payload.error ?? 'Reload failed');
      setData(payload);
      setStatus('Reloaded from project entry');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const exportPdf = async (all = false) => {
    if (!selected && !all) return;
    setBusy(true);
    setStatus(all ? 'Rendering all tech packs…' : 'Rendering tech pack…');
    try {
      const res = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(all ? { all: true } : { id: selected!.garment.id }),
      });
      const body = (await res.json()) as {
        error?: string;
        results?: Array<{ out: string }>;
      };
      if (!res.ok) throw new Error(body.error ?? 'Render failed');
      const paths = body.results?.map((r) => r.out).join(', ') ?? '';
      setStatus(`Exported → ${paths}`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <div className="error-full">
        <div>
          <h1>Studio failed to load</h1>
          <p className="status error">{error}</p>
        </div>
      </div>
    );
  }

  if (!data || !selected) {
    return (
      <div className="loading">
        <p className="status">Loading garments…</p>
      </div>
    );
  }

  const { garment, graded, flats } = selected;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          textiledb <span>studio</span>
        </div>
        <div>
          <h2>Garments</h2>
          <div className="garment-list">
            {data.garments.map((item) => (
              <button
                key={item.garment.id}
                type="button"
                className={`garment-btn ${item.garment.id === selectedId ? 'active' : ''}`}
                onClick={() => setSelectedId(item.garment.id)}
              >
                <strong>{item.garment.name ?? item.garment.id}</strong>
                <small>
                  {item.garment.category} · {item.garment.silhouette}
                </small>
              </button>
            ))}
          </div>
        </div>
        <div className="sidebar-actions">
          <button type="button" className="btn" disabled={busy} onClick={reload}>
            Reload entry
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy}
            onClick={() => exportPdf(false)}
          >
            Export tech pack
          </button>
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={() => exportPdf(true)}
          >
            Export all
          </button>
          <div className={`status ${status.includes('Exported') ? 'ok' : ''} ${status.toLowerCase().includes('fail') ? 'error' : ''}`}>
            {status || 'Ready'}
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <div>
            <h1>{garment.name ?? garment.id}</h1>
            <p>
              {garment.description ??
                `${garment.fabric.fiber} · ${garment.fabric.weightGsm} gsm · ${garment.sizeRange.join(' / ')}`}
            </p>
          </div>
          <div className="view-toggle">
            <button
              type="button"
              className={view === 'front' ? 'active' : ''}
              onClick={() => setView('front')}
            >
              Front
            </button>
            <button
              type="button"
              className={view === 'back' ? 'active' : ''}
              onClick={() => setView('back')}
            >
              Back
            </button>
          </div>
        </div>

        <div className="grid">
          <section className="panel">
            <h3>Technical flat</h3>
            <div
              className="flat-stage"
              dangerouslySetInnerHTML={{ __html: flats[view] }}
            />
          </section>

          <section className="panel">
            <h3>Details</h3>
            <div className="meta">
              <div className="meta-row">
                <span>ID</span>
                <div>{garment.id}</div>
              </div>
              <div className="meta-row">
                <span>Fabric</span>
                <div>
                  {garment.fabric.fiber}
                  {garment.fabric.weave ? ` · ${garment.fabric.weave}` : ''} ·{' '}
                  {garment.fabric.weightGsm} gsm
                </div>
              </div>
              <div className="meta-row">
                <span>Grade</span>
                <div>
                  {garment.gradeRule} · base {graded.baseSize}
                </div>
              </div>
              <div className="meta-row">
                <span>Colorways</span>
                <div>{garment.colorways.map((c) => c.name).join(', ')}</div>
              </div>
            </div>

            <h3>Graded specs (cm)</h3>
            <table>
              <thead>
                <tr>
                  <th>Point</th>
                  <th>Tol</th>
                  {graded.sizeRange.map((s) => (
                    <th key={s}>{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {graded.rows.map((row) => (
                  <tr key={row.measurement}>
                    <td>{row.measurement}</td>
                    <td>±{row.tolerance}</td>
                    {graded.sizeRange.map((s) => (
                      <td key={s}>{row.sizes[s]?.toFixed(1) ?? '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <section className="panel">
          <h3>Bill of materials</h3>
          <ul className="bom-list">
            {garment.bom.map((item, i) => (
              <li key={`${item.part}-${i}`}>
                <strong>
                  {item.part} — {item.material}
                </strong>
                <span>
                  {[item.consumption, item.supplier, item.notes]
                    .filter(Boolean)
                    .join(' · ') || '—'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
