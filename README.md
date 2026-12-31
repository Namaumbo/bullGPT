# BullGPT

BullGPT is a local web app that analyses screenshots of trading charts. You upload an image, Claude reads it, and the app returns a structured technical analysis that you can save, review and mark as right or wrong later.

> **Disclaimer:** BullGPT is for learning and research. Its output is AI-generated, can be wrong, and is not financial advice. The probabilities are the model's estimates and have not been backtested.

## Features

- **Chart analysis:** upload a JPG, PNG or WebP screenshot, with an optional asset name and timeframe. Each result includes:
  - overall trend (bullish, bearish or sideways)
  - bullish and bearish scenarios, each with a probability and target
  - support and resistance levels, RSI, Fibonacci levels and key zones
  - a short summary
- **History:** browse past analyses and reopen any of them with the original image.
- **Outcome tracking:** mark a prediction correct or wrong, with optional notes.
- **Dashboard:** see total analyses, win rate, trend distribution and recent activity.
- **Trader profile:** set your trading style and experience level, which are added to the prompt once a style is known.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite 5, Tailwind CSS, React Router, Recharts |
| Backend | FastAPI, SQLAlchemy, Uvicorn |
| Database | SQLite |
| AI | Anthropic API (`claude-sonnet-4-6`) |

## Getting started

### Requirements

- Python 3.10 or later (3.13 is used in development)
- Node.js 18, or 20 and later, with npm
- An [Anthropic API key](https://console.anthropic.com/). Each analysis makes one billed API call.

### 1. Add your API key

From the project root:

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and set your key:

```
ANTHROPIC_API_KEY=your_api_key_here
```

### 2. Start the app

On Linux or macOS:

```bash
./start.sh
```

The script creates the Python virtual environment, installs dependencies and starts both servers. Press `Ctrl+C` to stop them.

| Service | URL |
| --- | --- |
| App | http://localhost:5173 |
| API | http://localhost:8000 |
| Interactive API docs | http://localhost:8000/docs |

### Manual start

Run each server in its own terminal.

Backend:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8000 --reload
```

On Windows, activate the environment with `venv\Scripts\activate`.

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Start the backend from inside `backend/`. The database and uploads paths are relative to the folder you run it from.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/analysis/upload` | Analyse a chart. Multipart form: `file`, optional `asset` and `timeframe` |
| `GET` | `/analysis/{id}` | Get one full analysis |
| `PATCH` | `/analysis/{id}/outcome` | Record a result. Query parameters: `outcome`, `was_correct`, optional `notes` |
| `GET` | `/trades/history` | List analyses, newest first. Query parameters: `skip`, `limit` (default 50) |
| `GET` | `/trades/stats` | Totals, win rate and trend distribution |
| `GET` | `/profile/` | Get the trader profile |
| `PATCH` | `/profile/` | Update the trader profile |
| `GET` | `/health` | Health check |

Example:

```bash
curl -X POST http://localhost:8000/analysis/upload \
  -F "file=@chart.png" \
  -F "asset=EUR/USD" \
  -F "timeframe=4H"
```

## Project structure

```
bullGPT/
├── start.sh                    Starts both servers
├── backend/
│   ├── main.py                 FastAPI app, CORS and routers
│   ├── database.py             SQLite connection
│   ├── models.py               Analysis and UserProfile tables
│   ├── routes/                 analysis, trades and profile endpoints
│   ├── services/
│   │   └── claude_service.py   Prompt, model choice and Claude API call
│   ├── uploads/                Uploaded charts (created at runtime)
│   └── bullgpt.db              Database (created at runtime)
└── frontend/
    ├── vite.config.js          Dev server and API proxy
    └── src/
        ├── api.js              API client
        ├── pages/              Dashboard, Analysis, History, Profile
        └── components/         Navbar, StatCard, AnalysisResult
```

To change the model or the prompt, edit `backend/services/claude_service.py`.

## Data and privacy

- Analyses, your profile and uploaded images are stored locally in `backend/bullgpt.db` and `backend/uploads/`.
- Each uploaded chart is sent to the Anthropic API for analysis. Crop out account numbers, balances and other personal details first.
- Never commit `backend/.env`, `backend/bullgpt.db` or `backend/uploads/`.
- The app has no login and supports a single user. `start.sh` binds the API to `0.0.0.0`, so other devices on your network may be able to reach it. For local access only, change the host to `127.0.0.1`.

## Known limitations

- Refreshing the browser on `/analysis` or `/profile` in development shows an API response, because the Vite proxy forwards those paths to the backend. Open http://localhost:5173 and use the navigation bar.
- `npm run build` creates a frontend bundle, but production hosting is not set up. The host would need to route API requests to the backend.
- Preferred assets and timeframes are saved in the profile but are not yet used in the analysis prompt.
- The "AI Adaptation Status" bar only counts analyses. The model does not learn from recorded outcomes.
- There are no automated tests.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `backend/.env not found` | Complete step 1 above. |
| `Analysis failed` | Read the error detail shown in the app. Common causes are an invalid API key, no API credit or no internet connection. |
| Pages load but show no data | Check that the backend is running at http://localhost:8000/health. |
| Port 8000 or 5173 is in use | Stop the other process. If you change the backend port, also update `frontend/vite.config.js`. If you change the frontend port, the app still works through the proxy. |
