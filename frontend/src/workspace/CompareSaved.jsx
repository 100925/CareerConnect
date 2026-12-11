import React, { useEffect, useState } from 'react';

import '../comparison-print.css';

function Screen({ api }) {
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState([]);
  useEffect(() => {
    let current = true;
    api('/bookmarks')
      .then((rows) => current && setJobs(rows))
      .catch((e) => current && setError(e.message));
    return () => {
      current = false;
    };
  }, [api]);
  if (error) return <p role="alert">{error}</p>;
  if (!jobs) return <p role="status">Loading saved jobs…</p>;
  if (!jobs.length)
    return <p>Bookmark jobs from the Jobs page to compare them here.</p>;
  const choices = jobs.filter((j) => selected.includes(j.id));
  return (
    <>
      <fieldset>
        <legend>Choose up to three saved jobs</legend>
        {jobs.map((j) => (
          <label key={j.id} style={{ display: 'block' }}>
            <input
              style={{ width: 'auto' }}
              type="checkbox"
              checked={selected.includes(j.id)}
              disabled={!selected.includes(j.id) && selected.length >= 3}
              onChange={(e) =>
                setSelected(
                  e.target.checked
                    ? [...selected, j.id]
                    : selected.filter((id) => id !== j.id),
                )
              }
            />
            {j.title} at {j.company}
          </label>
        ))}
      </fieldset>
      {choices.length > 0 && (
        <div className="saved-job-comparison" style={{ overflowX: 'auto' }}>
          <button onClick={() => window.print()}>Print comparison</button>
          <table>
            <caption>Saved job comparison</caption>
            <thead>
              <tr>
                <th scope="col">Detail</th>
                {choices.map((j) => (
                  <th key={j.id} scope="col">
                    {j.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {['company', 'location', 'skills', 'description'].map((field) => (
                <tr key={field}>
                  <th scope="row">{field}</th>
                  {choices.map((j) => (
                    <td key={j.id}>{j[field] || 'Unspecified'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default {
  title: 'Compare saved jobs',
  roles: ['candidate', 'recruiter'],
  description:
    'Compare the company, location, requirements and description of up to three bookmarked roles.',
  Screen,
};
