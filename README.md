# APK2EXE Converter

Modern web app that packages Android APK files into a Windows-ready launcher package.

> **Important**  
> This tool does **not** rewrite an APK into a native Windows executable.  
> It produces a package containing the original APK + a Windows launcher + documentation.  
> An Android runtime on Windows (ApkStart, win.apk, emulator…) is still required.

## Features

- Dark modern UI (React + TypeScript + Tailwind)
- Drag & drop APK upload
- Automatic APK validation
- Multi-step conversion progress
- Secure file handling
- Downloadable Windows package (ZIP)

## Project structure

```
apk2exe/
├── frontend/          # React + Vite + TypeScript + Tailwind
├── backend/           # FastAPI (Python)
├── .gitignore
└── README.md
```

## Local development

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:5173

## Environment variables

### Backend (`.env`)
| Variable | Default | Description |
|----------|---------|-------------|
| `MAX_UPLOAD_SIZE_MB` | 150 | Max APK size in MB |
| `UPLOAD_DIR` | /tmp/apk2exe/uploads | Temp upload folder |
| `OUTPUT_DIR` | /tmp/apk2exe/outputs | Generated packages folder |
| `CORS_ORIGINS` | * | Allowed frontend origins |

### Frontend (`.env.local`)
| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend URL (empty in local dev, full URL in production) |

## Deploy on GitHub + free backend

### Backend → Render (free)
1. Go to https://render.com → New → Web Service
2. Connect this repo, Root Directory = `backend`
3. Build: `pip install -r requirements.txt`
4. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Frontend → GitHub Pages
1. Settings → Pages → Source: GitHub Actions
2. Add Actions variable `VITE_API_URL` = your Render URL
3. The workflow deploys automatically on push to main

Site: https://Open2Trace.github.io/apk2exe/

## License

MIT
