export function localDay(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return [now.getFullYear(), month, day].join('-');
}

export function dayLabel(day) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
    new Date(day + 'T12:00:00'),
  );
}

export function bucket(task, today) {
  if (task.completed) return 'done';
  if (task.due < today) return 'late';
  if (task.due === today) return 'today';
  return 'upcoming';
}

export const groups = {
  open: 'Open',
  late: 'Overdue',
  today: 'Today',
  upcoming: 'Upcoming',
  done: 'Completed',
  all: 'All tasks',
};

export function summarize(tasks, today) {
  const counts = { late: 0, today: 0, upcoming: 0, done: 0, all: tasks.length };
  for (const task of tasks) counts[bucket(task, today)]++;
  counts.open = counts.all - counts.done;
  return counts;
}

export function selectTasks(tasks, filters, today) {
  const term = filters.search.trim().toLowerCase();
  return tasks
    .filter((task) => {
      if (
        filters.application &&
        String(task.application_id) !== filters.application
      )
        return false;
      if (filters.high && task.priority !== 'high') return false;
      if (filters.group === 'open' && task.completed) return false;
      if (
        !['open', 'all'].includes(filters.group) &&
        bucket(task, today) !== filters.group
      )
        return false;
      return [task.title, task.notes, task.company, task.job_title].some(
        (field) => field.toLowerCase().includes(term),
      );
    })
    .sort((a, b) => {
      const priority = a.priority.localeCompare(b.priority);
      const due = a.due.localeCompare(b.due);
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (filters.order === 'company') {
        const byName = a.company.localeCompare(b.company);
        if (byName) return byName;
      }
      if (filters.order === 'priority' && priority) return priority;
      return due || priority || a.id - b.id;
    });
}

export function editPayload(task) {
  const { title, notes, due, priority, completed, version } = task;
  return { title, notes, due, priority, completed, version };
}
