import React, { useState } from 'react';
import usePortalRows from '../usePortalRows';

function Results({ api, query }) {
  const { rows, error } = usePortalRows(
    api,
    '/skills/catalog?limit=50&q=' + encodeURIComponent(query),
  );
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p>Loading skills…</p>;
  if (!rows.length) return <p>No matching skills in published postings.</p>;
  return (
    <table>
      <caption>Skills by number of job postings</caption>
      <thead>
        <tr>
          <th scope="col">Skill</th>
          <th scope="col">Postings</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.skill}>
            <th scope="row">{row.skill}</th>
            <td>{row.jobs}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function Screen({ api }) {
  const [query, setQuery] = useState('');
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(new FormData(e.currentTarget).get('query').trim());
        }}
      >
        <label>
          Find a skill
          <input name="query" type="search" />
        </label>
        <button>Search skills</button>
      </form>
      <Results key={query} api={api} query={query} />
    </>
  );
}
export default {
  title: 'Employer skill demand',
  description:
    'Search skills from current postings and see how many jobs mention each one.',
  Screen,
};
