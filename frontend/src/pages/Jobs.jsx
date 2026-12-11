import React from 'react';

export default function Jobs({ rows, page, me, api, run, notify, refresh }) {
  const [applied, setApplied] = React.useState(new Set());
  React.useEffect(() => {
    let current = true;
    setApplied(new Set());
    if (me?.role === 'candidate') {
      api('/applications')
        .then((items) => {
          if (current) setApplied(new Set(items.map((a) => a.job)));
        })
        .catch(() => {});
    }
    return () => {
      current = false;
    };
  }, [api, me?.id, me?.role]);
  if (!rows.length)
    return (
      <p>
        {page === 'Bookmarks'
          ? 'Your saved jobs will appear here.'
          : page === 'Recommendations'
            ? 'No recommendations are available yet.'
            : 'No matching jobs.'}
      </p>
    );
  return (
    <div className="grid">
      {rows.map((j) => (
        <article key={j.id}>
          <small>
            {j.company} · {j.location}
          </small>
          <h2>{j.title}</h2>
          <p>{j.description}</p>
          <p>Skills: {j.skills}</p>
          {j.score !== undefined && (
            <p>
              Match: {j.score}% · Missing: {j.missing.join(', ') || 'None'}
            </p>
          )}
          {me?.role === 'candidate' && (
            <button
              disabled={applied.has(j.id)}
              onClick={() =>
                run(async () => {
                  const result = await api('/jobs/' + j.id + '/apply', 'POST');
                  setApplied((current) => new Set([...current, j.id]));
                  notify(result.message);
                })
              }
            >
              {applied.has(j.id) ? 'Applied' : 'Apply'}
            </button>
          )}
          {me && (
            <button
              onClick={() =>
                run(async () => {
                  notify(
                    (await api('/jobs/' + j.id + '/bookmark', 'POST')).message,
                  );
                  refresh();
                })
              }
            >
              Toggle bookmark
            </button>
          )}
        </article>
      ))}
    </div>
  );
}
