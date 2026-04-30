# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Run dev server (http://localhost:5000)
python app.py

# Production server (used by Railway via Procfile)
gunicorn app:app --bind 0.0.0.0:$PORT
```

No test suite or linter is configured.

## Environment

Requires a `.env` file with:
```
ANTHROPIC_API_KEY=sk-ant-...
```

The app checks for this at startup and returns a 500 error on `/api/tailor` and `/api/analyze` if it's missing.

## Architecture

**Backend (`app.py`)** — single-file Flask app with three routes:
- `GET /` → serves `frontend/index.html` via `send_from_directory`
- `POST /api/tailor` → calls `tailor_resume()`, returns adapted CV text
- `POST /api/analyze` → calls `analyze_match()`, returns match percentage + skills gap

Both AI functions call Claude (`claude-sonnet-4-20250514`) directly via the Anthropic SDK with no streaming — responses are synchronous and can take several seconds.

**Frontend (`frontend/index.html`)** — single self-contained file with all CSS and JS inline. There are no separate JS files or build steps. State lives in four module-level variables (`jobText`, `resumeText`, `tailoredText`, `analysisText`). View switching works by toggling `.hidden` on four `<textarea>` elements — it is not a multi-page app and there is no routing.

**Data flow:**
1. User fills "תיאור משרה" (job) and "קורות חיים" (resume) textareas
2. Clicking "התאם" → `POST /api/tailor` → Claude rewrites resume → stored in `tailoredText`
3. Clicking "נתח" → `POST /api/analyze` → Claude returns analysis → stored in `analysisText`
4. Results are cached in JS variables; clicking the same tab again shows cached result without re-calling the API

**AI prompt design:** Both prompts are Hebrew. The tailor prompt explicitly instructs Claude not to fabricate experience — only rephrase and reprioritize existing content. The analysis prompt asks Claude to act as an HR expert and return a match percentage + skills present/missing.

## Future Direction (SpaceCV v2)

The project is being rebuilt with:
- **Frontend**: React + Next.js + Framer Motion
- **AI**: Gemini API (content rewriting) + Claude (logic/guidance)
- **Output**: Google Docs API (editable files in user's Drive)
- **Features**: Kanban job tracker, interview prep panel, user profiles

When working on v2, keep the current `app.py` intact until the new backend is ready.
