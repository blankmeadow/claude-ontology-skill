# Template: Concept Normalization (Step 4)

## Purpose

Choose canonical concepts while preserving aliases and duplicate candidates.

| Concept id | label | aliases | hidden labels | duplicate candidates | relation |
|---|---|---|---|---|---|
| concept:_____ | _____ | _____ | _____ | _____ | is_a / maps_to / related_to |

## Concept Skeleton

```json
{
  "id": "concept:example",
  "label": "Example",
  "type": "entity",
  "definition": "Canonical concept definition.",
  "aliases": ["Legacy name", "Abbreviation"],
  "status": "supported",
  "confidence": 0.85,
  "evidence": [
    {
      "sourceId": "source:example",
      "extractionType": "explicit",
      "confidence": 0.85,
      "locator": "glossary"
    }
  ]
}
```

## Evidence

Use evidence to justify merges. If two terms may or may not be aliases, keep both candidates and add a `reviewQueue` item.

## Review Checklist

- [ ] Canonical labels are stable and readable.
- [ ] Aliases are preserved instead of modeled as duplicate concepts.
- [ ] Near-duplicates are either merged with evidence or queued for review.
- [ ] `is_a` is used only when every child instance is also a parent instance.
