# Template: Extraction Scoping (Step 1)

## Purpose

Define what the ontology extraction must cover before reading deeply.

| Field | Value |
|---|---|
| Domain | ___________ |
| Extraction purpose | ___________ |
| Intended consumers | ___________ |
| Granularity | business concepts / technical objects / fields / workflows / mixed |

## Competency Questions

| # | Question | Expected ontology support |
|---|---|---|
| 1 | ___________ | concept / property / relation / constraint |
| 2 | ___________ | concept / property / relation / constraint |
| 3 | ___________ | concept / property / relation / constraint |

## Scope Boundaries

| Boundary | Notes |
|---|---|
| In scope | ___________ |
| Out of scope | ___________ |
| Assumptions | ___________ |

## Evidence

```json
{
  "sourceId": "source:example",
  "extractionType": "explicit",
  "confidence": 0.8,
  "locator": "section or path"
}
```

## Review Checklist

- [ ] Domain and extraction purpose are clear.
- [ ] Competency questions are answerable from the planned ontology JSON.
- [ ] Out-of-scope areas are explicit.
- [ ] Ambiguous scope items are queued in `reviewQueue`.
