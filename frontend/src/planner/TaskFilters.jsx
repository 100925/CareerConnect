import React from 'react';
import { groups } from './model';

export default function TaskFilters({
  applications,
  counts,
  filters,
  change,
  reset,
}) {
  function update(key, value) {
    change({ ...filters, [key]: value });
  }
  return (
    <section aria-label="Filter follow-ups">
      <div className="planner-groups">
        {Object.entries(groups).map(([key, label]) => (
          <button
            key={key}
            aria-pressed={filters.group === key}
            onClick={() => update('group', key)}
          >
            {label} ({counts[key]})
          </button>
        ))}
      </div>
      <div className="planner-fields">
        <label>
          Search tasks
          <input
            type="search"
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Action, notes, role or company"
          />
        </label>
        <label>
          Application
          <select
            value={filters.application}
            onChange={(e) => update('application', e.target.value)}
          >
            <option value="">All applications</option>
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.title} at {app.company} (#{app.id})
              </option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select
            value={filters.order}
            onChange={(e) => update('order', e.target.value)}
          >
            <option value="due">Earliest due</option>
            <option value="priority">High priority first</option>
            <option value="company">Company name</option>
          </select>
        </label>
      </div>
      <div className="planner-actions">
        <label>
          <input
            type="checkbox"
            checked={filters.high}
            onChange={(e) => update('high', e.target.checked)}
          />{' '}
          High priority only
        </label>
        <button className="secondary" onClick={reset}>
          Reset filters
        </button>
      </div>
    </section>
  );
}
