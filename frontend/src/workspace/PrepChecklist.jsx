import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api }) {
  const { rows, error } = usePortalRows(api, '/jobs');
  const [id, select] = useState('');
  const [reviewed, setReviewed] = useState({});
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Loading jobs…</p>;
  if (!rows.length) return <p>No open jobs are available.</p>;
  const job = rows.find((item) => String(item.id) === id);
  const skills = [
    ...new Set(
      (job?.skills || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const checked = reviewed[id] || [];
  function toggle(skill) {
    setReviewed((previous) => {
      const entries = previous[id] || [];
      return {
        ...previous,
        [id]: entries.includes(skill)
          ? entries.filter((s) => s !== skill)
          : [...entries, skill],
      };
    });
  }
  return (
    <>
      <label>
        Prepare for a job
        <select value={id} onChange={(e) => select(e.target.value)}>
          <option value="">Select a posting</option>
          {rows.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} · {j.company}
            </option>
          ))}
        </select>
      </label>
      {job &&
        (skills.length ? (
          <fieldset>
            <legend>Requirements reviewed</legend>
            {skills.map((s) => (
              <label key={s} style={{ display: 'block' }}>
                <input
                  type="checkbox"
                  style={{ width: 'auto' }}
                  checked={checked.includes(s)}
                  onChange={() => toggle(s)}
                />{' '}
                {s}
              </label>
            ))}
            <p role="status">
              {skills.filter((s) => checked.includes(s)).length} of{' '}
              {skills.length} reviewed
            </p>
          </fieldset>
        ) : (
          <p>This posting has no listed skills.</p>
        ))}
    </>
  );
}
export default {
  title: 'Application preparation checklist',
  roles: ['candidate'],
  description:
    'Review each skill a posting requests before applying. Progress lasts for this visit.',
  Screen,
};
