import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api, me }) {
  const { rows, error } = usePortalRows(api, '/applications');
  const [query, setQuery] = useState('');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Loading applications…</p>;
  const term = query.trim().toLowerCase();
  const filtered = rows.filter((a) =>
    [a.title, a.company, ...(me.role === 'recruiter' ? [a.name] : [])].some(
      (text) => text?.toLowerCase().includes(term),
    ),
  );
  return (
    <>
      <label>
        Search applications
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="grid">
        {['Submitted', 'Shortlisted', 'Interview', 'Hired', 'Rejected'].map(
          (stage) => {
            const items = filtered.filter((a) => a.status === stage);
            return (
              <section key={stage}>
                <h3>
                  {stage} ({items.length})
                </h3>
                {items.length ? (
                  <ul>
                    {items.map((a) => (
                      <li key={a.id}>
                        {a.title} at {a.company}
                        {me.role === 'recruiter' && <p>{a.name}</p>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No matching applications.</p>
                )}
              </section>
            );
          },
        )}
      </div>
    </>
  );
}
export default {
  title: 'Application board',
  roles: ['candidate', 'recruiter'],
  description:
    'Find applications by name or role and review them by hiring stage.',
  Screen,
};
