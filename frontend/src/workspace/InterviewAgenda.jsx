import React from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api, me }) {
  const { rows, error } = usePortalRows(api, '/applications');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Loading interviews…</p>;
  const interviews = rows.filter(a => a.status === 'Interview');
  if (!interviews.length) return <p>No applications are currently at the interview stage.</p>;
  return <>{[true, false].map(scheduled => {
    const items = interviews.filter(a => Boolean(a.interview?.trim()) === scheduled);
    if (!items.length) return null;
    return <section key={String(scheduled)}><h3>{scheduled ? 'Time provided' : 'Awaiting scheduling'} ({items.length})</h3>
      <ul>{items.map(a => <li key={a.id}><strong>{a.title} · {a.company}</strong>
        {me.role === 'recruiter' && <p>Candidate: {a.name}</p>}
        {scheduled && <p>{a.interview}</p>}</li>)}</ul></section>;
  })}</>;
}
export default { title: 'Interview agenda', roles: ['candidate','recruiter'],
  description: 'Review interview-stage applications and see which still need a time.', Screen };
