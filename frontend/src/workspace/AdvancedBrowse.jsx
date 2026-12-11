import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Results({ api, criteria, page, changePage }) {
  const params = new URLSearchParams({
    ...criteria,
    limit: '10',
    offset: String(page * 10),
  });
  const { rows: data, error } = usePortalRows(api, '/browse/jobs?' + params);
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Searching jobs…</p>;
  return (
    <>
      <p role="status">{data.total} matching jobs</p>
      <div className="grid">
        {data.items.map((j) => (
          <article key={j.id}>
            <h3>{j.title}</h3>
            <p>
              {j.company} · {j.location}
            </p>
            <p>{j.description}</p>
            <p>{j.skills}</p>
          </article>
        ))}
      </div>
      <button disabled={!page} onClick={() => changePage(page - 1)}>
        Previous page
      </button>
      <button
        disabled={(page + 1) * 10 >= data.total}
        onClick={() => changePage(page + 1)}
      >
        Next page
      </button>
    </>
  );
}
function Screen({ api }) {
  const [criteria, setCriteria] = useState({});
  const [page, setPage] = useState(0);
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setCriteria(Object.fromEntries(new FormData(e.currentTarget)));
          setPage(0);
        }}
      >
        {['company', 'location', 'skill'].map((key) => (
          <label key={key}>
            Exact {key}
            <input name={key} />
          </label>
        ))}
        <label>
          Order
          <select name="sort">
            <option value="newest">Newest first</option>
            <option value="title">Job title</option>
          </select>
        </label>
        <button>Find jobs</button>
      </form>
      <Results
        key={JSON.stringify([criteria, page])}
        api={api}
        criteria={criteria}
        page={page}
        changePage={setPage}
      />
    </>
  );
}
export default {
  title: 'Advanced job search',
  description:
    'Combine exact company, location and skill filters with sorting and pagination.',
  Screen,
};
