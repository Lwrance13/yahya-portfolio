# yahya-portfolio

Animated personal portfolio of Muh. Yahya Al-Qadri: dark red theme, built with plain HTML/CSS/JS, GSAP + ScrollTrigger and Lenis smooth scroll.

Live: https://yahya-portfolio-ten.vercel.app (mirror: https://lwrance13.github.io/yahya-portfolio/)

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Structure

- `index.html`: page content (hero, featured projects, all-projects list with filters, certificates with viewer, education & skills, work process, contact with interactive ID-card lanyard)
- `css/style.css`: styles and responsive layout
- `js/main.js`: preloader, scroll/hover animations, custom cursor
- `js/vendor/`: GSAP, ScrollTrigger and Lenis (vendored)
- `assets/`: photo cutout, project screenshots, favicon

## Deploy

Pushing to `main` deploys to Vercel through `.github/workflows/vercel.yml`. It needs the repository secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`; without `VERCEL_TOKEN` the job is skipped. Manual deploy: `vercel deploy --prod`.
