# Sang-Won Lee | Personal research website

Public site: https://sangwonlee-research.github.io/

## Updating the website

GitHub Pages publishes the static output generated from the `main` branch by the **Publish research website** workflow. No paid hosting or framework is required.

- Home, Research, CV, Outreach and Outside Research: edit the corresponding content in `build.py`.
- Publication records, statuses, publisher URLs and figure/PDF credits: edit `publications.json`. Keep the existing record format.
- Design: edit `docs/style.css`. Playback controls and publication filtering: `docs/site.js`.
- Media: put only approved public-facing images, videos and licensed PDFs under `docs/media/` or `docs/papers/`.
- Regenerate the HTML using `python build.py` from the repository root, then commit and push the changes. To preview locally, run `python -m http.server 8000 --directory docs`.

For edits directly in GitHub’s web editor, update `build.py` or `publications.json` rather than editing generated HTML. The publishing workflow regenerates the pages before deployment. Changes to CSS, JavaScript, and approved media under `docs/` are also published automatically.

## Media and publication rights

This repository contains only public-facing website assets, not original private CV files, unpublished source datasets, or full subscription-only article PDFs. The downloadable CV is the public version. Published papers link to the publisher; standalone PDF downloads are limited to publisher versions with verified sharing licenses. The individual publication entries identify the applicable licenses or author reuse policy. Institutional marks identify affiliations and do not imply endorsement.

The research diagrams, original photographs, video demonstrations, artwork and text retain the rights of their respective owners. Third-party article figures and PDFs are credited in the publication records; no blanket open-source or media license is granted by this repository. The figure and PDF credits are also rendered on the website.

## Deployment

Settings → Pages → GitHub Actions. The workflow `.github/workflows/publish-site.yml` runs on `main` changes to the source or `docs/`, or can be run manually from the Actions tab. It builds the static site, uploads only `docs/`, and deploys to the `github-pages` environment. The build has read-only repository access; deployment is granted only Pages and OIDC permissions. Action versions are pinned to full commit SHAs. Search engine indexing is enabled; the site includes robots.txt and a sitemap.

## Security and maintenance

- Previous one-time editing workflows are disabled; do not re-enable them. Use the maintained source and the publishing workflow instead.
- Never commit credentials, raw research files, private CVs, or other non-public material. Public Git history can retain removed information.
- Main branch deletion and force-push protections, Secret Protection, push protection and Dependabot alerts are enabled. Review dependency update pull requests before merging.
