import { useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useModals } from '../../context/ModalContext';

const INTEREST_STATUSES = [
  { value: 'new', label: 'New', color: '#12a89a' },
  { value: 'contacted', label: 'Contacted', color: '#0284c7' },
  { value: 'enrolled', label: 'Enrolled', color: '#16a34a' },
  { value: 'closed', label: 'Closed', color: '#64748b' },
];

const STATUS_MAP = Object.fromEntries(INTEREST_STATUSES.map((s) => [s.value, s]));

const TRACK_LABELS = {
  executive: 'Executive',
  fresher: 'Fresher',
  not_sure: 'Not sure',
};

const INTEREST_LABELS = {
  simulation: 'Free simulation',
  entrance_test: 'Entrance test',
};

function escapeCsv(val) {
  const s = val == null ? '' : String(val);
  return `"${s.replace(/"/g, '""')}"`;
}

export default function CareerInterestInbox({ items, loadError, onUpdated }) {
  const { showToast } = useModals();
  const [statusTab, setStatusTab] = useState('all');
  const [trackFilter, setTrackFilter] = useState('all');
  const [interestFilter, setInterestFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const statusCounts = useMemo(() => {
    const counts = { all: items.length };
    INTEREST_STATUSES.forEach((s) => {
      counts[s.value] = 0;
    });
    items.forEach((i) => {
      counts[i.status] = (counts[i.status] || 0) + 1;
    });
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusTab !== 'all' && item.status !== statusTab) return false;
      if (trackFilter !== 'all' && item.track !== trackFilter) return false;
      if (interestFilter !== 'all' && item.interest !== interestFilter) return false;
      if (q) {
        const hay = `${item.full_name || ''} ${item.phone || ''} ${item.email || ''} ${item.track || ''} ${item.interest || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusTab, trackFilter, interestFilter, query]);

  const handleStatusChange = async (id, nextStatus) => {
    if (!supabase) return;
    setUpdatingId(id);
    const { error } = await supabase
      .from('career_interest')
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

  const exportCsv = () => {
    const headers = ['Date', 'Name', 'Phone', 'Email', 'Track', 'Interest', 'Status'];
    const rows = filtered.map((item) => [
      item.created_at ? new Date(item.created_at).toISOString() : '',
      item.full_name || '',
      item.phone || '',
      item.email || '',
      TRACK_LABELS[item.track] || item.track || '',
      INTEREST_LABELS[item.interest] || item.interest || '',
      item.status || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlabts-career-interest-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {loadError && (
        <div className="adm-card glass" style={{ color: '#b91c1c', fontSize: '0.86rem' }}>
          Could not load <b>career_interest</b>: {loadError}. Make sure you have run{' '}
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
        {INTEREST_STATUSES.map((s) => (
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

      <div className="adm-filters glass" style={{ gridTemplateColumns: '1.6fr 1fr 1fr auto' }}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone, email…"
          aria-label="Search career interest"
        />
        <select
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value)}
          aria-label="Filter by track"
        >
          <option value="all">All tracks</option>
          <option value="executive">Executive</option>
          <option value="fresher">Fresher</option>
          <option value="not_sure">Not sure</option>
        </select>
        <select
          value={interestFilter}
          onChange={(e) => setInterestFilter(e.target.value)}
          aria-label="Filter by interest"
        >
          <option value="all">All interests</option>
          <option value="simulation">Free simulation</option>
          <option value="entrance_test">Entrance test</option>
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
              <th>Name</th>
              <th>Phone / Email</th>
              <th>Track</th>
              <th>Interest</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: '28px' }}>
                  No career interest entries match the current filters.
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const st = STATUS_MAP[item.status] || { label: item.status, color: '#64748b' };
                return (
                  <tr key={item.id} style={{ cursor: 'default' }}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {item.created_at ? new Date(item.created_at).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td>
                      <b>{item.full_name}</b>
                    </td>
                    <td>
                      <div>{item.phone}</div>
                      {item.email && (
                        <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{item.email}</div>
                      )}
                    </td>
                    <td>{TRACK_LABELS[item.track] || item.track}</td>
                    <td>
                      <span
                        className="adm-pill"
                        style={{
                          background: item.interest === 'simulation' ? '#12a89a' : '#0d1f22',
                        }}
                      >
                        {INTEREST_LABELS[item.interest] || item.interest}
                      </span>
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${item.full_name}`}
                        value={item.status}
                        disabled={updatingId === item.id}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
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
                        {INTEREST_STATUSES.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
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
