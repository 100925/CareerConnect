import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api, me }) {
  const { rows, error } = usePortalRows(api, '/applications');
  const [cleared, setCleared] = useState(new Set());
  const [pending, setPending] = useState(null);
  const [message, notify] = useState('');
  async function clear(item) {
    if (
      !window.confirm(
        'Clear the interview time for ' +
          item.name +
          ' at ' +
          item.company +
          '?',
      )
    )
      return;
    setPending(item.id);
    notify('');
    try {
      await api('/applications/' + item.id + '/interview', 'DELETE');
      setCleared((previous) => new Set([...previous, item.id]));
      notify('Interview time cleared.');
    } catch (e) {
      notify(e.message);
    } finally {
      setPending(null);
    }
  }
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Loading interviews…</p>;
  const interviews = rows.filter((a) => a.status === 'Interview');
  if (!interviews.length)
    return <p>No applications are currently at the interview stage.</p>;
  return (
    <>
      <p role="status">{message}</p>
      {[true, false].map((scheduled) => {
        const items = interviews.filter(
          (a) =>
            Boolean(a.interview?.trim() && !cleared.has(a.id)) === scheduled,
        );
        if (!items.length) return null;
        return (
          <section key={String(scheduled)}>
            <h3>
              {scheduled ? 'Time provided' : 'Awaiting scheduling'} (
              {items.length})
            </h3>
            <ul>
              {items.map((a) => (
                <li key={a.id}>
                  <strong>
                    {a.title} · {a.company}
                  </strong>
                  {me.role === 'recruiter' && <p>Candidate: {a.name}</p>}
                  {scheduled && <p>{a.interview}</p>}
                  {scheduled && me.role === 'recruiter' && (
                    <button
                      disabled={pending !== null}
                      onClick={() => clear(a)}
                    >
                      Clear interview time
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
export default {
  title: 'Interview agenda',
  roles: ['candidate', 'recruiter'],
  description:
    'Review interview-stage applications and see which still need a time.',
  Screen,
};
