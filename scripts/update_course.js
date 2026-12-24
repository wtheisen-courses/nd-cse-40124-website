#!/usr/bin/env node
// Writes src/_data/course.json: what the course says, with only the pages that are up.
//
//   node scripts/update_course.js cse-10124 CONTENT BOOKMODEL
//
// CONTENT is the library with the course laid over it; BOOKMODEL is the editor's own course reader (billding-blocks,
// native/BookCore), so the site reads a course exactly as the editor does. The export gives every topic the addresses its slides have once they are published. A page that isn't published yet
// (404) is left out, so the site never links one; any other failure stops here, and the site stays as it is. The same
// goes for a homework's published files (its Word file and PDF). A topic
// whose book notebook is published gets its student copy, opened from GitHub in Colab.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const NOTEBOOKS = 'https://raw.githubusercontent.com/wtheisen-courses/ai-landing-page/published/ballm/notebooks.json';
const COLAB = 'https://colab.research.google.com/github/wtheisen-courses/ai-landing-page/blob/published/';

async function ask(url, method) {
  let problem;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const r = await fetch(url, { method, signal: AbortSignal.timeout(30000) });
      if (r.ok || r.status === 404) return r;
      problem = `it answered ${r.status}`;
    } catch (error) { problem = error.message; }
    await new Promise(done => setTimeout(done, 2000 * attempt));
  }
  throw new Error(`could not check ${url}: ${problem}`);
}

// The course's export, or its problems in the reader's words.
function read(id, content, bookmodel) {
  const root = path.resolve(content);
  const r = spawnSync(path.resolve(bookmodel), { input: JSON.stringify({ op: 'site-data', root, slug: id }), encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.error) throw r.error;
  const out = r.stdout ? JSON.parse(r.stdout) : { error: r.stderr || 'the course reader said nothing' };
  if (out.error) throw new Error(out.error.replaceAll(root + '/', '').replaceAll('; ', '\n'));
  return out;
}

async function main(id, content, bookmodel) {
  const course = read(id, content, bookmodel);
  const answer = await ask(NOTEBOOKS, 'GET');
  const notebooks = answer.ok ? await answer.json() : {};
  const left = [];
  const published = async (name, pages) => {
    const up = {};
    for (const [key, url] of Object.entries(pages || {})) {
      if ((await ask(url, 'HEAD')).ok) up[key] = url; else left.push(`${name} ${key}`);
    }
    return up;
  };
  await Promise.all(course.assignments.filter(a => a.pages).map(async a => { a.pages = await published(a.id, a.pages); }));
  await Promise.all(Object.entries(course.topics).map(async ([slug, topic]) => {
    const up = await published(slug, topic.pages);
    const student = ((notebooks[slug] || {}).files || []).find(f => f.role === 'student');
    if (student) up.notebook = COLAB + student.path;
    topic.pages = up;
  }));
  fs.writeFileSync('src/_data/course.json', JSON.stringify(course, null, 1) + '\n');
  console.log(`course.json written; not published yet: ${left.sort().join(', ') || 'nothing'}`);
}

main(...process.argv.slice(2)).catch(error => {
  for (const line of error.message.split('\n')) console.error(`::error::${line}`);
  process.exit(1);
});
