# Template: Ontology JSON Review (Step 6-7)

## Purpose

Review the final ontology JSON before returning it.

## Top-Level Checklist

| Field | Present | Notes |
|---|---|---|
| metadata | yes / no | ontologyId, title, version, generatedAt |
| sources | yes / no | at least one source |
| competencyQuestions | yes / no | may be empty |
| concepts | yes / no | canonical concepts |
| properties | yes / no | intrinsic attributes |
| relations | yes / no | directed semantic links |
| constraints | yes / no | rules |
| assertions | yes / no | unresolved extracted claims |
| conflicts | yes / no | unresolved contradictions |
| reviewQueue | yes / no | human judgment items |

## Review Item Skeleton

```json
{
  "id": "review:example",
  "reason": "ambiguous_relation",
  "question": "Should this link be belongs_to or related_to?",
  "target": "relation:example",
  "resolutionStatus": "needs_review",
  "severity": "warning",
  "confidence": 0.5,
  "evidence": [
    {
      "sourceId": "source:example",
      "extractionType": "inferred",
      "confidence": 0.5,
      "locator": "section or symbol"
    }
  ]
}
```

## Confidence And Status Review

- [ ] `confidence` values are numeric from `0` to `1`.
- [ ] Model item `status` values are `candidate`, `supported`, `verified`, `rejected`, or `deprecated`.
- [ ] Conflict and review `resolutionStatus` values are `needs_review`, `resolved`, `accepted`, `rejected`, or `deferred`.

## Conflict Review

- [ ] Contradictions are preserved in `conflicts`.
- [ ] Each conflict has at least two candidates.
- [ ] Important unresolved conflicts are also represented in `reviewQueue`.

## Schema Validation Commands

```bash
python3 -m json.tool ontology.json >/dev/null
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d ontology.json
```

## Review Checklist

- [ ] Required top-level arrays are present.
- [ ] Every evidence item includes `sourceId`, `extractionType`, and numeric `confidence`.
- [ ] Id prefixes match object type.
- [ ] Relation endpoints reference stable ids.
- [ ] The ontology JSON validates against `schemas/ontology.schema.json`.
