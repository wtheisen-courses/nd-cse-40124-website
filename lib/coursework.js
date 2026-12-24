// What the assignment pages share: the links that open a student's copy, and the previews.
const fs = require('fs');
const path = require('path');

// How a page offers a link: `open` for the button, `copies` when it makes the student a copy, `preview` for the
// embedded reader ('' when there's none), `where` it opens. Drive and Colab notebooks open a copy in Colab, a Google Doc
// makes a copy in Docs, a file in Drive opens as it is.
function studentLinks(link, isNotebook) {
  if (!link) return { open: '', copies: false, preview: '', where: '' };
  const doc = link.match(/^https:\/\/docs\.google\.com\/document\/d\/([A-Za-z0-9_-]+)/);
  if (doc) {
    const base = `https://docs.google.com/document/d/${doc[1]}`;
    return { open: `${base}/copy`, copies: true, preview: `${base}/preview`, where: 'Google Docs' };
  }
  const file = link.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (file && !isNotebook) {
    return { open: link, copies: false, preview: `https://drive.google.com/file/d/${file[1]}/preview`, where: 'Google Drive' };
  }
  const url = file ? `https://colab.research.google.com/drive/${file[1]}` : link;
  if (!url.startsWith('https://colab.research.google.com/')) return { open: link, copies: false, preview: '', where: '' };
  const colab = new URL(url);
  const fragment = new URLSearchParams(colab.hash.slice(1));
  fragment.set('copy', 'true');
  colab.hash = fragment.toString();
  return { open: colab.href, copies: true, preview: '', where: 'Google Colab' };
}

// A notebook's preview is used once its light and dark HTML are committed, e.g. static/labs/lab01/lab01-light.html
// (made with scripts/render_notebook_preview.py).
function previewBaseFor(kind, name) {
  const base = `static/${kind}/${name}/${name}`;
  const there = theme => fs.existsSync(path.join(process.cwd(), `${base}-${theme}.html`));
  return there('light') && there('dark') ? base : '';
}

// The pages of one series of assignments (hw, lab): what homework.njk and lab.njk show.
function coursework(assignments, series, folder, word) {
  return assignments.filter(a => a.series === series).map(a => {
    const isNotebook = a.kind === 'notebook';
    // a homework published from Bill's Editor is its Word file and PDF, always at the same addresses; its link (the
    // Google Doc from before) shows only while they aren't up
    const files = a.pages.word && a.pages.pdf ? a.pages : null;
    const links = files ? { open: files.word, copies: false, preview: files.pdf, where: '' } : studentLinks(a.link, isNotebook);
    const name = `${word}${a.numberStr}`;
    return { ...a, isNotebook, files, ...links, previewBase: links.open ? previewBaseFor(folder, name) : '' };
  });
}

module.exports = { studentLinks, coursework };
