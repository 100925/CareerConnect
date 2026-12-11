import React from 'react';
import { bucket, dayLabel, groups } from './model';

export default function TaskCard({ task, today, busy, edit, toggle, remove }) {
  const group = bucket(task, today);
  return (
    <article className="task-card" data-group={group}>
      <div className="task-info">
        <span>
          {groups[group]} ·{' '}
          <time dateTime={task.due}>{dayLabel(task.due)}</time>
        </span>
        {task.priority === 'high' && <strong>High priority</strong>}
      </div>
      <h3>{task.title}</h3>
      <p>
        {task.job_title} at {task.company} · {task.status}
      </p>
      {task.notes && (
        <details>
          <summary>Private notes</summary>
          <p>{task.notes}</p>
        </details>
      )}
      <div className="planner-actions">
        <button disabled={busy} onClick={toggle}>
          {task.completed ? 'Reopen' : 'Mark complete'}
        </button>
        <button className="secondary" disabled={busy} onClick={edit}>
          Edit
        </button>
        <button className="remove" disabled={busy} onClick={remove}>
          Delete
        </button>
      </div>
    </article>
  );
}
