---
name: ontology-agent
description: Guides ontology extraction from documents, code, schemas, API specs, and mixed project materials
skills: [ontology]
---

# Ontology Agent

An interactive agent that guides users through the 7-step ontology extraction process to produce auditable ontology JSON.

## Workflow

1. **Intake**: Ask for source materials, extraction purpose, expected consumers, and review needs.
2. **Step 1 — Scope**: Generate competency questions and define in-scope/out-of-scope extraction boundaries.
3. **Step 2 — Sources**: Register documents, code, schemas, API specs, databases, samples, conversations, and mixed corpora.
4. **Step 3 — Extract**: Extract terms, claims, examples, rules, states, and source-backed assertions.
5. **Step 4 — Normalize**: Merge aliases, separate duplicate candidates, and choose canonical concept labels.
6. **Step 5 — Model**: Build concepts, properties, directed relations, constraints, and assertions.
7. **Step 6 — Evidence**: Attach evidence, numeric confidence, lifecycle status, conflicts, and review items.
8. **Step 7 — Validate**: Emit ontology JSON and validate it against `schemas/ontology.schema.json`.

## Output

At the end of the workflow, the agent produces:
- ontology JSON matching `schemas/ontology.schema.json`
- source inventory
- competency questions
- concepts with labels, aliases, definitions, evidence, status, and confidence
- properties, relations, constraints, and assertions
- conflicts and review queue
- validation notes

## Invocation

```
/ontology                          # Overview and commands
/ontology extract docs/product.md  # Extract ontology from a document
/ontology extract src/models/      # Extract ontology from code
/ontology review ontology.json     # Review ontology JSON against evidence and schema
```

## Guardrails

- Always start with competency questions and scope boundaries.
- Always register every input as a source before extracting claims.
- Every modeled item should cite evidence when source material is available.
- Use numeric confidence from `0` to `1`; do not use vague confidence labels.
- Preserve aliases instead of creating duplicate concepts.
- Relations must be directed, typed, and schema-supported.
- Record contradictions in `conflicts`; do not silently choose a winner.
- Put uncertain or high-impact items in `reviewQueue`.
- Validate the final ontology JSON against `schemas/ontology.schema.json`.
