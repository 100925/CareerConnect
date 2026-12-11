import React from 'react';
import usePortalRows from '../usePortalRows';

const stages = ['Submitted', 'Shortlisted', 'Interview', 'Hired', 'Rejected'];

function Screen({ api, me }) {
  const jobs = usePortalRows(api, '/jobs');
  const applications = usePortalRows(api, '/applications');
  if (jobs.error || applications.error)
    return <p role="alert">{jobs.error || applications.error}</p>;
  if (!jobs.rows || !applications.rows)
    return <p role="status">Loading your hiring report…</p>;
  const owned = jobs.rows.filter((j) => j.owner === me.id);
  if (!owned.length) return <p>Publish a job to start your hiring report.</p>;
  const counts = new Map();
  for (const application of applications.rows) {
    if (!counts.has(application.job)) counts.set(application.job, new Map());
    const byStage = counts.get(application.job);
    byStage.set(application.status, (byStage.get(application.status) || 0) + 1);
  }
  return (
    <div style={{ overflowX: 'auto' }}>
      <table>
        <caption>Applications by posting and stage</caption>
        <thead>
          <tr>
            <th scope="col">Posting</th>
            {stages.map((stage) => (
              <th scope="col" key={stage}>
                {stage}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {owned.map((j) => (
            <tr key={j.id}>
              <th scope="row">
                {j.title} · {j.location} (#{j.id})
              </th>
              {stages.map((stage) => (
                <td key={stage}>{counts.get(j.id)?.get(stage) || 0}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export default {
  title: 'Hiring stage report',
  roles: ['recruiter'],
  description:
    'Compare application counts across your postings and hiring stages.',
  Screen,
};
