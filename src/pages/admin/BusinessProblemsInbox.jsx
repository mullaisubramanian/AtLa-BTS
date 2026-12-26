import { useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useModals } from '../../context/ModalContext';

const PROBLEM_STATUSES = [
  { value: 'new', label: 'New', color: '#4655d4' },
  { value: 'contacted', label: 'Contacted', color: '#0284c7' },
  { value: 'scoping', label: 'Scoping', color: '#d97706' },
  { value: 'won', label: 'Won', color: '#0fb5ad' },
  { value: 'lost', label: 'Lost', color: '#64748b' },
];

const STATUS_MAP = Object.fromEntries(PROBLEM_STATUSES.map((s) => [s.value, s]));

function escapeCsv(val) {
  const s = val == null ? '' : String(val);
  return `"${s.replace(/"/g, '""')}"`;
}

export default function BusinessProblemsInbox({ problems, loadError, onUpdated }) {
  const { showToast } = useModals();
  const [statusTab, setStatusTab] = useState('all');
  const [areaFilter, setAreaFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [savingNotesId, setSavingNotesId] = useState(null);
  const [draftNotes, setDraftNotes] = useState({});

  const statusCounts = useMemo(() => {
    const counts = { all: problems.length };
    PROBLEM_STATUSES.forEach((s) => {
      counts[s.value] = 0;
    });
    problems.forEach((p) => {
      counts[p.status] = (counts[p.status] || 0) + 1;
    });
    return counts;
  }, [problems]);

  const areaOptions = useMemo(
    () => [...new Set(problems.map((p) => p.area).filter(Boolean))].sort(),
    [problems]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (statusTab !== 'all' && p.status !== statusTab) return false;
      if (areaFilter !== 'all' && p.area !== areaFilter) return false;
      if (q) {
        const hay = `${p.company || ''} ${p.contact_name || ''} ${p.phone || ''} ${p.area || ''} ${p.description || ''} ${p.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [problems, statusTab, areaFilter, query]);

  const handleStatusChange = async (id, nextStatus) => {
    if (!supabase) return;
    setUpdatingId(id);
    const { error } = await supabase
      .from('business_problems')
      .update({ status: nextStatus })
      .eq('id', id);
    setUpdatingId(null);
    if (error) {
      showToast(error.message || 'Could not update status');
      return;
    }
    showToast(`Marked ${nextStatus}`);
    onUpdated?.();
  };

  const handleSaveNotes = async (row) => {
    if (!supabase) return;
    const nextNotes = Object.prototype.hasOwnProperty.call(draftNotes, row.id)
      ? draftNotes[row.id]
      : row.notes || '';
    setSavingNotesId(row.id);
    const { error } = await supabase
      .from('business_problems')
      .update({ notes: nextNotes.trim() || null })
      .eq('id', row.id);
    setSavingNotesId(null);
    if (error) {
      showToast(error.message || 'Could not save notes');
      return;
    }
    showToast('Notes saved');
    onUpdated?.();
  };

  const exportCsv = () => {
    const headers = [
      'Date',
      'Company',
      'Contact Name',
      'Phone',
      'Area',
      'Description',
      'Status',
      'Notes',
    ];
    const rows = filtered.map((p) => [
      p.created_at ? new Date(p.created_at).toISOString() : '',
      p.company || '',
      p.contact_name || '',
      p.phone || '',
      p.area || '',
      p.description || '',
      p.status || '',
      p.notes || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlabts-business-problems-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {loadError && (
        <div className="adm-card glass" style={{ color: '#b91c1c', fontSize: '0.86rem' }}>
          Could not load <b>business_problems</b>: {loadError}. Make sure you have run{' '}
          <code>supabase/business-studio.sql</code> in the Supabase SQL editor.
        </div>
      )}

      <div className="adm-tabs">
        <button
          type="button"
          className={`adm-tab ${statusTab === 'all' ? 'on' : ''}`}
          onClick={() => setStatusTab('all')}
        >
          All <span>({statusCounts.all})</span>
        </button>
        {PROBLEM_STATUSES.map((s) => (
          <button
            key={s.value}
            type="button"
            className={`adm-tab ${statusTab === s.value ? 'on' : ''}`}
            onClick={() => setStatusTab(s.value)}
          >
            {s.label} <span>({statusCounts[s.value] || 0})</span>
          </button>
        ))}
      </div>

      <div className="adm-filters glass" style={{ gridTemplateColumns: '1.6fr 1fr auto' }}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search company, name, phone, problem…"
          aria-label="Search business problems"
        />
        <select
          value={areaFilter}
          onChange={(e) => setAreaFilter(e.target.value)}
          aria-label="Filter by area"
        >
          <option value="all">All areas</option>
          {areaOptions.map((area) => (
            <option key={area} value={area}>
              {area}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-neu"
          onClick={exportCsv}
          style={{ padding: '10px 16px', fontSize: '0.8rem' }}
        >
          Export CSV
        </button>
      </div>

      <div className="adm-table-wrap glass">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Company / Contact</th>
              <th>Area</th>
              <th>Problem</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px' }}>
                  No business problems match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const st = STATUS_MAP[p.status] || { label: p.status, color: '#64748b' };
                const noteValue = Object.prototype.hasOwnProperty.call(draftNotes, p.id)
                  ? draftNotes[p.id]
                  : p.notes || '';
                const notesChanged = noteValue !== (p.notes || '');
                return (
                  <tr key={p.id} style={{ cursor: 'default' }}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {p.created_at ? new Date(p.created_at).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td>
                      <b>{p.company}</b>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.contact_name}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{p.phone}</div>
                    </td>
                    <td>
                      <span className="adm-pill" style={{ background: '#4655d4' }}>
                        {p.area}
                      </span>
                    </td>
                    <td style={{ maxWidth: '280px', whiteSpace: 'normal', fontSize: '0.82rem' }}>
                      {p.description || '—'}
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${p.company}`}
                        value={p.status}
                        disabled={updatingId === p.id}
                        onChange={(e) => handleStatusChange(p.id, e.target.value)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '10px',
                          border: `1.5px solid ${st.color}`,
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          color: 'var(--deep)',
                          background: '#fff',
                        }}
                      >
                        {PROBLEM_STATUSES.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ minWidth: '220px' }}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                        <textarea
                          aria-label={`Notes for ${p.company}`}
                          rows={2}
                          value={noteValue}
                          onChange={(e) =>
                            setDraftNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          placeholder="Add internal notes…"
                          style={{
                            flex: 1,
                            padding: '6px 8px',
                            borderRadius: '8px',
                            border: '1px solid rgba(8, 81, 77, 0.2)',
                            font: 'inherit',
                            fontSize: '0.78rem',
                            background: '#fff',
                            resize: 'vertical',
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-neu"
                          disabled={savingNotesId === p.id || !notesChanged}
                          onClick={() => handleSaveNotes(p)}
                          style={{
                            padding: '6px 10px',
                            fontSize: '0.74rem',
                            opacity: notesChanged ? 1 : 0.55,
                          }}
                        >
                          {savingNotesId === p.id ? '…' : 'Save'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
