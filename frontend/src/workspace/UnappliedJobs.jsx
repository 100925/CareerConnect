import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Batch({ api, before, next, back }) {
  const { rows, error } = usePortalRows(
    api,
    '/me/discover/jobs?limit=10' + (before ? '&before=' + before : ''),
  );
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Finding openings…</p>;
  return (
    <>
      {rows.length ? (
        <div className="grid">
          {rows.map((j) => (
            <article key={j.id}>
              <h3>{j.title}</h3>
              <p>
                {j.company} · {j.location}
              </p>
              <p>{j.description}</p>
            </article>
          ))}
        </div>
      ) : (
        <p>No more unapplied jobs in this list.</p>
      )}
      {before && <button onClick={back}>Previous results</button>}
      {rows.length === 10 && (
        <button onClick={() => next(rows[rows.length - 1].id)}>
          More openings
        </button>
      )}
    </>
  );
}
function Screen({ api }) {
  const [cursors, setCursors] = useState([null]);
  const before = cursors[cursors.length - 1];
  return (
    <Batch
      key={before || 'first'}
      before={before}
      api={api}
      next={(id) => setCursors([...cursors, id])}
      back={() => setCursors(cursors.slice(0, -1))}
    />
  );
}
export default {
  title: 'Unapplied openings',
  description:
    'Browse open jobs excluding the ones you have already applied to.',
  roles: ['candidate'],
  Screen,
};
