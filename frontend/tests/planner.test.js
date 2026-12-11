import test from 'node:test';
import assert from 'node:assert/strict';
import {
  localDay,
  bucket,
  summarize,
  selectTasks,
  editPayload,
} from '../src/planner/model.js';
import { calendarText } from '../src/planner/calendar.js';

const today = '2028-02-29';
const sample = {
  id: 4,
  version: 2,
  title: 'Request feedback',
  notes: 'Private phone number',
  application_id: 10,
  job_title: 'Engineer',
  company: 'Orchid',
  due: today,
  completed: false,
  priority: 'normal',
};
const late = { ...sample, id: 1, due: '2028-02-28', company: 'Acme' };
const upcoming = {
  ...sample,
  id: 2,
  application_id: 11,
  due: '2028-03-01',
  priority: 'high',
};
const done = { ...late, id: 3, completed: true, title: 'Finished' };
const tasks = [sample, done, upcoming, late];
const select = (options) =>
  selectTasks(
    tasks,
    { group: 'open', search: '', order: 'due', ...options },
    today,
  );

test('local dates use the local day at both ends of a leap day', () => {
  for (const hour of [0, 23]) {
    assert.equal(localDay(new Date(2028, 1, 29, hour, 59)), today);
  }
  assert.equal(localDay(new Date(2028, 2, 1)), '2028-03-01');
});

test('completed tasks never add to overdue counts', () => {
  assert.equal(bucket(done, today), 'done');
  assert.deepEqual(summarize(tasks, today), {
    open: 3,
    late: 1,
    today: 1,
    upcoming: 1,
    done: 1,
    all: 4,
  });
  assert.deepEqual(select({ group: 'late' }), [late]);
  assert.deepEqual(select({ group: 'today' }), [sample]);
  assert.deepEqual(select({ group: 'upcoming' }), [upcoming]);
  assert.deepEqual(select({ group: 'done' }), [done]);
});

test('search across notes, titles, companies and roles respects application and priority', () => {
  assert.deepEqual(select({ search: ' ORCHID ', application: '10' }), [sample]);
  assert.deepEqual(select({ search: 'phone', high: true }), [upcoming]);
  assert.deepEqual(select({ search: 'engineer', application: '11' }), [
    upcoming,
  ]);
  assert.deepEqual(
    select({ search: 'feedback', application: '10', high: true }),
    [],
  );
  assert.deepEqual(select({ search: 'finished' }), []);
});

test('sorting preserves input order and places completed tasks last', () => {
  const before = [...tasks];
  assert.deepEqual(select({}), [late, sample, upcoming]);
  assert.deepEqual(select({ order: 'priority' }), [upcoming, late, sample]);
  assert.deepEqual(select({ group: 'all', order: 'company' }), [
    late,
    sample,
    upcoming,
    done,
  ]);
  assert.deepEqual(tasks, before);
});

test('the update body cannot reassign the task to another application', () => {
  assert.deepEqual(editPayload(sample), {
    version: 2,
    title: sample.title,
    notes: sample.notes,
    priority: 'normal',
    due: today,
    completed: false,
  });
});

test('calendar exports use all-day events with no private notes or completed tasks', () => {
  const calendar = calendarText(tasks, new Date('2028-01-15T10:30:00Z'));
  assert.equal(calendar.match(/BEGIN:VEVENT/g).length, 3);
  assert.match(calendar, /DTSTART;VALUE=DATE:20280229/);
  assert.match(calendar, /DTSTAMP:20280115T103000Z/);
  assert.match(calendar, /UID:careerconnect-task-4@careerconnect.invalid/);
  assert.match(calendar, /SEQUENCE:1/);
  assert.ok(!calendar.includes('Finished'));
  assert.ok(!calendar.includes(sample.notes));
  assert.ok(calendar.endsWith('END:VCALENDAR\r\n'));
});

test('untrusted titles cannot add calendar properties and Unicode survives folding', () => {
  const title = 'Hello; there,\r\nBEGIN:VEVENT ❤️' + 'తెలుగు'.repeat(20);
  const result = calendarText([{ ...sample, title }]);
  const lines = result.split('\r\n');
  assert.equal(lines.filter((line) => line === 'BEGIN:VEVENT').length, 1);
  for (const line of lines) assert.ok(Buffer.byteLength(line) <= 75);
  const unfolded = result.replaceAll('\r\n ', '');
  assert.ok(unfolded.includes('Hello\\; there\\,\\nBEGIN:VEVENT'));
  assert.ok(unfolded.includes('తెలుగు'.repeat(20)));
});
