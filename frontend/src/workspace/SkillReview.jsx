import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Review({ api, id }) {
  const { rows: result, error } = usePortalRows(
    api,
    '/me/jobs/' + id + '/skill-review',
  );
  if (error) return <p role="alert">{error}</p>;
  if (!result) return <p>Comparing skills…</p>;
  return (
    <>
      {[
        ['matched', 'Listed skills you have'],
        ['to_review', 'Requirements to review'],
        ['other_profile_skills', 'Your other skills'],
      ].map(([key, label]) => (
        <section key={key}>
          <h3>{label}</h3>
          {result[key].length ? (
            <ul>
              {result[key].map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          ) : (
            <p>None listed.</p>
          )}
        </section>
      ))}
    </>
  );
}
function Screen({ api }) {
  const { rows, error } = usePortalRows(api, '/jobs');
  const [id, choose] = useState('');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Loading openings…</p>;
  if (!rows.length) return <p>No jobs are available for comparison.</p>;
  return (
    <>
      <label>
        Compare your profile with
        <select value={id} onChange={(e) => choose(e.target.value)}>
          <option value="">Select a job</option>
          {rows.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} · {j.company}
            </option>
          ))}
        </select>
      </label>
      {id && <Review key={id} api={api} id={id} />}
    </>
  );
}
export default {
  title: 'Job skill review',
  description:
    'See which listed skills match your profile for one job and which requirements to review.',
  roles: ['candidate'],
  Screen,
};
