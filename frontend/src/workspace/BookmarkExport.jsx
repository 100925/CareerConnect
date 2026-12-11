import React from 'react';
import usePortalRows from '../usePortalRows';

function Screen({ api }) {
  const { rows, error } = usePortalRows(api, '/bookmarks');
  if (error) return <p role="alert">{error}</p>;
  if (!rows) return <p role="status">Loading saved jobs…</p>;
  if (!rows.length) return <p>Bookmark a job before exporting your list.</p>;
  function download() {
    const jobs = rows.map(
      ({ id, title, company, location, description, skills }) => ({
        id,
        title,
        company,
        location,
        description,
        skills,
      }),
    );
    const blob = new Blob([JSON.stringify(jobs, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'saved-jobs.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <p>
        {rows.length} saved {rows.length === 1 ? 'job' : 'jobs'} available.
      </p>
      <button onClick={download}>Download saved jobs (.json)</button>
    </>
  );
}

export default {
  title: 'Export saved jobs',
  roles: ['candidate', 'recruiter'],
  description:
    'Download the details of your bookmarked jobs for offline review.',
  Screen,
};
