# Frontend deployment — client/

This directory (`client/`) contains the static frontend for E-Hospital (HTML, CSS, JS). The frontend is ready to be deployed as static files.

Recommended quick deployment options:

- Netlify
  - Drag & drop the `client/` folder to the Netlify dashboard, or connect your GitHub repo and set the publish directory to `client`.
  - `netlify.toml` is included to set the publish directory.

- Vercel
  - Import the repo and set the root directory to `client` (no build step required).

- GitHub Pages
  - A GitHub Action is included which will deploy the contents of `client/` to GitHub Pages using `peaceiris/actions-gh-pages` on pushes to `main`.

Notes and recommendations
- If you have any server-side environment variables, keep them in the server and never commit `.env` to the repository. The repo currently contains a server `.env` (sensitive) — rotate those credentials now if they are real.
- For performance, consider minifying `client/js/*.js` and `client/css/*.css` and enabling caching headers on your hosting provider.

If you want, I can add a small build step (minify + fingerprint assets) using a simple npm script and terser/clean-css. Say "add build step" and I will implement it.
