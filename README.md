# Skinstric

React and Vite implementation of the three-phase internship brief. Use Node 22.12+ and run `npm ci`, then `npm run dev`. For production run `npm run build` and serve dist over HTTPS. In Vercel import the repository with the Vite preset, output directory dist.

## Data flow

The default build sends name and location to skinstricPhaseOne when the second form is submitted. The photo is resized to at most 1280px on its longest edge, then submitted as a JPEG data URL to skinstricPhaseTwo only after review. Scores are randomized by the service. Corrections are session-only. Use Enter code → DEMO or append #demo to run with fixed offline fixtures. Remove the hash and reload for live mode. Use only images you have permission to submit.

## Browser checks

After building, run `python -m http.server 8271 -d dist` in one terminal. In another, install Python Playwright with `python -m pip install playwright` and run `CHROME=/path/to/chromium python smoke.py`. The test intercepts both API routes. It checks invalid input, payloads, gallery upload, virtual selfie and retake, score selection and confirmation at three widths.

Before release, check live API responses, physical camera permissions, final Figma alignment and the deployed URL.

## Design scope

The four diamonds follow the internship design. Demographics uses API data in live mode. Cosmetic Concerns is a labeled, interactive example from the design. Skin Type Details and Weather are inactive because the internship API supplies neither dataset. The interface uses a system sans-serif fallback for Roobert TRIAL.
