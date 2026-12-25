# AI Academy · React-only edition

A browser-only AI learning academy built with React and Vite. No account, API server, Docker, or database is required. Lessons, progress, scores, activity, and profile name are stored in this browser using local storage.

## Run it

1. Install Node.js 20 or newer.
2. Open a terminal in the `frontend` folder.
3. Run `npm install`.
4. Run `npm run dev` and open the local URL shown in the terminal.

To make a production build, run `npm run build`. The ready-to-host static files are written to `frontend/dist`.

## Learning behavior

- The first topic is open at the start. Completing each assessment with 80% or higher unlocks the next topic.
- Lesson completion opens practice. Passing practice opens the assessment.
- Assessment retries are unlimited. Scores, best/latest results, activity, study time, and topic progress persist in this browser.
- The profile name can be changed in Settings. Use the browser's site data controls to clear all saved academy data.
- Code runs in the browser through Pyodide loaded from jsDelivr on the first run. Internet access is needed to load that runtime; lesson and assessment content works offline after the site itself has loaded.
- The tutor provides topic-based hints from the included lesson content. It does not call a remote AI model.

This is a single-browser learning demo. Local storage is not synchronized across browsers or devices and is not a secure user database.
