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

This is a runnable-intended baseline, not production-ready. Admin, resume files, email delivery, deployment and hardening are future work. Use fictional data. No real hiring decisions should rely on match scores.

## Application follow-ups

Sign in as a candidate, apply for a job, then open **Career tools → Application follow-ups**.
Choose **New follow-up**, select the application, and enter a next action and due date.
Use the priority filter to focus on urgent tasks. Completed items can be reopened.
The task list uses your device's local calendar date.

- Each application can hold up to 100 tasks, including completed ones.
- Withdrawing an application permanently deletes its tasks.
- Recruiters cannot access candidate tasks through the API. Notes are stored in SQLite in plain text. Avoid sensitive information.
- Export downloads a snapshot of the filtered open tasks as all-day calendar events. Titles and company names are included. Notes are excluded.
- If a second tab has changed the same task, copy any unsaved text before reloading.

The backend adds the task table and index at startup. Existing applications are preserved.
The API supports GET and POST at `/me/tasks` and PUT and DELETE at `/me/tasks/{task_id}`.
Updates require the latest version in the JSON body. Deletes require it in the query string.

## Running tests

From `backend`, install the test dependencies and run the API suite.

```sh
python -m pip install -r requirements-test.txt
python -m unittest discover -s tests -v
```

From `frontend`, use Node 22 to run the planner tests and build the web app.

```sh
npm ci
node --test tests/planner.test.js
npm run build
python -m http.server 5173 --bind 127.0.0.1 --directory dist
```

Keep that server running. From a second terminal in `frontend`, run the browser suite with mocked API responses.

```sh
python -m pip install playwright
python -m playwright install chromium
python -m unittest discover -s e2e -v
```
