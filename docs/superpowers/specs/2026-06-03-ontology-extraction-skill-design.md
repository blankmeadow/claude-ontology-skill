# Ontology Extraction Skill Redesign

Date: 2026-06-03

## Summary

Redesign the existing `ontology` skill from a TypeScript-first domain modeling assistant into an ontology extraction and modeling skill. The new skill should accept user-provided documents, code, schemas, API specs, or mixed project materials as input, extract domain concepts and relationships, normalize them into an auditable ontology model, and output JSON artifacts rather than TypeScript, SQL, or Zod files.

The Stanford 7-step ontology methodology remains the backbone, but each step is reframed around extraction, evidence, normalization, conflict handling, and JSON validation.

## Goals

- Change the skill's primary use case from "design TypeScript data models" to "extract ontology models from documents or code".
- Preserve the useful ontology engineering method: scope definition, reuse, term enumeration, class hierarchy, properties, constraints, and instance validation.
- Produce a canonical ontology JSON model with provenance, evidence, confidence, aliases, relation semantics, constraints, and conflict candidates.
- Provide a JSON Schema Draft 2020-12 schema that validates the ontology JSON output structure.
- Update the agent workflow, templates, README, and examples so future agents no longer default to TypeScript, SQL, or Zod outputs.

## Non-Goals

- Do not build a full parser or CLI in this redesign. This repository remains a skill package and documentation/template repository.
- Do not require RDF, OWL, Turtle, or SPARQL as the primary output format.
- Do not remove all references to OWL, SKOS, SHACL, PROV-O, or JSON Schema. They should be used as design inspiration and mapping references.
- Do not force every extracted claim into a final verified ontology. Candidate and conflicting knowledge must remain representable.

## Recommended Approach

Use a direct repositioning of the existing skill instead of adding a second skill.

The repository should still expose the skill as `ontology`, but the description and triggers should reflect document/code ontology extraction. This avoids maintaining two overlapping skills and makes the project identity clearer.

The old TypeScript modeling material should either be removed from the main skill flow or moved into references as an optional downstream mapping. The main happy path should produce JSON artifacts.

## Input Contract

The skill should handle these input forms:

- Markdown, text, product docs, business rules, policy docs, manuals, or glossary files
- Code files and directories, especially type definitions, model classes, API handlers, comments, tests, and config
- Database schemas, API specs, JSON samples, OpenAPI files, or GraphQL schemas
- Mixed corpora where documents and code disagree

Each input should be registered as a `source` in the output model. A source should include a stable id, source type, location, title or path, optional version, and optional trust priority.

## Output Contract

The primary output should be a canonical ontology JSON document:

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

The repository should also include `schemas/ontology.schema.json`, a JSON Schema Draft 2020-12 document that validates the shape of this ontology JSON model.

## Core Model Semantics

### Metadata

`metadata` identifies the ontology model itself:

- `schemaVersion`
- `ontologyId`
- `name`
- `domain`
- `description`
- `language`
- `createdAt`
- `updatedAt`
- `generator`

### Sources

`sources` records the corpus used for extraction:

- `id`
- `type`: `document`, `code`, `schema`, `api_spec`, `database`, `sample_data`, `conversation`, or `other`
- `location`: file path, URL, section name, or user-provided label
- `title`
- `version`
- `trustPriority`
- `notes`

### Evidence

Evidence should be attachable to every concept, property, relation, constraint, assertion, and conflict candidate.

Recommended evidence shape:

```json
{
  "sourceId": "prd-v3",
  "location": "Section 2.1",
  "quote": "A user can belong to multiple organizations.",
  "extractionType": "explicit",
  "confidence": 0.92
}
```

`extractionType` should distinguish:

- `explicit`: directly stated in the source
- `inferred`: derived from several signals
- `code_derived`: inferred from code structure or names
- `example_derived`: inferred from samples or tests
- `user_confirmed`: confirmed by the user

### Confidence And Status

Use both a numeric confidence and a lifecycle status. The status is more important for workflow control.

Recommended statuses:

- `candidate`: extracted but not yet trusted
- `supported`: supported by enough evidence to use cautiously
- `verified`: reviewed or confirmed
- `rejected`: explicitly rejected
- `deprecated`: formerly valid but superseded

Numeric confidence should be a number from `0` to `1`. It should not be treated as a mathematical truth score. It is a triage signal for review priority.

### Concepts

`concepts` represent domain entities, categories, roles, events, states, values, and important abstract ideas.

Recommended concept shape:

```json
{
  "id": "concept:user",
  "type": "entity",
  "preferredLabel": "User",
  "aliases": ["Account", "Member", "用户"],
  "hiddenLabels": ["usr"],
  "definition": "A person or account that can access the system.",
  "status": "supported",
  "confidence": 0.88,
  "evidence": []
}
```

Concept labels should follow SKOS-inspired semantics:

- `preferredLabel`: the canonical term
- `aliases`: synonyms, near-synonyms, abbreviations, multilingual labels
- `hiddenLabels`: spelling variants, internal names, legacy names, search-only labels

### Properties

`properties` describe intrinsic attributes of concepts.

Recommended property shape:

```json
{
  "id": "property:user.email",
  "domain": "concept:user",
  "name": "email",
  "valueType": "string",
  "required": true,
  "cardinality": "one",
  "description": "Primary email address for the user.",
  "status": "supported",
  "confidence": 0.9,
  "evidence": []
}
```

Properties should not be used for semantic relationships between concepts. Those belong in `relations`.

### Relations

`relations` describe directed semantic links between concepts.

Recommended relation shape:

```json
{
  "id": "relation:user-belongs-to-organization",
  "type": "belongs_to",
  "source": "concept:user",
  "target": "concept:organization",
  "label": "belongs to",
  "inverse": "has_member",
  "cardinality": "many_to_many",
  "required": false,
  "status": "candidate",
  "confidence": 0.76,
  "evidence": []
}
```

Relation types should be explicit enough to support reasoning and review:

- `is_a`
- `part_of`
- `has_part`
- `belongs_to`
- `owns`
- `uses`
- `depends_on`
- `created_by`
- `manages`
- `maps_to`
- `related_to`
- `precedes`
- `follows`

When the semantics are unclear, use `related_to` and add the item to `reviewQueue`.

### Constraints

`constraints` describe rules over concepts, properties, or relations.

Examples:

- required field
- cardinality
- enum domain
- value range
- uniqueness
- temporal rule
- lifecycle transition rule
- dependency rule

Recommended constraint shape:

```json
{
  "id": "constraint:user-email-required",
  "target": "property:user.email",
  "type": "required",
  "expression": "email must be present",
  "severity": "error",
  "status": "supported",
  "confidence": 0.91,
  "evidence": []
}
```

### Assertions

`assertions` represent extracted facts or rules that are not yet cleanly modeled as concepts, properties, relations, or constraints.

They are useful as an intermediate holding area during extraction. Each assertion should either be promoted into the ontology model or marked as rejected/deprecated during review.

### Conflicts

`conflicts` preserve incompatible candidate claims instead of silently choosing one.

Recommended conflict shape:

```json
{
  "id": "conflict:user-organization-cardinality",
  "topic": "User to Organization cardinality",
  "description": "Sources disagree on whether a user can belong to one or many organizations.",
  "candidates": [
    {
      "value": "one_to_many",
      "evidence": [],
      "confidence": 0.71
    },
    {
      "value": "many_to_many",
      "evidence": [],
      "confidence": 0.9
    }
  ],
  "resolutionStatus": "needs_review"
}
```

Resolution statuses:

- `needs_review`
- `resolved`
- `accepted`
- `rejected`
- `deferred`

### Review Queue

`reviewQueue` lists items that need human judgment:

- low-confidence concepts
- ambiguous relation semantics
- conflicting cardinality
- missing definitions
- inferred concepts without direct evidence
- duplicate concepts that might be aliases

## Reframed 7-Step Process

### Step 1: Determine Extraction Domain And Scope

Define the extraction purpose, target domain, intended consumers, and competency questions. Competency questions remain acceptance criteria, but they should ask what the extracted ontology must support.

### Step 2: Register And Prioritize Sources

Catalog all documents and code inputs. Assign source ids and optional trust priority. Identify source types and known limitations.

### Step 3: Extract Important Terms And Claims

Extract nouns, verbs, adjectives, states, rules, examples, and code symbols. Store uncertain material as assertions before forcing it into the final model.

### Step 4: Normalize Concepts And Aliases

Merge duplicate terms, separate aliases from distinct concepts, and identify broader/narrower or `is_a` relationships. Preserve ambiguity as candidates when the merge is uncertain.

### Step 5: Model Properties, Relations, And Constraints

Assign intrinsic attributes to properties. Assign semantic cross-concept links to relations. Convert rules into constraints when possible.

### Step 6: Attach Evidence, Confidence, And Conflicts

Every modeled item should cite evidence. Conflicting evidence should create a `conflicts` entry rather than being hidden.

### Step 7: Emit And Validate Ontology JSON

Output the ontology JSON model and validate it against `schemas/ontology.schema.json`. Include a review queue for items requiring human decision.

## Repository Changes

Implementation should update these files and directories:

- `skills/ontology/SKILL.md`: rewrite main skill flow around ontology extraction and JSON output.
- `agents/ontology/AGENT.md`: update workflow and expected outputs.
- `README.md`: update positioning, usage, examples, and repository structure.
- `docs/complete-guide.md`: revise or replace TypeScript-first guide with extraction-first guide.
- `docs/complete-guide-zh.md`: update Chinese guide consistently.
- `templates/`: replace TypeScript/SQL templates with extraction templates.
- `schemas/ontology.schema.json`: add JSON Schema Draft 2020-12 validator for canonical ontology JSON.
- `examples/`: add at least one document-to-ontology example and one code-to-ontology example.

Optional reference docs:

- `docs/references/ontology-json-model.md`
- `docs/references/standards-mapping.md`
- `docs/references/extraction-quality-checklist.md`

## Validation Strategy

The implementation should be verified with repository-level checks:

- Confirm no main usage path still promises TypeScript, SQL, or Zod as the primary output.
- Confirm `schemas/ontology.schema.json` is valid JSON.
- Confirm example ontology JSON files validate against the schema.
- Confirm README usage examples match the new workflow.
- Confirm the skill frontmatter triggers document/code extraction scenarios.

## Risks And Mitigations

Risk: The output model becomes too large for simple use cases.

Mitigation: Mark evidence, conflicts, assertions, and review queue as required top-level arrays but allow them to be empty.

Risk: Agents overfit to RDF/OWL instead of producing practical JSON.

Mitigation: Keep W3C standards as conceptual references, not output requirements.

Risk: Confidence is misread as objective truth.

Mitigation: Pair confidence with lifecycle status and evidence. Emphasize that confidence is a review triage signal.

Risk: Conflicts make the output feel unfinished.

Mitigation: Treat conflict preservation as a feature. The model should show uncertainty instead of hiding it.

## Acceptance Criteria

- The skill clearly says it extracts ontology models from documents and code.
- The main output is ontology JSON plus a JSON Schema validator.
- The method still follows a 7-step ontology process, but the steps are extraction-focused.
- The output model supports evidence, confidence, relation semantics, aliases, and conflicts.
- Old TypeScript/SQL/Zod output language is removed from the main path or moved to optional references.
- At least one example demonstrates extraction from documents.
- At least one example demonstrates extraction from code.
