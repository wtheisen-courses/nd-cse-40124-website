// A page for each reading (reading-NN), with the topics it covers and their links.
const { assignments, topicTitle } = require('../../lib/course.js');

module.exports = assignments.filter(a => a.series === 'reading').map(a => ({
  ...a,
  title: a.topics.length ? `${a.title}: ${a.topics.map(topicTitle).join(' + ')}` : a.title,
  topics: a.topics.map(slug => ({ slug, title: topicTitle(slug) }))
}));
