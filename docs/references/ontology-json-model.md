# Ontology JSON Model Reference

The ontology JSON model is the primary output of the `ontology` skill. It is validated by `schemas/ontology.schema.json`.

## Top-Level Object

```json
{
  "metadata": {},
  "sources": [],
  "competencyQuestions": [],
  "concepts": [],
  "properties": [],
  "relations": [],
  "constraints": [],
  "assertions": [],
  "conflicts": [],
  "reviewQueue": []
}
```

All top-level fields are required. Arrays may be empty except `sources`, which must contain at least one source.

## Id Rules

| Object | Prefix |
|---|---|
| concept | `concept:` |
| property | `property:` |
| relation | `relation:` |
| constraint | `constraint:` |
| assertion | `assertion:` |
| conflict | `conflict:` |
| review item | `review:` |
| source | `source:` |

## Field Semantics

### metadata

Required:

- `ontologyId`
- `title`
- `version`
- `generatedAt`

Optional:

- `description`

### sources

Each source requires:

- `id`
- `type`
- `path`
- `name`

Optional:

- `description`

Supported source types: `document`, `code`, `schema`, `api_spec`, `database`, `sample_data`, `conversation`, `other`.

### competencyQuestions

Competency questions describe what the ontology must answer. `answerableBy` can reference concepts, properties, relations, constraints, assertions, conflicts, or review items.

### concepts

Concepts represent domain entities, categories, roles, events, states, values, rules, and abstractions.

Required fields: `id`, `label`, `type`, `status`, `confidence`, `evidence`.

### properties

Properties describe intrinsic attributes. Required fields: `id`, `label`, `domain`, `range`, `status`, `confidence`, `evidence`.

### relations

Relations are directed semantic links. Required fields: `id`, `label`, `type`, `from`, `to`, `status`, `confidence`, `evidence`.

### constraints

Constraints describe rules over ontology objects. Required fields: `id`, `label`, `type`, `target`, `severity`, `status`, `confidence`, `evidence`.

### assertions

Assertions hold extracted claims that are not yet normalized into other object types.

### conflicts

Conflicts preserve competing claims. A conflict has at least two candidates and a `resolutionStatus`.

### reviewQueue

Review items capture low confidence, ambiguous relations, conflicts, missing definitions, inferred claims without direct evidence, possible duplicates, and custom human-review needs.

## Miniature Ontology

```json
{
  "metadata": {
    "ontologyId": "mini-membership",
    "title": "Mini Membership Ontology",
    "version": "0.1.0",
    "generatedAt": "2026-06-03T00:00:00Z",
    "description": "Small ontology example."
  },
  "sources": [
    {
      "id": "source:membership",
      "type": "document",
      "path": "membership.md",
      "name": "Membership Notes"
    }
  ],
  "competencyQuestions": [
    {
      "id": "cq:user-org",
      "question": "Can a user belong to an organization?",
      "answerableBy": ["relation:user-belongs-to-organization"]
    }
  ],
  "concepts": [
    {
      "id": "concept:user",
      "label": "User",
      "type": "entity",
      "aliases": ["Account"],
      "status": "supported",
      "confidence": 0.9,
      "evidence": [
        {
          "sourceId": "source:membership",
          "extractionType": "explicit",
          "confidence": 0.9,
          "locator": "paragraph 1"
        }
      ]
    },
    {
      "id": "concept:organization",
      "label": "Organization",
      "type": "entity",
      "status": "supported",
      "confidence": 0.9,
      "evidence": []
    }
  ],
  "properties": [],
  "relations": [
    {
      "id": "relation:user-belongs-to-organization",
      "label": "user belongs to organization",
      "type": "belongs_to",
      "from": "concept:user",
      "to": "concept:organization",
      "cardinality": "many_to_many",
      "status": "supported",
      "confidence": 0.85,
      "evidence": []
    }
  ],
  "constraints": [],
  "assertions": [],
  "conflicts": [],
  "reviewQueue": []
}
```

## Validation

```bash
python3 -m json.tool ontology.json >/dev/null
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d ontology.json
```
