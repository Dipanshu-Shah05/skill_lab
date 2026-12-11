"""FastAPI application for the Ticket Triage Assistant."""

import csv
import io
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import ValidationError

from .classifier import classify_ticket
from .database import get_dashboard_counts, initialize_database, list_tickets, save_ticket
from .schemas import DashboardData, TicketCreate, TicketRecord


PROJECT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = PROJECT_DIR / "frontend"
MAX_CSV_BYTES = 2 * 1024 * 1024
MAX_CSV_ROWS = 500


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(title="Ticket Triage Assistant", version="1.0.0", lifespan=lifespan)


@app.get("/", include_in_schema=False)
def home() -> FileResponse:
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "classifier": "Local demo rules"}


@app.post("/api/triage", response_model=TicketRecord)
def triage_ticket(ticket: TicketCreate) -> dict:
    result = classify_ticket(ticket.ticket_text)
    return save_ticket(ticket.ticket_text, result.model_dump())


@app.post("/api/upload-csv")
async def upload_csv(file: Annotated[UploadFile, File(...)]) -> dict:
    if not file.filename or Path(file.filename).suffix.lower() != ".csv":
        raise HTTPException(status_code=400, detail="Choose a .csv file.")
    contents = await file.read(MAX_CSV_BYTES + 1)
    if len(contents) > MAX_CSV_BYTES:
        raise HTTPException(status_code=413, detail="CSV files must be 2 MB or smaller.")
    try:
        decoded = contents.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(decoded))
    except (UnicodeDecodeError, csv.Error) as error:
        raise HTTPException(status_code=400, detail=f"Could not read this CSV: {error}") from error

    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="CSV needs a header row and a ticket_text or message column.")
    field_map = {name.strip().lower(): name for name in reader.fieldnames if name}
    text_column = field_map.get("ticket_text") or field_map.get("message")
    if not text_column:
        raise HTTPException(status_code=400, detail="Add a ticket_text or message column to the CSV.")

    saved: list[dict] = []
    errors: list[dict[str, str | int]] = []
    for row_number, row in enumerate(reader, start=2):
        if row_number > MAX_CSV_ROWS + 1:
            errors.append({"row": row_number, "error": f"Upload limit is {MAX_CSV_ROWS} data rows; remaining rows were skipped."})
            break
        raw_text = row.get(text_column)
        try:
            validated = TicketCreate(ticket_text=raw_text or "")
        except ValidationError as error:
            message = error.errors()[0].get("msg", "Invalid ticket text.")
            errors.append({"row": row_number, "error": message})
            continue
        result = classify_ticket(validated.ticket_text)
        saved.append(save_ticket(validated.ticket_text, result.model_dump()))

    return {"processed": len(saved), "errors": errors, "tickets": saved}


@app.get("/api/tickets", response_model=list[TicketRecord])
def tickets(
    q: str | None = Query(default=None, max_length=200),
    category: str | None = None,
    priority: str | None = None,
    sentiment: str | None = None,
    team: str | None = None,
    limit: int = Query(default=200, ge=1, le=500),
) -> list[dict]:
    return list_tickets(
        {"q": q, "category": category, "priority": priority, "sentiment": sentiment, "team": team},
        limit=limit,
    )


@app.get("/api/dashboard", response_model=DashboardData)
def dashboard() -> dict:
    return get_dashboard_counts()


app.mount("/data", StaticFiles(directory=PROJECT_DIR / "data"), name="data")
app.mount("/", StaticFiles(directory=FRONTEND_DIR), name="frontend")

