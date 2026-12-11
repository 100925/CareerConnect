import React, { useState } from 'react';
import { editPayload } from './model';

export default function TaskForm({
  applications,
  task,
  today,
  onSave,
  onCancel,
  busy,
}) {
  const [draft, setDraft] = useState(() =>
    task
      ? editPayload(task)
      : {
          application_id: applications[0].id,
          title: '',
          notes: '',
          priority: 'normal',
          due: today,
        },
  );
  function field(name) {
    return {
      value: draft[name],
      onChange: (event) => setDraft({ ...draft, [name]: event.target.value }),
    };
  }
  function submit(event) {
    event.preventDefault();
    const body = {
      ...draft,
      title: draft.title.trim(),
      notes: draft.notes.trim(),
    };
    if (!task) body.application_id = Number(body.application_id);
    onSave(body);
  }
  return (
    <form onSubmit={submit} className="task-editor">
      <fieldset disabled={busy}>
        <legend>{task ? 'Edit follow-up' : 'New follow-up'}</legend>
        {task ? (
          <p>
            {task.job_title} at {task.company}
          </p>
        ) : (
          <label>
            Application
            <select {...field('application_id')}>
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.title} at {app.company} (#{app.id})
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Next action
          <input
            autoFocus
            required
            maxLength={120}
            placeholder="Send a thank-you email"
            {...field('title')}
          />
        </label>
        <div className="planner-fields">
          <label>
            Due date
            <input
              type="date"
              min="1900-01-01"
              max="9999-12-31"
              required
              {...field('due')}
            />
          </label>
          <label>
            Priority
            <select {...field('priority')}>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>
        <label>
          Private notes
          <textarea rows="4" maxLength={2000} {...field('notes')} />
        </label>
        <p>{draft.notes.length} / 2000 characters</p>
        <button disabled={!draft.title.trim()}>
          {task ? 'Save changes' : 'Add follow-up'}
        </button>
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
      </fieldset>
    </form>
  );
}
