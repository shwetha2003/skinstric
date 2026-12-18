# Skinstric

**Shwetha Rajan · Frontend internship project**

[Live website](https://skinstric-shwetha.vercel.app/) · [Sample mode](https://skinstric-shwetha.vercel.app/#demo) · [Review walkthrough](Skinstric-Review.pdf) · [EOD reports](https://docs.google.com/document/d/1MK8AvP6LsMVfUyd6aLu0UDpZTAFiOD33nrabgXrlmPw/edit)

## Review in two minutes

1. Choose **Take Test**. Try a number to check validation, then enter a name and location.
2. Upload a JPG, PNG or WebP up to 15 MB, or grant camera permission and take a photo. Review or retake before submitting.
3. Open **Demographics**. Switch between Race, Age and Sex. Scores appear in descending order with two decimal places. Select a row to update the summary and chart, then use Reset or Confirm.

Use sample mode to review the flow without uploading any personal information. The live API returns simulated values.

## Local setup

React and Vite implementation of the three-phase internship brief. Use Node 22.12+ and run `npm ci`, then `npm run dev`. For production run `npm run build` and serve dist over HTTPS. In Vercel import the repository with the Vite preset, output directory dist.

## Data flow

The default build sends name and location to skinstricPhaseOne when the second form is submitted. The photo is resized to at most 1280px on its longest edge, then submitted as a JPEG data URL to skinstricPhaseTwo only after review. Scores are randomized by the service. Corrections are session-only. Use Enter code → DEMO or append #demo to run with fixed offline fixtures. Remove the hash and reload for live mode. Use only images you have permission to submit.

## Browser checks

After building, run `python -m http.server 8271 -d dist` in one terminal. In another, install Python Playwright with `python -m pip install playwright` and run `CHROME=/path/to/chromium python smoke.py`. The test intercepts both API routes. It checks invalid input, payloads, gallery upload, virtual selfie and retake, score selection and confirmation at three widths.

The deployed app was checked in Chromium at 390, 768 and 1440 px using live API responses, test images and a virtual camera. Physical phone testing and a full visual comparison remain open. The Vercel deployment is a manual production upload.

## Design scope

The four diamonds follow the internship design. Demographics uses API data in live mode. Cosmetic Concerns is a labeled, interactive example from the design. Skin Type Details and Weather are inactive because the internship API supplies neither dataset. The interface uses a system sans-serif fallback for Roobert TRIAL.
