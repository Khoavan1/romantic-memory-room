# Romantic Memory Room — GitHub Pages

This project is prepared for the repository:

`https://github.com/Khoavan1/romantic-memory-room`

Published URL after the first successful GitHub Actions deployment:

`https://khoavan1.github.io/romantic-memory-room/`

## What has been prepared

- Vite `base` is set to `/romantic-memory-room/` for a repository-based GitHub Pages URL.
- Public image, video, album-photo, and music URLs in `src/config/content.js` are resolved through `import.meta.env.BASE_URL`, so the same code works on localhost and GitHub Pages.
- GLB model URLs already use Vite's `BASE_URL` and are kept compatible.
- A GitHub Actions workflow builds `dist/` and deploys it to GitHub Pages on every push to `main`.
- `public/.nojekyll` is included.
- `public/audio/` contains the three supplied MP3 tracks.
- `public/assets/memories/` contains the supplied photos and videos; `public/assets/models/` contains the 3D models.

## Update the existing GitHub repository

1. Make a backup of your current project folder.
2. Extract this ZIP into the folder that already contains your `.git` directory and `package.json`. Allow files to be replaced. This archive intentionally does not include `.git/` or `node_modules/`.
3. In VS Code Terminal, make sure the current directory is the project root (the folder containing `package.json`).
4. Run:

   ```powershell
   npm ci
   npm run build
   ```

5. If the build succeeds, publish the changes:

   ```powershell
   git add .
   git commit -m "Prepare Romantic Memory Room for GitHub Pages"
   git push origin main
   ```

6. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. This only needs to be done once.
7. Open the repository's **Actions** tab. Wait for **Deploy Romantic Memory Room to GitHub Pages** to finish with a green check.
8. Visit `https://khoavan1.github.io/romantic-memory-room/`.

## Test the audio paths

After the workflow deploys, open:

`https://khoavan1.github.io/romantic-memory-room/test-audio.html`

The test page contains standalone HTML5 audio controls for the three tracks. It is not part of the 3D player; it helps distinguish static-file delivery from in-app playback.

## Important notes

- Do not upload `.git/` or `node_modules/` in this ZIP. Keep the `.git/` folder already present in your local repository.
- The repository is public and GitHub Pages content is publicly accessible. Anyone with the URL may view or download photos, videos, and music files included in the site. Publish only media you are comfortable sharing publicly.
- The large popcorn GLB is 76 MB. It is below GitHub's 100 MB per-file hard block but above the 50 MB warning threshold.
- Album text saved in `localStorage` stays in the browser/device where it was entered. It is not automatically synchronized to another device.
