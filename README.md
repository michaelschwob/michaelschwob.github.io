# michaelschwob.github.io

Source for [michaelschwob.github.io](https://michaelschwob.github.io), the academic website of Michael R. Schwob.

The site is plain HTML, CSS, and JavaScript. There is no build step: GitHub Pages serves the files as they are (the empty `.nojekyll` file tells it to skip Jekyll).

## What is where

| File | Contents |
|---|---|
| `index.html`, `research.html`, `publications.html`, `teaching.html`, `students.html` | The pages. Prose lives here. |
| `assets/js/data.js` | Publications, talks, news, students, and grants. Edit this file to update the lists on every page. |
| `assets/img/figures/*.svg` | The four research plates. Each has named layers and editable text, so they open cleanly in Inkscape. |
| `assets/img/sees-lab-logo.svg` | The SEES Lab logo in greyscale, traced from the color original, with the letters and the bar and LAB on separate layers. Dark mode inverts it. |
| `assets/js/field.js` | The simulated latent process behind the home page header. |
| `assets/js/scenes.js` | The live graphics behind the other page headers: gene flow along dyads (Research), compositions on the sphere (Publications), a Metropolis sampler (Teaching), and animals passing detectors (Students). Each pauses off screen and shows a still frame to readers who prefer reduced motion. |
| `assets/js/site.js` | Renders the lists from `data.js`, the publication filters, and the menu on small screens. |
| `assets/js/globe.js` | The globe in the Research section of the home page. It reads `places` in `data.js`, adds each place in the year of its first work, and turns to each one in order. The land outline is built into the file from Natural Earth (public domain). |
| `assets/css/site.css` | Colors, type, and layout. The color tokens are at the top. |
| `404.html` | The page GitHub Pages shows for a missing address. |

## Common updates

**Add a paper.** Open `assets/js/data.js`, copy an entry in `publications`, and edit it. `MR Schwob` is bolded automatically; wrap a student's name in underscores (`_S Vrh_`) to underline it. Set `selected: true` to show the paper on the home page, and give it `themes` so that it appears under the matching research topic and filter. For a paper in review, add `status: "in review"`; for a posted preprint that is not yet submitted, use `status: "preprint"`. Remove the line once the paper is published and add the journal as `venue`.

**Add news.** Add an entry at the top of `news` with a date written as `"YYYY-MM"`. The home page shows the six most recent items and folds the rest under "Earlier news". Links are written as `[label](https://...)`.

**Add a talk.** Add an entry at the top of `talks`. Leave out `presenter` when you gave the talk, and add `video` with a link to a recording if there is one.

**Add a place to the globe.** Add an entry to `places` in `data.js` with `name`, `lat`, `lon` (in degrees), and `works`, each with a `year` and a short `text`. `with` names collaborators, either for the whole place or inside one work, and `extent` (optional) is the radius in degrees of a study that covers a region. The timeline runs from the earliest year in `places` to the latest, and within a year the globe visits places in the order of the list.

**Update a student.** Students are listed in `students` in `data.js`, and `level` places each one under Graduate Students, Undergraduate Students, or Former Students (`graduate`, `undergraduate`, or `former`). `topic` is the short description under each name, and `program` is optional. When a student finishes a degree, add an entry with `level: "former"` and `completed` set to the year (for example, `completed: 2026` shows "M.S., Statistics, 2026").

**Update the CV.** Every CV link on the site opens `Curriculum_Vitae.pdf` in Google Drive, so the site itself needs no change. In Google Drive, select the file, choose Manage versions (from the More menu or by right-clicking the file), and then choose Upload new version. The new version keeps the same link. Deleting the file and uploading a new one would give it a new link, and the file needs to stay shared with "Anyone with the link". To point the site at a different file, replace the Drive link in each HTML page and in `assets/js/site.js`.

**Change the text of a page.** Edit the page's HTML file directly. The note to prospective students is in `students.html`.

If a list stops appearing after an edit, `data.js` most likely has a missing comma or quotation mark. The browser's developer console names the line.

## Preview locally

From the repository folder, run

```
python3 -m http.server 8000
```

and open http://localhost:8000.

## The previous site

The site as it stood before the December 2026 redesign is preserved on the `legacy-site` branch and the `legacy-site-2026-12` tag. To go back to it, open the pull request that merged the redesign on GitHub and click **Revert**, then merge the revert. Nothing from the old site was deleted from the repository's history.
