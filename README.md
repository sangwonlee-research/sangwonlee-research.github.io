# Sang-Won Lee | Personal research website

Public site: https://sangwonlee-research.github.io/

## Updating the website

GitHub Pages publishes the `main` branch from `/docs`. The site is static; no paid hosting or framework is required.

- Home, Research, CV, Outreach and Outside Research: edit the corresponding content in `build.py`.
- Publication records, statuses, publisher URLs and figure/PDF credits: edit `publications.json`. Keep the existing record format.
- Design: edit `docs/style.css`. Playback controls and publication filtering: `docs/site.js`.
- Media: put only approved public-facing images, videos and licensed PDFs under `docs/media/` or `docs/papers/`.
- Regenerate the HTML using `python build.py` from the repository root, then commit and push the changes. To preview locally, run `python -m http.server 8000 --directory docs`.

For simple edits directly in GitHub's web editor, the generated pages in `docs/` can be updated, but make the corresponding edit in the Python generator too before the next regeneration. The Python generator and publication metadata are the maintainable source of truth.

## Media and publication rights

This repository contains only public-facing website assets, not original private CV files, unpublished source datasets, or full subscription-only article PDFs. The downloadable CV is the public version. Published papers link to the publisher; standalone PDF downloads are limited to publisher versions with verified sharing licenses. The individual publication entries identify the applicable licenses or author reuse policy. Institutional marks identify affiliations and do not imply endorsement.

The research diagrams, original photographs, video demonstrations, artwork and text retain the rights of their respective owners. Third-party article figures and PDFs are credited in the publication records; no blanket open-source or media license is granted by this repository. The figure and PDF credits are also rendered on the website.

## Deployment

Settings → Pages → Deploy from a branch → main /docs. The included .nojekyll file enables plain static hosting. Search engine indexing is enabled; the site includes robots.txt and a sitemap.
