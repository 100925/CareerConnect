import React from 'react';
export default function PostJob({ api, run, onPosted, me }) {
  const key = 'careerconnect.post-draft.' + me.id;
  const [draft] = React.useState(() => {
    try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; }
  });
  function remember(form) {
    try { sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(new FormData(form)))); }
    catch { /* The form remains usable if storage is unavailable. */ }
  }
  return <form onChange={e => remember(e.currentTarget)} onSubmit={e => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => { await api('/jobs', 'POST', fields); sessionStorage.removeItem(key); onPosted(); });
  }}>
    {['Title', 'Company', 'Location', 'Skills'].map(label =>
      <label key={label}>{label}<input name={label.toLowerCase()} defaultValue={draft[label.toLowerCase()] || ''} required /></label>)}
    <label>Description<textarea name="description" defaultValue={draft.description || ''} required /></label>
    <button>Publish job</button>
  </form>;
}
