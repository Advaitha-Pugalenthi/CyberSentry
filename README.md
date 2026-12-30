# CyberSentry AI

CyberSentry is a learning project with a React dashboard, a FastAPI service, and a supervised machine-learning pipeline. The dashboard can keep its sample overview values; account and CSV-analysis actions use the API.

## Project layout

- `frontend/` — React and Vite web app.
- `backend/` — FastAPI routes, SQLite account storage, and Python dependencies.
- `ml/` — CSV preparation, model training, and prediction code.
- `dataset/` — labeled training CSV location. The included CSV contains only a header template, not training examples.

## Start the API

From the project root, create and activate a Python environment, then install the backend packages:

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/Activate.ps1
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload
```

The API runs at `http://127.0.0.1:8000`. Its interactive API page is at `/docs`. The default CORS list permits Vite at `localhost:5173` and `127.0.0.1:5173`. Set `CYBERSENTRY_CORS_ORIGINS` to a comma-separated list when your frontend uses a different address.

## Start the website

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend uses `http://127.0.0.1:8000` by default. To change it, create `frontend/.env.local` with `VITE_API_URL=http://127.0.0.1:8000` and restart Vite.

## Train the model

Put real labeled network events in `dataset/network_data.csv`. The CSV must have feature columns and a `label` column. Add at least two rows for every class so the training and evaluation splits can each contain examples from every class. Then run this from the project root:

```powershell
backend/.venv/Scripts/python.exe -m ml.train_model
```

The script evaluates a held-out part of the data and writes `ml/saved_model.pkl`. The generated model is ignored by Git because it is a local binary artifact. A header-only CSV cannot train a model. You can choose another target column or data file with `--target` and `--data`.

## API routes

- `GET /` and `GET /api/health` — service status.
- `POST /api/auth/register` — create an account and return a bearer token.
- `POST /api/auth/login` — check a password and return a bearer token.
- `GET /api/auth/me` — return the signed-in account.
- `POST /api/detection/analyze` — analyze an uploaded CSV using the trained model. Send the token as `Authorization: Bearer <token>`.

SQLite account data is stored under `backend/data/`. For local learning, the API uses a development signing-key fallback. Set a long random `CYBERSENTRY_SECRET_KEY` before deploying anywhere; also use HTTPS and a deployment-specific CORS allowlist. This project is not a production security-monitoring service yet.
