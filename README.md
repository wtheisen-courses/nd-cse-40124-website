# CSE 40124: Reinforcement Learning

The public site for CSE 40124, [40124.williamtheisen.com](https://40124.williamtheisen.com/), built with Eleventy.

## Changing what it says

**The schedule, assignments, links, staff, room and office hours come from Bill's Editor.** Change them there (or in the
course repo's `course.json` and the topics' `resources.csv`) and the site follows by itself, usually within five minutes.
Nothing is typed into this repo for that, and `src/_data/course.json` is written by the build: never edit it.

| To change | Where |
|---|---|
| A date, a lecture, a due date, an exam | the course's schedule |
| An assignment's title, points, link or solutions | the course's assignments: a link shows as soon as it is filled in |
| A topic's readings, videos and papers | the topic's resources |
| The room, class time, staff, office hours | the course's details; whatever is empty shows as TBA |
| The description, grading table, policies and due times | `src/index.njk` in this repo |
| The final project's page | `src/project.njk` in this repo |

A topic's slides are linked once they are published, and not before; that can take a few hours to show.

**If something is wrong** (a day that isn't a date, a topic that doesn't exist), the site stays as it was and an issue
named "The site can't update" opens here, saying what to fix. It closes when the site updates again. To update right away, or to
see what happened, open **Actions > Build Site > Run workflow**.

## How it works

- When the course's schedule, assignments or links change, its repo pushes the branch `course-changed` here, and
  `.github/workflows/build.yaml` reads the course, then builds and deploys if what the site shows has changed. It also
  looks by itself every few hours, and a push to `main` builds and deploys too. It needs three secrets, `COURSE_KEY`,
  `LIBRARY_KEY` and `EDITOR_KEY`: read-only keys made by `tools/site_keys.sh cse-40124` in billding-blocks.
- GitHub turns the check every few hours off when a public repo has had no commit for 60 days (a summer), and emails first: turn it back
  on under **Actions > Build Site**.
- `lib/course.js` is the one reader of `course.json`; every page's data is a view of it. It, `lib/coursework.js`,
  `scripts/` and the schedule's templates are the same in the other course sites: change them together.
- A homework published in Bill's Editor (Chapter Settings, "Publish on the course site") is offered as Word and PDF,
  from addresses on ai.williamtheisen.com that never change, so an edit published there needs nothing here. Until those
  files are up, the page offers the assignment's link.
- An assignment's page comes from its id: `hw-03` is `homework_03.html`, `lab-02` is `lab_02.html`, `reading-01` is
  `reading_01.html`, `packet-01` is `practice_packet_01.html`.

## Notebook previews

A homework or lab with a notebook shows a preview when its light and dark pages are committed as
`static/homeworks/homeworkNN/homeworkNN-{light,dark}.html` or `static/labs/labNN/labNN-{light,dark}.html`.

## Developing

```bash
npm ci
npm run serve                     # with live reload
npm run build                     # into docs/
bash scripts/verify_build.sh      # what the build checks before it deploys
```
