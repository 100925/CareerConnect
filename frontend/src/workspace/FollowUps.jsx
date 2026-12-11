import React, { useEffect, useState } from 'react';
import TaskCard from '../planner/TaskCard';
import TaskForm from '../planner/TaskForm';
import TaskFilters from '../planner/TaskFilters';
import {
  editPayload,
  localDay,
  selectTasks,
  summarize,
} from '../planner/model';
import { downloadCalendar } from '../planner/calendar';
import '../planner/planner.css';

const defaults = {
  group: 'open',
  application: '',
  search: '',
  high: false,
  order: 'due',
};

function Screen({ api }) {
  const [data, setData] = useState(null);
  const [filters, change] = useState(defaults);
  const [editor, setEditor] = useState(null);
  const [today, setDay] = useState(localDay);
  const [busy, setBusy] = useState(false);
  const [revision, reload] = useState(0);
  const [message, notify] = useState('');
  const [error, fail] = useState('');
  useEffect(() => {
    const timer = setInterval(() => setDay(localDay()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let current = true;
    Promise.all([api('/applications'), api('/me/tasks')])
      .then(([applications, tasks]) => {
        if (current) setData({ applications, tasks });
      })
      .catch((e) => {
        if (current) fail(e.message);
      });
    return () => {
      current = false;
    };
  }, [api, revision]);
  function refresh() {
    if (editor && !window.confirm('Discard the draft and reload your tasks?'))
      return;
    setEditor(null);
    setData(null);
    change(defaults);
    notify('');
    fail('');
    reload((value) => value + 1);
  }
  function start(task) {
    setEditor({ task });
    fail('');
    notify('');
  }
  async function save(task, body, success) {
    if (busy) return;
    setBusy(true);
    fail('');
    notify('');
    try {
      const path = task ? '/me/tasks/' + task.id : '/me/tasks';
      const result = body
        ? await api(path, task ? 'PUT' : 'POST', body)
        : await api(path + '?version=' + task.version, 'DELETE');
      const tasks = data.tasks.filter((item) => item.id !== task?.id);
      if (result) tasks.push(result);
      setData({ ...data, tasks });
      if (editor)
        change({ ...defaults, group: result.completed ? 'done' : 'open' });
      setEditor(null);
      notify(success);
    } catch (e) {
      fail(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!data) {
    if (error)
      return (
        <>
          <p role="alert">{error}</p>
          <button onClick={refresh}>Try again</button>
        </>
      );
    return <p role="status">Loading your follow-ups…</p>;
  }
  const { applications, tasks } = data;
  if (!applications.length)
    return (
      <p>Apply for a job first. You can then plan your next steps here.</p>
    );
  const visible = selectTasks(tasks, filters, today);
  const remaining = visible.filter((item) => !item.completed);
  const counts = summarize(tasks, today);
  return (
    <div className="planner">
      <p>
        Keep track of next steps for each application. Recruiters cannot see
        your tasks or notes.
      </p>
      <div className="planner-actions">
        {!editor && (
          <button disabled={busy} onClick={() => start(null)}>
            New follow-up
          </button>
        )}
        <button disabled={busy} className="secondary" onClick={refresh}>
          Reload tasks
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <p role="status">{message}</p>
      {editor ? (
        <TaskForm
          applications={applications}
          task={editor.task}
          today={today}
          busy={busy}
          onSave={(body) => save(editor.task, body, 'Follow-up saved.')}
          onCancel={() => {
            setEditor(null);
            fail('');
          }}
        />
      ) : (
        <>
          <TaskFilters
            applications={applications}
            counts={counts}
            filters={filters}
            change={change}
            reset={() => change(defaults)}
          />
          <div className="planner-actions">
            <p aria-live="polite">
              Showing {visible.length} of {tasks.length} tasks
            </p>
            <button
              disabled={!remaining.length}
              className="secondary"
              onClick={() => downloadCalendar(remaining)}
            >
              Export open tasks ({remaining.length})
            </button>
          </div>
          <p className="calendar-note">
            The calendar file includes the titles, companies and dates of the
            open tasks shown here. Private notes stay in CareerConnect.
          </p>
          {!visible.length && (
            <p>
              {tasks.length
                ? 'No tasks match these filters.'
                : 'Add your first follow-up to get started.'}
            </p>
          )}
          <div className="task-list">
            {visible.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                today={today}
                busy={busy}
                edit={() => start(task)}
                toggle={() =>
                  save(
                    task,
                    { ...editPayload(task), completed: !task.completed },
                    task.completed ? 'Task reopened.' : 'Task completed.',
                  )
                }
                remove={() => {
                  if (
                    window.confirm('Delete “' + task.title + '” and its notes?')
                  )
                    save(task, null, 'Task deleted.');
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
export default {
  title: 'Application follow-ups',
  roles: ['candidate'],
  description:
    'Plan private tasks, track deadlines and export due dates to your calendar.',
  Screen,
};
