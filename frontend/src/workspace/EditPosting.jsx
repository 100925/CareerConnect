import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api, me }) {
  const { rows, error } = usePortalRows(api, '/jobs');
  const [selected, choose] = useState('');
  const [edited, update] = useState({});
  const [message, notify] = useState('');
  const [busy, setBusy] = useState(false);
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Loading your jobs…</p>;
  const owned = rows.filter((job) => job.owner === me.id);
  if (!owned.length) return <p>Post a job to start editing your listings.</p>;
  const job = edited[selected] || owned.find((j) => String(j.id) === selected);
  async function save(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      await api('/me/jobs/' + selected, 'PUT', fields);
      update((previous) => ({
        ...previous,
        [selected]: { ...job, ...fields },
      }));
      notify('Posting updated.');
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <label>
        Your posting
        <select
          disabled={busy}
          value={selected}
          onChange={(e) => {
            choose(e.target.value);
            notify('');
          }}
        >
          <option value="">Choose a job</option>
          {owned.map((j) => (
            <option key={j.id} value={j.id}>
              {(edited[j.id] || j).title}
            </option>
          ))}
        </select>
      </label>
      {job && (
        <form key={job.id} onSubmit={save}>
          {['title', 'company', 'location', 'skills', 'description'].map(
            (name) => (
              <label key={name}>
                {name}
                {name === 'description' ? (
                  <textarea name={name} defaultValue={job[name]} required />
                ) : (
                  <input name={name} defaultValue={job[name]} required />
                )}
              </label>
            ),
          )}
          <button disabled={busy}>Save posting</button>
        </form>
      )}
      <p role="status">{message}</p>
    </>
  );
}
export default {
  title: 'Edit job postings',
  description: 'Update the details of a job you published.',
  roles: ['recruiter'],
  Screen,
};
