import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api }) {
  const [query, setQuery] = useState('');
  const { rows, error } = usePortalRows(api, '/jobs');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Loading employers…</p>;
  const groups = new Map();
  for (const job of rows) {
    const name = job.company.trim() || 'Company unspecified';
    const key = name.toLocaleLowerCase();
    if (!key.includes(query.trim().toLocaleLowerCase())) continue;
    if (!groups.has(key)) groups.set(key, { name, jobs: [] });
    groups.get(key).jobs.push(job);
  }
  return (
    <>
      <label>
        Find a company
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {!groups.size && <p>No matching employers.</p>}
      {[...groups.values()]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(({ name, jobs }) => (
          <details key={name}>
            <summary>
              {name} ({jobs.length})
            </summary>
            <ul>
              {jobs.map((job) => (
                <li key={job.id}>
                  <strong>{job.title}</strong> · {job.location}
                  <p>{job.description}</p>
                </li>
              ))}
            </ul>
          </details>
        ))}
    </>
  );
}
export default {
  title: 'Employer directory',
  description:
    'Browse companies with openings and explore the roles each is hiring for.',
  Screen,
};
