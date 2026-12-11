import React from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api }) {
  const { rows, error } = usePortalRows(api, '/recommendations');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Loading recommendations…</p>;
  if (!rows.length) return <p>No openings are available yet.</p>;
  const gaps = new Map();
  for (const job of rows) {
    for (const skill of job.missing) {
      if (!gaps.has(skill)) gaps.set(skill, []);
      gaps.get(skill).push(job);
    }
  }
  if (!gaps.size)
    return (
      <p>Your profile covers the skills listed for all current openings.</p>
    );
  return (
    <ol>
      {[...gaps]
        .sort(([a, x], [b, y]) => y.length - x.length || a.localeCompare(b))
        .map(([skill, jobs]) => (
          <li key={skill}>
            <details>
              <summary>
                {skill} · {jobs.length}{' '}
                {jobs.length === 1 ? 'opening' : 'openings'}
              </summary>
              <ul>
                {jobs.map((j) => (
                  <li key={j.id}>
                    {j.title} at {j.company}
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
    </ol>
  );
}
export default {
  title: 'Skill priorities',
  roles: ['candidate'],
  description:
    'Find the missing skills that occur most often in current openings.',
  Screen,
};
