import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Matches({ api, id }) {
  const { rows, error } = usePortalRows(api, '/jobs/' + id + '/similar');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Finding related openings…</p>;
  if (!rows.length) return <p>No other postings share the listed skills.</p>;
  return (
    <ol>
      {rows.map((j) => (
        <li key={j.id}>
          <strong>
            {j.title} · {j.company}
          </strong>
          <p>Shared requirements: {j.shared_skills.join(', ')}</p>
          <p>{j.location}</p>
        </li>
      ))}
    </ol>
  );
}
function Screen({ api }) {
  const { rows, error } = usePortalRows(api, '/jobs');
  const [id, choose] = useState('');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Loading jobs…</p>;
  if (!rows.length) return <p>No current openings.</p>;
  return (
    <>
      <label>
        Starting job
        <select value={id} onChange={(e) => choose(e.target.value)}>
          <option value="">Choose a job</option>
          {rows.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} · {j.company}
            </option>
          ))}
        </select>
      </label>
      {id && <Matches key={id} api={api} id={id} />}
    </>
  );
}
export default {
  title: 'Similar openings',
  description:
    'Start with a job and find other postings with overlapping skill requirements.',
  Screen,
};
