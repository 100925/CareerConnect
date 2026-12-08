import React from 'react';
export default function PostJob({ api, run, onPosted }) {
  return <form onSubmit={e => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => { await api('/jobs', 'POST', fields); onPosted(); });
  }}>
    {['Title', 'Company', 'Location', 'Skills'].map(label =>
      <label key={label}>{label}<input name={label.toLowerCase()} required /></label>)}
    <label>Description<textarea name="description" required /></label>
    <button>Publish job</button>
  </form>;
}
