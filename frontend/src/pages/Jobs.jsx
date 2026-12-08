import React from 'react';

export default function Jobs({ rows, page, me, api, run, notify, refresh }) {
  if (!rows.length) return <p>{page === 'Bookmarks' ? 'Your saved jobs will appear here.' :
    page === 'Recommendations' ? 'No recommendations are available yet.' : 'No matching jobs.'}</p>;
  return <div className="grid">{rows.map(j => <article key={j.id}>
    <small>{j.company} · {j.location}</small><h2>{j.title}</h2><p>{j.description}</p><p>Skills: {j.skills}</p>
    {j.score !== undefined && <p>Match: {j.score}% · Missing: {j.missing.join(', ') || 'None'}</p>}
    {me?.role === 'candidate' && <button onClick={() => run(async () =>
      notify((await api('/jobs/' + j.id + '/apply', 'POST')).message))}>Apply</button>}
    {me && <button onClick={() => run(async () => {
      notify((await api('/jobs/' + j.id + '/bookmark', 'POST')).message);
      refresh();
    })}>Toggle bookmark</button>}
  </article>)}</div>;
}
