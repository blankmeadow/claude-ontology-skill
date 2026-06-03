# Template: Term And Assertion Extraction (Step 3)

## Purpose

Extract terms and claims without forcing them into the final model too early.

| Category | Extracted items | Evidence |
|---|---|---|
| Nouns / concepts | ___________ | source:_____ |
| Verbs / relations | ___________ | source:_____ |
| Adjectives / properties | ___________ | source:_____ |
| States | ___________ | source:_____ |
| Rules | ___________ | source:_____ |
| Examples | ___________ | source:_____ |

## Assertion Skeleton

```json
{
  "id": "assertion:example",
  "statement": "Extracted claim goes here.",
  "status": "candidate",
  "confidence": 0.6,
  "evidence": [
    {
      "sourceId": "source:example",
      "extractionType": "explicit",
      "confidence": 0.6,
      "locator": "section or symbol"
    }
  ]
}
```

## Evidence

Attach evidence immediately. Prefer short locators over long copied passages.

## Review Checklist

- [ ] Claims are extracted before being normalized.
- [ ] Uncertain claims use `status: "candidate"`.
- [ ] Evidence includes `sourceId`, `extractionType`, and numeric `confidence`.
- [ ] Claims that do not fit concepts, properties, relations, or constraints remain in `assertions`.
