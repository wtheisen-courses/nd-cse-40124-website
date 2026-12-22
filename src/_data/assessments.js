/**
 * A page for each exam and each practice packet (packet-NN). Exam documents aren't in the course data, so an exam page
 * says its materials come after the exam; a packet links its document and, once posted, its solutions.
 */
const { course, assignments } = require('../../lib/course.js');
const { studentLinks } = require('../../lib/coursework.js');

function weekdayDate(iso) {
  if (!iso) return 'TBA';
  const weekday = new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  return `${weekday} ${iso.slice(5, 7)}/${iso.slice(8, 10)}`;
}

const packets = assignments.filter(a => a.series === 'packet').map(a => ({
  title: a.title, slug: `practice_packet_${a.numberStr}`, number: a.numberStr, isPractice: true, date: weekdayDate(a.due),
  link: a.link, ...studentLinks(a.link, false), solutionsLink: a.solution
}));

const exams = course.exams.map((exam, i) => {
  const number = String(i + 1).padStart(2, '0');
  return { title: exam.name, slug: `exam_${number}`, number, isPractice: false, date: weekdayDate(exam.date), link: '', solutionsLink: '' };
});

// an exam and its packet link each other, when both are there
const slugs = new Set([...exams, ...packets].map(p => p.slug));
module.exports = [...exams, ...packets].map(p => {
  const related = `${p.isPractice ? 'exam' : 'practice_packet'}_${p.number}`;
  return { ...p, relatedSlug: slugs.has(related) ? related : '' };
});
