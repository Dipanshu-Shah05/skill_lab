# Ticket Triage Assistant

A beginner-friendly customer support ticket triage app for a lab exam. Enter one customer message or upload a CSV. The app assigns a category, priority, sentiment, and support team, suggests a first reply, saves the result in SQLite, and shows a searchable dashboard.

## Features

- Triage one ticket or process a CSV with up to 500 data rows.
- Review the suggested category, priority, sentiment, assigned team, and empathetic first reply.
- Copy the reply or edit a draft in the current view. Editing a draft does not change the saved ticket.
- Search tickets and combine category, priority, sentiment, and team filters.
- View category and priority charts, plus ticket, high-priority, and attention counts.
- Run locally without an LLM key or an internet connection. The page uses local CSS charts and system font fallbacks.

## How it works

The browser interface is plain HTML, CSS, and JavaScript. It sends requests to the FastAPI backend. The backend validates ticket text with Pydantic, classifies it with readable keyword rules, and stores the result using Python's built-in SQLite support. The dashboard reads the saved records through API endpoints. The SQLite file is created automatically at `backend/tickets.db` the first time the app starts.

The interface labels its results **Local demo mode**. The classifier is rule-based; it does not call an AI model or claim that a human action has already happened. The suggested reply asks for useful details and avoids claiming that a case is fixed.

## Priority meanings and rules

| Priority | Meaning | Demo rule |
|---|---|---|
| P1 | Critical service or security impact | Phrases that indicate a broad outage, fraudulent charges, a compromised account, or a data breach |
| P2 | Urgent or significant impact | Phrases such as “charged twice,” “locked out,” “cannot access,” or “crashes every time” |
| P3 | Normal issue | The default for a specific issue without a stronger urgency signal |
| P4 | Low urgency or general question | How-to, information, or feature-request phrases, when no P1 or P2 rule applies |

Category rules look for common words about account access, billing, and software problems, then use `Other` as a fallback. Sentiment uses short lists of angry, frustrated, and positive phrases, then defaults to `Neutral`. Each category maps to one team: Billing → Payments Team; Bug report → Technical Support Team; Account → Account Support Team; Other → General Support Team. The rules are intentionally small so they are easy to explain and change in `backend/classifier.py`.

The rules are a demonstration, not a production classifier. For example, the same phrase can mean different things in different contexts, and keyword rules do not understand nuance.

## Requirements and setup (Windows PowerShell)

Prerequisites: Python 3.10 or newer and an internet connection for the one-time package installation.

```powershell
cd C:\skillLab
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python -m uvicorn backend.main:app --reload
```

Open <http://127.0.0.1:8000> in a browser. Keep the terminal open while using the app. Stop the server with `Ctrl+C`.

If PowerShell blocks virtual environment activation, run the same commands without activating it:

```powershell
cd C:\skillLab
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```

FastAPI's interactive API page is at <http://127.0.0.1:8000/docs>.

## CSV format

Upload a UTF-8 CSV with a header called `ticket_text` or `message`. Each data row should have one ticket message. The message is trimmed, must not be blank, and is limited to 2,500 characters. Invalid rows are listed in the response; valid rows in the same file are still saved. Uploads are limited to 2 MB and 500 data rows.

`data/sample_tickets.csv` contains 36 varied demo messages. The dashboard also links to this file for download.

## Evaluation

Run the default classifier against the separate 20-ticket labeled set:

```powershell
python -m backend.evaluate
```

Measured result for the included evaluation file:

| Field | Agreement |
|---|---:|
| Category | 20/20 (100.0%) |
| Priority | 20/20 (100.0%) |
| Sentiment | 20/20 (100.0%) |
| Team | 20/20 (100.0%) |
| Overall | 80/80 (100.0%) |

These numbers describe agreement with the 20 labels included in `data/evaluation_tickets.csv`. The examples are a small, curated demo set; this result does not establish real-world accuracy. The expected labels are stored separately from the classifier output.

## Main files and exam walkthrough

- `backend/main.py` defines the FastAPI routes for single tickets, CSV upload, saved ticket search, dashboard counts, and static files.
- `backend/schemas.py` defines and validates the input and output fields.
- `backend/classifier.py` contains the local category, priority, sentiment, team, and reply rules.
- `backend/database.py` creates the SQLite table and saves or reads ticket rows.
- `frontend/index.html`, `frontend/style.css`, and `frontend/script.js` make up the browser dashboard.
- `data/sample_tickets.csv` provides demo input; `data/evaluation_tickets.csv` provides separate expected labels.
- `backend/evaluate.py` compares the four classifier fields with the labeled examples and prints measured agreement.

End-to-end, the browser sends a ticket message to `/api/triage`. Pydantic checks the text, the classifier creates the structured result, and SQLite saves it with a timestamp. The browser then refreshes the queue and dashboard. The CSV endpoint repeats that flow for each valid row and reports invalid rows without stopping the rest of the upload.

There is no LLM provider or API key setting in this version. All results come from the local demo rules, so no `.env` file or secret is needed.
