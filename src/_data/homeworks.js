// A page for each homework (hw-NN).
const { assignments } = require('../../lib/course.js');
const { coursework } = require('../../lib/coursework.js');

module.exports = coursework(assignments, 'hw', 'homeworks', 'homework');
