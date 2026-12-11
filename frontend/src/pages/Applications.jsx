import React from 'react';

export default function Applications({ rows, me, api, run, refresh }) {
  if (!rows.length) return <p>No applications yet.</p>;
  return (
    <div className="grid">
      {rows.map((a) => (
        <article key={a.id}>
          <h2>{a.title}</h2>
          <p>
            {a.company} · {a.name}
          </p>
          <p>
            {a.status} {a.interview}
          </p>
          {me.role === 'candidate' && (
            <button
              onClick={() => {
                if (
                  window.confirm(
                    'Withdraw your application and delete its private tasks for ' +
                      a.title +
                      ' at ' +
                      a.company +
                      '?',
                  )
                ) {
                  run(async () => {
                    await api('/applications/' + a.id, 'DELETE');
                    refresh();
                  });
                }
              }}
            >
              Withdraw application
            </button>
          )}
          {me.role === 'recruiter' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fields = Object.fromEntries(
                  new FormData(e.currentTarget),
                );
                run(async () => {
                  await api('/applications/' + a.id, 'PATCH', fields);
                  refresh();
                });
              }}
            >
              <label>
                Status
                <select name="status" defaultValue={a.status}>
                  {[
                    'Submitted',
                    'Shortlisted',
                    'Interview',
                    'Rejected',
                    'Hired',
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Interview date/time
                <input name="interview" defaultValue={a.interview} />
              </label>
              <button>Update</button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
