# Dev and release builds

| Build | Link | File | Who uses it |
|---|---|---|---|
| Release | https://sonic-rectifier.github.io/tabletop-railroad/ | `index.html` | Players (brother's phone) |
| Dev | https://sonic-rectifier.github.io/tabletop-railroad/dev/ | `dev/index.html` | Testing new mechanics |

## Rules
- All new work goes into `dev/index.html` only.
- `index.html` at the root changes **only** when a dev version is approved.
- The dev build shows a red **DEV** tag in the corner and "DEV -" in the tab title.
- Saves are kept apart. Both links are on the same website, so they share browser storage.
  The code picks its save key from the URL: `/dev/` uses `ttrr_dev_save`, the root uses `ttrr_save`.
  Testing in dev never touches a player's saved layout.

## Promoting dev to release
1. Test the dev link on desktop and iPhone.
2. Copy `dev/index.html` over `index.html` and `dev/view3d.js` over `view3d.js` (same files, no edits needed: the save key and DEV tag switch on the URL).
3. Add a version entry to `docs/CHANGELOG.md`.
4. Commit as `Release vN` and push to `main`. That commit is the checkpoint.
   (Optional: tag it `vN` from your own PC. Claude's cloud sessions can't push tags.)
5. GitHub Pages updates in about a minute. On iPhone, close and reopen the home-screen app if it shows the old version.

## Rolling back
Every release is a `Release vN` commit. To go back: find the previous one
(`git log --oneline -- index.html`), restore it (`git checkout <commit> -- index.html`), commit, push.
v1 is commit `8fb7234`.

## Why folders, not a git branch
GitHub Pages ("deploy from branch") serves one branch. A separate `dev` branch would need a
GitHub Actions deploy job to publish both. Two folders on `main` give the same result
with nothing extra to maintain. Switch to branches later if the project grows.
