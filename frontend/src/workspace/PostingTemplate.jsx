import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api, me }) {
  const { rows, error } = usePortalRows(api, '/jobs');
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, notify] = useState('');
  async function load(id) {
    setDraft(null);
    notify('');
    if (!id) return;
    setBusy(true);
    try {
      setDraft(await api('/me/jobs/' + id + '/template'));
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function publish(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      const result = await api('/jobs', 'POST', fields);
      notify('New job published (#' + result.id + ').');
      setDraft(null);
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Loading postings…</p>;
  const owned = rows.filter((job) => job.owner === me.id);
  if (!owned.length)
    return <p>Publish your first job before using a template.</p>;
  return (
    <>
      <label>
        Use an existing posting
        <select value="" disabled={busy} onChange={(e) => load(e.target.value)}>
          <option value="">Choose a template</option>
          {owned.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} · {j.location}
            </option>
          ))}
        </select>
      </label>
      {draft && (
        <form onSubmit={publish}>
          {Object.entries(draft).map(([key, v]) => (
            <label key={key}>
              {key}
              <textarea aria-label={key} name={key} defaultValue={v} required />
            </label>
          ))}
          <button disabled={busy}>Publish as a new job</button>
        </form>
      )}
      <p role="status">{message}</p>
    </>
  );
}
export default {
  title: 'Reuse a job posting',
  description:
    'Create a new opening by adapting one of your previous postings.',
  roles: ['recruiter'],
  Screen,
};
