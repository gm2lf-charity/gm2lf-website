CORRECTED GM2LF GALLERY PATCH

This package preserves the ORIGINAL gallery-data.js containing:
- gallery/minibus/Community Minibus Hire.jpg
- gallery/gracie/Meet Gracie.jpg
It adds automatic albums separately in gallery-albums.js.

Upload all files from this ZIP to their matching locations in GitHub.
DO NOT delete existing styles.css, images/, gallery/minibus/ or gallery/gracie/.
The actual JPG files are NOT included in this ZIP and must remain in your repository.

Upload new event folders under gallery/ (e.g. gallery/Christmas Party 2026/).
Put cover.jpg plus other photographs in each event folder.
Commit changes. GitHub Actions creates gallery-albums.js and the website shows new folders.
The existing Minibus and Gracie photos are shown as albums alongside new events.
The first Community Events tile uses an existing photo as its thumbnail.

If GitHub Actions fails to push, enable repository Settings > Actions > General > Workflow permissions > Read and write permissions.
If images still do not show, verify exact filename case and paths in your repository.
