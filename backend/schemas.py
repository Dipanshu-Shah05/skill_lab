"""Validated request and classifier result models."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


Category = Literal["Billing", "Bug report", "Account", "Other"]
Priority = Literal["P1", "P2", "P3", "P4"]
Sentiment = Literal["Angry", "Frustrated", "Neutral", "Satisfied"]
Team = Literal[
    "Payments Team",
    "Technical Support Team",
    "Account Support Team",
    "General Support Team",
]


class TicketCreate(BaseModel):
    """Ticket text accepted by the single-ticket and CSV workflows."""

    model_config = ConfigDict(str_strip_whitespace=True)

    ticket_text: str = Field(min_length=1, max_length=2500)

    @field_validator("ticket_text")
    @classmethod
    def reject_blank_text(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Ticket text cannot be blank.")
        return value.strip()


class TicketClassification(BaseModel):
    """Structured output from the local rules-based classifier."""

    category: Category
    priority: Priority
    sentiment: Sentiment
    team: Team
    reply: str = Field(min_length=1, max_length=700)


class TicketRecord(TicketClassification):
    """A saved ticket as returned by the API."""

    id: int
    ticket_text: str
    created_at: str


class DashboardData(BaseModel):
    total: int
    by_category: dict[str, int]
    by_priority: dict[str, int]
    by_sentiment: dict[str, int]
    by_team: dict[str, int]

