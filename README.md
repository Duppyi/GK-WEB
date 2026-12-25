# GK Language Academy

Official website and role-based Admin Portal for **GK Language Academy** — *Your Bridge to the World.*  
Established 2025 · Oborra, Bale, Oromia, Ethiopia

## What Is Included

- **11 public pages** using hash routing (`#home`, `#about`, `#vision`, `#courses`, `#team`, `#history`, `#events`, `#gallery`, `#testimonials`, `#faq`, `#contact`) — works cleanly on GitHub Pages without server-side rewrites.
- **Official logo & branding** stored under `public/assets/aistudio/` and mirrored in `GK-LANGUAGE-ACADEMY-ASSETS/BRANDING/official-logo.jpg`.
- **Firebase Cloud Firestore & Google Auth** (`firebase-applet-config.json` + `firestore.rules`) powering the live Admin Portal (`#admin`).
- **GitHub Pages workflow** ready at `.github/workflows/deploy.yml`.

## Local Development

```bash
npm install
npm run dev
```

Build and type-check locally:

```bash
npm run lint
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. **Push this project to GitHub**
   - In AI Studio, click the **GitHub** button to connect and push directly to a new or existing repository on the `main` branch (or push manually with `git init`, `git add .`, `git commit -m "Initial commit"`, `git remote add origin <repo-url>`, and `git push -u origin main`).
2. **Enable GitHub Pages**
   - Open your repository on GitHub → **Settings → Pages**.
   - Under **Build and deployment → Source**, choose **GitHub Actions**.
3. **Run the deployment**
   - Pushing to `main` automatically runs `.github/workflows/deploy.yml` (type-check, Vite build, and deploy to GitHub Pages). You can also trigger it manually under the **Actions** tab → **Deploy GK Language Academy to GitHub Pages → Run workflow**.
4. **Authorize your domain in Firebase Authentication**
   - Open the Firebase Console for project `airy-nucleus-33x0l` → **Authentication → Settings → Authorized domains**.
   - Add your GitHub Pages domain (e.g., `<your-username>.github.io`) and any custom domain you attach so **Sign in with Google** works in the Admin Portal.
5. **(Optional) Attach a custom domain**
   - In GitHub → **Settings → Pages → Custom domain**, enter your domain and follow GitHub's DNS (`A` / `CNAME`) instructions, then enable **Enforce HTTPS**.
   - Add the custom domain to Firebase Authorized domains as well.
6. **Initialize data (first visit)**
   - Visit `<your-site-url>/#admin`, sign in with an owner Google account (`eyobdegefaw1424@gmail.com` or `gklanguages1st@gmail.com`), and click **Initialize Firestore Data** if Firestore has not been seeded yet.
