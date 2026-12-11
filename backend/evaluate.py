"""Compare the demo classifier with the separate labeled evaluation CSV."""

import csv
from collections import Counter
from pathlib import Path

from .classifier import classify_ticket


PROJECT_DIR = Path(__file__).resolve().parent.parent
EVALUATION_FILE = PROJECT_DIR / "data" / "evaluation_tickets.csv"
FIELDS = ("category", "priority", "sentiment", "team")


def evaluate() -> dict[str, tuple[int, int]]:
    totals: Counter[str] = Counter()
    correct: Counter[str] = Counter()
    with EVALUATION_FILE.open(encoding="utf-8-sig", newline="") as source:
        for row in csv.DictReader(source):
            result = classify_ticket(row["ticket_text"])
            for field in FIELDS:
                totals[field] += 1
                if getattr(result, field) == row["expected_" + field]:
                    correct[field] += 1
    return {field: (correct[field], totals[field]) for field in FIELDS}


if __name__ == "__main__":
    results = evaluate()
    print("Demo classifier agreement on the included labeled examples:")
    for field, (correct, total) in results.items():
        percentage = 100 * correct / total if total else 0
        print(f"{field.title():<12} {correct}/{total} ({percentage:.1f}%)")
    total_correct = sum(pair[0] for pair in results.values())
    total_predictions = sum(pair[1] for pair in results.values())
    print(f"Overall      {total_correct}/{total_predictions} ({100 * total_correct / total_predictions:.1f}%)")
