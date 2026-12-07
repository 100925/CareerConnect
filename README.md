# CareerConnect
Local full-stack job portal baseline for a three-person team. Candidate and recruiter accounts, job posting/search, applications, status/interview updates, bookmarks, skills matching and optional Gemini career coaching.

## Windows VS Code setup
Open the root folder. Terminal 1:
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload
```
Terminal 2:
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 and API docs http://127.0.0.1:8000/docs. Register a recruiter, post a job with comma-separated skills, log out, register a candidate, save skills, apply, bookmark and check recommendations. Log back in as recruiter to update application status.

Optional Gemini: before starting backend set `$env:GEMINI_API_KEY="your-key"` in PowerShell. Never commit keys. Without key, coaching uses a static local fallback and matching uses deterministic skill overlap, not generative AI. Do not enter sensitive personal information in coaching.

This is a runnable-intended baseline, not production-ready. Admin, resume files, email delivery, automated tests, deployment and hardening are future work. Use fictional data. No real hiring decisions should rely on match scores.
