# Complete Guide: Ontology Extraction

This guide explains how to use the `ontology` skill to extract domain ontologies from documents, code, schemas, API specs, sample data, and mixed project materials. The primary output is ontology JSON validated by `schemas/ontology.schema.json`.

## Conceptual Overview

Ontology extraction is the process of turning source material into an explicit model of concepts, properties, relations, constraints, assertions, conflicts, and review items.

The method preserves the useful structure of Stanford's 7-step ontology process while adapting it to extraction work:

- start with competency questions
- register sources before modeling
- extract terms and claims
- normalize aliases
- model relations and constraints
- attach evidence and confidence
- validate ontology JSON

TypeScript, database DDL, OpenAPI, GraphQL, and validation libraries can be inputs or downstream mappings. They are not the main artifact.

## When To Use

Use this skill when:

- source documents contain domain concepts and rules
- code or schemas imply entities, fields, states, and relations
- terminology is inconsistent across teams or files
- multiple sources disagree
- a knowledge graph or data catalog needs a reviewed conceptual model
- AI-generated extraction needs provenance and confidence

Do not use it for:

- trivial hand-written shapes
- pure formatting tasks
- already reviewed stable models
- runtime implementation work where no domain interpretation is needed

## Reframed 7-Step Process

### Step 1: Determine Extraction Domain And Scope

Define the domain, extraction purpose, intended consumers, source boundaries, and out-of-scope areas. Write competency questions that the extracted ontology must answer.

Example:

```text
Question: Can a user belong to multiple organizations?
Expected support: relation cardinality between concept:user and concept:organization
```

### Step 2: Register And Prioritize Sources

Every input becomes a source with a stable id.

Schema-supported source types are:

```text
document, code, schema, api_spec, database, sample_data, conversation, other
```

Record authority and freshness in source descriptions or extraction notes.

### Step 3: Extract Important Terms And Claims

Extract nouns, verbs, adjectives, states, rules, examples, and code symbols. Keep uncertain claims in `assertions` until they can be normalized.

### Step 4: Normalize Concepts And Aliases

Choose one canonical concept and preserve all observed names in `aliases`. Do not create duplicate concepts for abbreviations, translated labels, or legacy names.

Use `reviewQueue` for possible duplicates when evidence is not strong enough to merge them.

### Step 5: Model Properties, Relations, And Constraints

Use `properties` for intrinsic attributes. Use `relations` for directed links between ontology objects.

Supported relation types are:

```text
is_a, part_of, has_part, belongs_to, owns, uses, depends_on,
created_by, manages, maps_to, related_to, precedes, follows
```

Use `constraints` for requiredness, cardinality, enum values, ranges, uniqueness, temporal rules, lifecycle rules, dependencies, formats, and custom rules.

### Step 6: Attach Evidence, Confidence, And Conflicts

Every modeled item should cite evidence when source material is available.

```json
{
  "sourceId": "source:membership-policy",
  "extractionType": "explicit",
  "confidence": 0.96,
  "locator": "paragraph 2"
}
```

Use numeric confidence from `0` to `1`. Use lifecycle status to describe review state: `candidate`, `supported`, `verified`, `rejected`, or `deprecated`.

When sources disagree, create a `conflicts` entry rather than silently choosing one.

### Step 7: Emit And Validate Ontology JSON

The final object must validate against `schemas/ontology.schema.json`.

```bash
python3 -m json.tool ontology.json >/dev/null
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d ontology.json
```

## Ontology JSON Model

Required top-level fields:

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

Important object rules:

- `metadata` requires `ontologyId`, `title`, `version`, and `generatedAt`.
- `sources` requires at least one source.
- object ids use typed prefixes such as `concept:`, `property:`, `relation:`, `constraint:`, `assertion:`, `conflict:`, and `review:`.
- evidence requires `sourceId`, `extractionType`, and numeric `confidence`.
- relation endpoints are `from` and `to`.

See `docs/references/ontology-json-model.md` for the full model reference.

## Evidence Model

Evidence should be precise enough for a reviewer to locate the original claim. Prefer locators such as headings, line numbers, field paths, endpoint names, symbols, or short quoted phrases.

Extraction types:

- `explicit`: directly stated
- `inferred`: derived from multiple signals
- `code_derived`: derived from code structure or naming
- `example_derived`: derived from samples or tests
- `user_confirmed`: confirmed by the user

## Confidence And Status

Use confidence as a review triage signal:

- `0.80` to `1.00`: strong direct evidence
- `0.50` to `0.79`: moderate or indirect evidence
- `0.00` to `0.49`: weak, inferred, stale, or partial evidence

Use status to control lifecycle:

- `candidate`: plausible but not trusted
- `supported`: evidence-backed
- `verified`: reviewed or confirmed
- `rejected`: excluded with rationale
- `deprecated`: obsolete or superseded

## Alias Normalization Rules

- choose a canonical `label`
- preserve synonyms and abbreviations in `aliases`
- do not split aliases into duplicate concepts
- keep separate concepts when meanings differ
- record possible duplicates in `reviewQueue`

## Relation Semantics Rules

- every relation is directed
- every relation has `from`, `to`, and schema-supported `type`
- use `related_to` only when no stronger relation is justified
- preserve uncertain relations with `status: "candidate"` and review notes

## Conflict Handling Workflow

Create a conflict when sources disagree about:

- concept identity or definition
- aliases or preferred terminology
- property requiredness
- cardinality
- relation type
- allowed values
- lifecycle state
- ownership or responsibility

Each conflict should preserve competing candidates and evidence. High-impact unresolved conflicts should also appear in `reviewQueue`.

## Quality Checklist

- [ ] Scope and competency questions are clear.
- [ ] Every input is registered in `sources`.
- [ ] Concepts have labels, aliases, evidence, confidence, and status.
- [ ] Properties describe intrinsic attributes.
- [ ] Relations are directed and schema-supported.
- [ ] Constraints are modeled separately from prose assertions.
- [ ] Conflicts are preserved.
- [ ] Review queue contains uncertain and high-impact items.
- [ ] Ontology JSON validates against the schema.
