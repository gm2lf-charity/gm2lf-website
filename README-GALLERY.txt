GM2LF GALLERY UPDATE - INSTALLATION
===================================
This package was built from the supplied index.html. It preserves all other sections.
Your existing styles.css, images, and other website files are NOT included.
Do not delete them. Do not replace your whole repository with this ZIP.

1. Back up your existing GitHub repository first.
2. Extract this ZIP and upload its files to the SAME locations in the repository:
   index.html
   gallery.css
   gallery-data.js
   js/gallery.js
   scripts/build-gallery.py
   .github/workflows/gallery.yml
   Keep the folder structure exactly as shown.
3. Keep your existing styles.css and images/ folder unchanged.
4. In GitHub repository Settings > Actions > General > Workflow permissions,
   allow Read and write permissions if the workflow cannot push gallery-data.js.
5. Upload photos into folders inside gallery/, for example:
   gallery/Christmas Party 2026/cover.jpg
   gallery/Christmas Party 2026/photo1.jpg
   gallery/Christmas Party 2026/photo2.jpg
   gallery/Community Fun Day/cover.jpg
   gallery/Community Fun Day/photo1.jpg
6. Commit the changes. The Update photo gallery GitHub Action creates
   gallery-data.js automatically. Wait for the action to succeed and the
   GitHub Pages deployment to publish the new commit.
7. The website's Gallery section shows Community Events. Click it to see
   folders, then click a folder to see photographs. Click photos to enlarge.

RULES
- The folder name becomes the event title.
- cover.jpg is the folder thumbnail. If missing, first image is used.
- cover.jpg is not included in the photo list unless it is the only image.
- Supported formats: JPG, JPEG, PNG, WebP, GIF.
- For new folders, upload at least one image. Empty folders are ignored.
- Folder names may include spaces; paths are URL-encoded automatically.
- New photo uploads need no local Python, Node.js or HTML edits.
- The Gallery's initial Community Events tile uses the first event cover,
  or a green text placeholder until an event is added.

NOTE: If your GitHub Pages configuration deploys from a different branch,
ensure you upload these files to that published branch.
