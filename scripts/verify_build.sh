#!/usr/bin/env bash
# Checks the built site in docs/ before it is deployed (run by .github/workflows/build.yaml). It reads what should be
# there from src/_data/course.json, so nothing here changes from term to term:
#   - the home page has its schedule, with a row for every day,
#   - every assignment with a page of its own got one, and every exam,
#   - every page, picture and preview reached from the home page was built.
set -euo pipefail
exec node - "${1:-docs}" <<'JS'
const fs = require('fs');
const path = require('path');
const site = process.argv[2];
const { schedule, assignments } = require(path.resolve('lib/course.js'));
const problems = [];

const home = fs.existsSync(`${site}/index.html`) ? fs.readFileSync(`${site}/index.html`, 'utf8') : '';
const days = schedule.flatMap(section => section.days);
const rows = (home.match(/class="topic-row"/g) || []).length;
if (!days.length || rows !== days.length) problems.push(`the home page's schedule has ${rows} rows for ${days.length} days`);
for (const a of assignments) if (a.page && !fs.existsSync(`${site}/${a.page}`)) problems.push(`${a.title} has no page (${a.page})`);
for (const d of days) if (d.href && !fs.existsSync(`${site}/${d.href}`)) problems.push(`${d.title} has no page (${d.href})`);

const pages = ['index.html'];   // (grows as the pages link more)
for (const page of home ? pages : []) {
  const html = fs.readFileSync(`${site}/${page}`, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
  for (const [, link] of html.matchAll(/\s(?:href|src|data-src-light|data-src-dark)="([^"]*)"/g)) {
    const file = link.split(/[?#]/)[0];
    if (!file || /^(?:[a-z]+:|\/\/)/i.test(file)) continue;
    if (!fs.existsSync(path.join(site, file))) problems.push(`${page} links ${file}, which isn't there`);
    else if (/^[\w-]+\.html$/.test(file) && !pages.includes(file)) pages.push(file);
  }
}
for (const p of new Set(problems)) console.log(`::error::${p}`);
if (problems.length) process.exit(1);
console.log(`The site is whole: ${days.length} days, ${assignments.length} assignments, ${pages.length} pages`);
JS
