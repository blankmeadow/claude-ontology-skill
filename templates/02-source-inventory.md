# Template: Source Inventory (Step 2)

## Purpose

Register every input before extracting concepts or claims.

| sourceId | type | location | version | trustPriority | notes |
|---|---|---|---|---|---|
| source:_____ | document / code / schema / api_spec / database / sample_data / conversation / other | _____ | _____ | high / medium / low | _____ |

## Ontology JSON Source Skeleton

```json
{
  "id": "source:example",
  "type": "document",
  "path": "docs/example.md",
  "name": "Example Source",
  "description": "Version, trust priority, and reliability notes."
}
```

## Evidence

Use `sourceId` from this inventory on every extracted item.

```json
{
  "sourceId": "source:example",
  "extractionType": "explicit",
  "confidence": 0.9,
  "locator": "heading, line, symbol, endpoint, or section"
}
```

## Review Checklist

- [ ] Every input has a stable `sourceId`.
- [ ] Source `type` uses a schema-supported enum value.
- [ ] Location is specific enough for review.
- [ ] Authority, freshness, or trust notes are recorded when relevant.
