---
name: ontology
description: Use when extracting domain ontologies from documents, code, schemas, API specs, knowledge bases, or mixed project materials
version: 2.0.0
author: OpenClaw
triggers:
  - extract ontology
  - ontology extraction
  - extract concepts from documents
  - extract entities and relationships
  - document to ontology
  - code to ontology
  - ontology json
  - json schema model
  - knowledge graph extraction
  - terminology extraction
  - source evidence
  - conflict candidates
  - 本体抽取
  - 从文档抽取概念
  - 从代码抽取本体
  - 知识建模
---

# Ontology Extraction For Documents And Code

## Overview

This skill extracts domain ontologies from source material such as documents, code, schemas, API specs, knowledge bases, and mixed project repositories. The goal is to identify concepts, aliases, properties, directed relations, constraints, source evidence, confidence, and conflict candidates from available material.

The primary output is ontology JSON validated by `schemas/ontology.schema.json`. TypeScript, SQL, and Zod may appear as optional input/source material or downstream mappings, but they are not the primary output of this skill.

Core principles:

1. Preserve source evidence whenever source material is available.
2. Mark uncertain extracted items as `status: "candidate"` or place them in `reviewQueue`.
3. Preserve aliases and near-synonyms instead of creating duplicate concepts.
4. Record conflicts in `conflicts` instead of silently resolving them.
5. Emit directed, typed relations; use `related_to` only when the relation type is genuinely vague.

## When To Use

Use this skill when the user asks to:

- Extract an ontology from documents, code, schemas, API specs, database metadata, knowledge bases, or mixed project material.
- Convert project terminology into concepts, properties, relations, constraints, and examples.
- Build ontology JSON for validation against `schemas/ontology.schema.json`.
- Identify entities and relationships with source evidence and confidence.
- Normalize terminology, aliases, abbreviations, or multilingual terms.
- Find conflict candidates across multiple sources.
- Prepare a knowledge graph extraction result for review or downstream mapping.

## When Not To Use

Do not use this skill when the user only needs:

- A small hand-written data shape with no source extraction.
- A pure implementation task where concepts and relationships are already fixed.
- Formatting, linting, or mechanical conversion with no domain interpretation.
- Runtime validation code, database DDL, or TypeScript declarations as the main deliverable.
- A final truth model when source material is contradictory and no review decision has been made.

## Primary Output

The main deliverable is a single ontology JSON object that validates against `schemas/ontology.schema.json`.

The ontology JSON should include:

- `metadata`: domain, scope, extraction date, extraction method, and source summary.
- `sources`: registered source documents, code files, schemas, API specs, or other materials.
- `concepts`: canonical concept records with aliases, descriptions, properties, constraints, examples, evidence, confidence, and status.
- `relations`: directed and typed links between concepts, with evidence and confidence.
- `conflicts`: unresolved contradictions or competing interpretations found in the sources.
- `reviewQueue`: uncertain, underspecified, or high-impact items requiring human review.

Every output item should cite evidence when source material is available. If evidence is missing, explain why in the item notes or place the item in `reviewQueue`.

## The 7-Step Extraction Process

### Step 1: Determine Extraction Domain And Scope

Define what is being extracted before reading deeply.

Capture:

- Domain name and one-sentence purpose.
- Source boundaries: included files, documents, systems, repositories, or folders.
- Intended ontology consumers: humans, search, knowledge graph, code generation, analytics, governance, or review workflow.
- In-scope concept types and relation types.
- Out-of-scope areas to avoid speculative modeling.
- Required granularity: business concepts, technical entities, fields, APIs, workflows, or all of these.

Output a short scope statement in `metadata.scope`. If the scope is ambiguous, continue with a narrow stated assumption and add a `reviewQueue` item.

### Step 2: Register And Prioritize Sources

Create a source inventory before extracting claims.

For each source, record:

- Stable source id.
- Source type: document, code, schema, API spec, database metadata, wiki, issue, conversation, or other.
- Path, URI, title, or other locator.
- Version, timestamp, commit, or retrieval date when available.
- Priority and authority level.
- Notes about reliability, completeness, or known staleness.

Prioritize authoritative and current sources. Code, schemas, API specs, and operational documentation often have different authority for different claims. Record that distinction instead of flattening all sources into one confidence level.

### Step 3: Extract Important Terms And Claims

Read the source material for domain-bearing terms and statements.

Extract:

- Candidate concepts: nouns, named entities, system objects, business objects, events, roles, states, and controlled vocabulary values.
- Candidate properties: attributes, fields, labels, measures, identifiers, flags, timestamps, and lifecycle states.
- Candidate relations: verbs, references, ownership, containment, dependency, causality, sequence, mapping, compatibility, and provenance links.
- Constraints: cardinality, requiredness, value ranges, allowed values, uniqueness, lifecycle rules, and business rules.
- Examples: concrete instances or representative values found in sources.

Attach evidence as soon as each claim is extracted. Evidence should identify the source and, when possible, a location such as line number, heading, section, table, endpoint, type name, field path, or code symbol.

### Step 4: Normalize Concepts And Aliases

Merge terms that refer to the same concept and preserve all observed names.

Normalization rules:

- Choose one canonical concept id and canonical label.
- Store synonyms, abbreviations, translated names, legacy names, and code identifiers in `aliases`.
- Do not create duplicate concepts for aliases.
- Keep different concepts separate when their semantics differ, even if names are similar.
- Use source evidence to justify merges.
- Mark the merge as `status: "candidate"` when evidence is weak or sources disagree.

When terms are close but not equivalent, relate them with a directed typed relation such as `specializes`, `part_of`, `maps_to`, `depends_on`, or `related_to`.

### Step 5: Model Properties, Relations, And Constraints

Represent extracted structure in the ontology JSON.

Properties should include:

- Name and description.
- Data kind or value type when available.
- Requiredness and cardinality when available.
- Allowed values, units, ranges, or patterns when available.
- Evidence, confidence, and status.

Relations must be:

- Directed: always identify source concept and target concept.
- Typed: use a specific relation type when the source supports one.
- Evidence-backed when source material is available.
- Marked as `status: "candidate"` when inferred or weakly supported.

Use `related_to` only for vague links when the evidence does not justify a more precise type. Prefer precise relation types such as `is_a`, `part_of`, `has_part`, `owns`, `uses`, `depends_on`, `produces`, `consumes`, `references`, `maps_to`, `precedes`, `causes`, or `constrains`.

TypeScript, SQL, JSON Schema, OpenAPI, protobuf, GraphQL, and Zod can be used as source material for extracting properties and constraints. They can also be downstream mappings after the ontology JSON is complete.

### Step 6: Attach Evidence, Confidence, And Conflicts

Every concept, property, relation, constraint, example, and conflict should carry evidence when source material is available.

Use confidence to communicate extraction strength:

- `high`: directly stated by authoritative source material.
- `medium`: directly stated by less authoritative material or strongly supported by multiple indirect signals.
- `low`: inferred, partial, stale, or weakly supported.

Use status to communicate review state:

- `accepted`: supported well enough for the current extraction scope.
- `candidate`: plausible but uncertain.
- `deprecated`: present in sources but described as obsolete or superseded.
- `rejected`: considered but excluded, with rationale when the schema allows it.

Any uncertain item must use `status: "candidate"` or enter `reviewQueue`. Do both for high-impact uncertainty.

### Step 7: Emit And Validate Ontology JSON

Produce ontology JSON as the final structured output.

Validation requirements:

- Validate against `schemas/ontology.schema.json`.
- Ensure required top-level collections are present.
- Ensure every concept id and relation endpoint is stable and internally consistent.
- Ensure aliases are preserved under canonical concepts.
- Ensure directed relations have source, target, type, evidence, confidence, and status where the schema supports them.
- Ensure unresolved contradictions are recorded in `conflicts`.
- Ensure uncertain or incomplete items are marked as candidates or queued for review.

If validation fails, fix the ontology JSON rather than weakening the schema. If a source claim cannot fit the schema, record the gap in `reviewQueue`.

## Output Model

Use the repository schema as the source of truth:

- Schema: `schemas/ontology.schema.json`
- Examples: repository examples added for ontology extraction

Expected output shape:

```json
{
  "metadata": {
    "domain": "Example domain",
    "scope": "Ontology extracted from selected project sources"
  },
  "sources": [],
  "concepts": [],
  "relations": [],
  "conflicts": [],
  "reviewQueue": []
}
```

Follow the exact property names, required fields, enums, and structural rules from `schemas/ontology.schema.json`.

## Evidence And Confidence Rules

- Every output item should cite evidence when source material is available.
- Evidence must be specific enough for a reviewer to locate the source claim.
- Prefer source ids plus locations over long copied excerpts.
- Use multiple evidence entries when a claim is supported by more than one source.
- Do not upgrade confidence because an item "sounds right"; confidence follows evidence.
- Claims inferred from naming conventions, file structure, or code references should usually be `confidence: "low"` or `confidence: "medium"` and `status: "candidate"`.
- If evidence exists only in deprecated or stale material, record that source status and lower confidence.

## Conflict Handling Rules

- Record conflicts in `conflicts`, not silently resolved in favor of one source.
- A conflict exists when sources disagree about a concept name, definition, property, relation, cardinality, allowed value, lifecycle state, ownership, or constraint.
- Include all competing claims and their evidence when possible.
- Prefer authoritative sources only when the authority rule is explicit; still record the conflict if the losing claim appears in source material.
- Put unresolved conflicts in `reviewQueue` when they affect downstream consumers.
- Do not delete aliases or legacy terms solely because they conflict with preferred terminology; preserve them with status and evidence.

## Quality Checklist

Before returning the ontology:

- [ ] Domain and scope are stated in metadata.
- [ ] Sources are registered with useful locators.
- [ ] Concepts have stable ids, labels, aliases, evidence, confidence, and status where supported.
- [ ] Aliases are preserved instead of represented as duplicate concepts.
- [ ] Properties and constraints are attached to the relevant concepts.
- [ ] Relations are directed and typed.
- [ ] Vague links use `related_to` only when no better relation type is justified.
- [ ] Every output item cites evidence when source material is available.
- [ ] Uncertain items use `status: "candidate"` or appear in `reviewQueue`.
- [ ] Conflicts are recorded in `conflicts`.
- [ ] Ontology JSON validates against `schemas/ontology.schema.json`.

## Auto-Trigger Keywords

Use this skill for requests containing or equivalent to:

- "extract ontology"
- "ontology extraction"
- "extract concepts from documents"
- "extract entities and relationships"
- "document to ontology"
- "code to ontology"
- "ontology JSON"
- "JSON schema model"
- "knowledge graph extraction"
- "terminology extraction"
- "source evidence"
- "conflict candidates"
- "本体抽取"
- "从文档抽取概念"
- "从代码抽取本体"
- "知识建模"

## References

- Thomas R. Gruber, "A Translation Approach to Portable Ontology Specifications", 1993.
- Natalya F. Noy and Deborah L. McGuinness, "Ontology Development 101: A Guide to Creating Your First Ontology", 2001.
- Repository schema: `schemas/ontology.schema.json`.
- Repository extraction examples: `examples/`.
