import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api }) {
  const { rows, error } = usePortalRows(api, '/jobs');
  const [selected, choose] = useState('');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Loading jobs…</p>;
  if (!rows.length) return <p>No job descriptions are available.</p>;
  const job = rows.find((j) => String(j.id) === selected);
  function download() {
    const body = [
      job.title,
      job.company,
      job.location,
      '',
      job.description,
      '',
      'Required skills',
      job.skills,
    ].join('\n');
    const url = URL.createObjectURL(
      new Blob([body], { type: 'text/plain;charset=utf-8' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'careerconnect-job-' + job.id + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <label>
        Choose a posting
        <select value={selected} onChange={(e) => choose(e.target.value)}>
          <option value="">Select a job</option>
          {rows.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} · {j.company}
            </option>
          ))}
        </select>
      </label>
      {job && (
        <article>
          <h3>{job.title}</h3>
          <p>
            {job.company} · {job.location}
          </p>
          <p>{job.description}</p>
          <p>Required skills: {job.skills}</p>
          <button onClick={download}>Download job brief (.txt)</button>
        </article>
      )}
    </>
  );
}
export default {
  title: 'Offline job brief',
  description:
    'Download a posting to refer to while preparing your application.',
  Screen,
};
