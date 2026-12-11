// RFC 5545 TEXT properties must not introduce new calendar properties.
function escapeText(text) {
  return text
    .replaceAll('\\', '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/[,;]/g, (match) => '\\' + match);
}

// Count octets, keeping multi-byte letters and emoji intact.
function foldLine(line) {
  const encoder = new TextEncoder();
  let width = 0;
  let output = '';
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (width + bytes > 75) {
      output += '\r\n ';
      width = 1;
    }
    width += bytes;
    output += char;
  }
  return output;
}

export function calendarText(tasks, now = new Date()) {
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CareerConnect//Follow-ups//EN',
    'CALSCALE:GREGORIAN',
  ];
  for (const task of tasks) {
    if (task.completed) continue;
    lines.push(
      'BEGIN:VEVENT',
      'UID:careerconnect-task-' + task.id + '@careerconnect.invalid',
      'DTSTAMP:' + stamp,
      'SEQUENCE:' + (task.version - 1),
      'DTSTART;VALUE=DATE:' + task.due.replaceAll('-', ''),
      'SUMMARY:' + escapeText(task.title + ' — ' + task.company),
      'CLASS:PRIVATE',
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

export function downloadCalendar(tasks) {
  const blob = new Blob([calendarText(tasks)], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'careerconnect-follow-ups.ics';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
