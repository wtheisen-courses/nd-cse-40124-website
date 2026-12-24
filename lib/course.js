// The one reader of the course: src/_data/course.json, what the course says in Bill's Editor (README.md). Every page's
// data is a view of it; nothing here is typed by hand, and this file is the same in every course's site.
//
// course.json: course (name, title, term, meets, site), staff, sections (each a unit or named section with its
// days: lecture | exam | event | off | due, the topic's slug and title, ids due), topics (title, unit, pages: the
// published slides, resources), assignments (id, kind, title, points, due, link, pages: a homework's
// published Word file and PDF, solution, topics), exams.
const fs = require('fs');
const path = require('path');
const course = require('../src/_data/course.json');

const WEEKDAYS = { M: 'Monday', T: 'Tuesday', W: 'Wednesday', R: 'Thursday', F: 'Friday' };

// "2027-01-11", "Mon" -> "Mon 01/11", as the schedule shows a day.
function shortDate(iso, weekday) {
  const [, month, day] = iso.split('-');
  return `${weekday} ${month}/${day}`;
}

// An assignment's page comes from its id: hw-03 -> homework_03.html. One with another id (a project's milestone) links
// wherever its link says, and so does one whose series this site has no page for.
const PAGES = { hw: 'homework', lab: 'lab', reading: 'reading', packet: 'practice_packet' };
const TEMPLATES = { packet: 'assessment' };
const hasPages = series => fs.existsSync(path.join(__dirname, '../src', `${TEMPLATES[series] || PAGES[series]}.njk`));
const LABELS = { hw: 'caution', lab: 'info', reading: 'primary', packet: 'success' };
const KIND_LABELS = { project: 'danger' };

const assignments = course.assignments.map(a => {
  const [, series, digits] = a.id.match(/^([a-z]+)-(\d+)$/) || [null, '', ''];
  const numberStr = digits.padStart(digits ? 2 : 0, '0');
  const page = PAGES[series] && hasPages(series) ? `${PAGES[series]}_${numberStr}.html` : '';
  return {
    id: a.id,
    kind: a.kind,
    series,
    number: digits ? parseInt(digits, 10) : null,
    numberStr,
    title: a.title,
    name: a.title.split(' - ')[0],   // "Lab 01 - Learning from Numbers": the schedule has room for "Lab 01"
    points: a.points || 0,
    due: a.due || '',
    link: a.link || '',
    pages: a.pages || {},
    solution: a.solution || '',
    topics: a.topics || [],
    page,
    href: page || (a.pages || {}).pdf || a.link || '',
    label: LABELS[series] || KIND_LABELS[a.kind] || 'caution'
  };
});
const assignmentById = new Map(assignments.map(a => [a.id, a]));

// Exams are numbered in the order they're given, as the schedule has them: exam_01.html.
let examsSeen = 0;
const examPage = () => `exam_${String(++examsSeen).padStart(2, '0')}.html`;

const schedule = course.sections.map(section => ({
  name: section.name,
  unit: section.unit || null,
  days: section.days.map(day => ({
    date: shortDate(day.date, day.weekday),
    iso: day.date,
    kind: day.kind,
    topic: day.topic || '',
    title: day.title || '',
    href: day.kind === 'exam' ? examPage() : '',
    due: (day.due || []).map(id => assignmentById.get(id))
  }))
}));

// Each topic's links, by slug, as the resource lists show them: its published slides, then the course's own list.
const PAGE_LINKS = [['slides', 'Slides', 'reading'], ['pdf', 'Slides (PDF)', 'reading'], ['notebook', 'Book Notebook', 'notebook']];
const resources = Object.fromEntries(Object.entries(course.topics).map(([slug, topic]) => [slug, [
  ...PAGE_LINKS.filter(([key]) => (topic.pages || {})[key])
    .map(([key, name, type]) => ({ name, type, link: topic.pages[key], primary: false, student: '' })),
  ...topic.resources.map(r => ({
    name: r.section ? `${r.title}, ${r.section}` : r.title, type: r.kind, link: r.link, primary: !!r.primary, student: r.credit || ''
  }))
]]));

function topicTitle(slug) {
  return course.topics[slug] ? course.topics[slug].title : slug;
}

// Whatever the course doesn't say yet (a time, a room, the staff) stays empty here, and the pages show it as TBA.
function personView(person) {
  return { name: person.name, netid: person.netid, level: person.title || '', github: person.github || '', office_hours: person.hours || [] };
}

const instructor = course.staff.find(p => p.role === 'instructor');
const [termName, termYear] = course.course.term.name.split(' ');
const meets = course.course.meets || {};
const semesterInfo = {
  Instructor: instructor ? personView(instructor) : null,
  TAs: Object.fromEntries(course.staff.filter(p => p.role === 'ta').map(p => [p.netid, personView(p)])),
  Term: termName,
  Year: termYear,
  class_location: meets.room || '',
  class_times: Object.fromEntries([...(meets.days || '')].map(d => [WEEKDAYS[d], meets.time || '']))
};

module.exports = { course, schedule, assignments, assignmentById, resources, topicTitle, semesterInfo };
