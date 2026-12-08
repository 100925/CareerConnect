import React, { useState } from 'react';

export default function Profile({ api, me, refresh, run, notify }) {
  const [advice, showAdvice] = useState('');
  return <form onSubmit={e => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => { await api('/me/skills', 'PUT', fields); await refresh(); notify('Skills saved'); });
  }}>
    <label>Skills (comma separated)<textarea name="skills" defaultValue={me.skills} /></label>
    <button>Save skills</button>
    <button type="button" onClick={() => run(async () =>
      showAdvice((await api('/coach', 'POST', { skills: me.skills })).advice))}>Career advice</button>
    {advice && <p>{advice}</p>}
  </form>;
}
