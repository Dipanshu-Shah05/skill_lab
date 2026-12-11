"""Small, explainable offline classifier used for the exam demo."""

from .schemas import TicketClassification


def contains_any(text: str, phrases: tuple[str, ...]) -> bool:
    return any(phrase in text for phrase in phrases)


def classify_ticket(ticket_text: str) -> TicketClassification:
    """Classify text with transparent keyword and phrase rules."""
    text = ticket_text.lower()

    if contains_any(
        text,
        (
            "account", "login", "log in", "sign in", "sign-in", "password",
            "profile", "two-factor", "two factor", "2fa", "verification code",
            "locked out", "username", "email address",
        ),
    ):
        category = "Account"
    elif contains_any(
        text,
        (
            "billing", "bill", "invoice", "refund", "charge", "charged",
            "payment", "subscription", "plan", "card", "tax", "renewal",
        ),
    ):
        category = "Billing"
    elif contains_any(
        text,
        (
            "bug", "error", "crash", "crashes", "crashed", "broken", "not loading",
            "doesn't load", "does not load", "fails", "failed", "failure", "glitch",
            "technical", "checkout", "export date", "search box", "not returning", "sync",
            "loading", "loads correctly", "load correctly",
        ),
    ):
        category = "Bug report"
    else:
        category = "Other"

    # P1 means critical service/security impact; P2 means an urgent or
    # significant individual/team impact. Lower urgency defaults to P3.
    p1_phrases = (
        "service is down", "complete outage", "production outage", "outage",
        "all customers", "fraudulent charge", "fraudulent charges", "data breach",
        "hacked", "account compromised", "portal is offline", "portal offline",
        "cannot process any payments", "can't process any payments",
    )
    p2_phrases = (
        "charged twice", "double charged", "locked out", "cannot sign in",
        "can't sign in", "cannot log in", "can't log in", "cannot access",
        "can't access", "crashes every time", "crashes on every", "blocked",
        "refund is missing", "refund is still missing", "due today", "work stopped",
        "payments are failing", "urgent", "stopped working for my team",
    )
    p4_phrases = (
        "how do i", "how can i", "could you explain", "please explain", "what are",
        "what is", "when does", "would you add", "feature request", "suggestion",
        "support hours", "do you offer", "is there a way", "could you tell me",
        "can you tell me", "i would like to suggest", "i would like to request",
    )
    if contains_any(text, p1_phrases):
        priority = "P1"
    elif contains_any(text, p2_phrases):
        priority = "P2"
    elif contains_any(text, p4_phrases):
        priority = "P4"
    else:
        priority = "P3"

    angry_phrases = (
        "furious", "outraged", "unacceptable", "ridiculous", "scam", "terrible",
        "awful", "angry", "hate", "never again",
    )
    frustrated_phrases = (
        "frustrating", "frustrated", "annoying", "disappointed", "not happy",
        "still", "again", "keeps", "keep arriving", "delay", "late", "stuck",
    )
    satisfied_phrases = (
        "thank you", "thanks", "appreciate", "great", "excellent", "helpful",
        "works perfectly", "correctly now",
    )
    if contains_any(text, angry_phrases):
        sentiment = "Angry"
    elif contains_any(text, frustrated_phrases):
        sentiment = "Frustrated"
    elif contains_any(text, satisfied_phrases):
        sentiment = "Satisfied"
    else:
        sentiment = "Neutral"

    team_for_category = {
        "Billing": "Payments Team",
        "Bug report": "Technical Support Team",
        "Account": "Account Support Team",
        "Other": "General Support Team",
    }
    reply_by_category = {
        "Billing": "Thanks for contacting us about your billing concern. We understand this matters. Could you share any relevant invoice or transaction details so our payments team can review it?",
        "Bug report": "Thanks for reporting this. We understand the issue is getting in your way. Could you share the steps to reproduce it and the device or browser you are using?",
        "Account": "Thanks for reaching out about your account. We understand access is important. Could you share the email address on the account, without sending your password or verification code?",
        "Other": "Thanks for contacting us. We are happy to help. Could you share a little more detail about what you need so the right support teammate can assist?",
    }
    return TicketClassification(
        category=category,
        priority=priority,
        sentiment=sentiment,
        team=team_for_category[category],
        reply=reply_by_category[category],
    )
