import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Roster({ api, id }) {
  const { rows, error } = usePortalRows(api, '/me/jobs/' + id + '/applicants');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Loading applicants…</p>;
  if (!rows.length) return <p>No one has applied to this job yet.</p>;
  return (
    <div className="grid">
      {rows.map((a) => (
        <article key={a.application_id}>
          <h3>{a.name}</h3>
          <p>{a.status}</p>
          <p>Profile skills: {a.skills || 'No skills listed'}</p>
          {a.interview && <p>{a.interview}</p>}
        </article>
      ))}
    </div>
  );
}
function Screen({ api, me }) {
  const { rows, error } = usePortalRows(api, '/jobs');
  const [job, choose] = useState('');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Loading postings…</p>;
  const owned = rows.filter((job) => job.owner === me.id);
  if (!owned.length) return <p>You have no postings yet.</p>;
  return (
    <>
      <label>
        Job posting
        <select value={job} onChange={(e) => choose(e.target.value)}>
          <option value="">Choose a job</option>
          {owned.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} · {j.location}
            </option>
          ))}
        </select>
      </label>
      {job && <Roster key={job} api={api} id={job} />}
    </>
  );
}
export default {
  title: 'Applicant roster',
  description:
    'Review applicants and their self-reported skills for one of your jobs.',
  roles: ['recruiter'],
  Screen,
};
