# Ontology Extraction Skill Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有 `ontology` skill 从 TypeScript/SQL/Zod 领域建模 skill 改造成从文档和代码中抽取本体并输出 ontology JSON 的 skill。

**Architecture:** 仓库保持 skill/docs/templates/examples 结构，不新增运行时应用。主契约由 `schemas/ontology.schema.json` 定义，示例 JSON 作为可验证 fixtures，skill、agent、README、模板和完整指南都围绕同一输出模型改写。

**Tech Stack:** Markdown skill 文档、JSON Schema Draft 2020-12、ontology JSON examples、`python3 -m json.tool`、`npx ajv-cli@5.0.0`、`rg`。

---

## File Structure

- `schemas/ontology.schema.json`: 新增 canonical ontology JSON 的 JSON Schema Draft 2020-12 校验文件。
- `examples/document-extraction/source.md`: 新增文档抽取示例输入。
- `examples/document-extraction/ontology.json`: 新增从文档抽取后的 ontology JSON 示例。
- `examples/code-extraction/source.ts`: 新增代码抽取示例输入。
- `examples/code-extraction/ontology.json`: 新增从代码抽取后的 ontology JSON 示例。
- `skills/ontology/SKILL.md`: 重写主 skill，保留 7 步方法论，改成 extraction-first。
- `agents/ontology/AGENT.md`: 重写 agent workflow 和输出清单。
- `templates/01-extraction-scoping.md`: 新增抽取范围模板。
- `templates/02-source-inventory.md`: 新增来源登记模板。
- `templates/03-term-assertion-extraction.md`: 新增术语和断言抽取模板。
- `templates/04-concept-normalization.md`: 新增概念归一化模板。
- `templates/05-relation-constraint-modeling.md`: 新增关系和约束建模模板。
- `templates/06-ontology-json-review.md`: 新增 ontology JSON 输出和 review queue 模板。
- `templates/01-domain-scoping.md`: 删除旧 TypeScript-first 模板。
- `templates/02-class-hierarchy.md`: 删除旧 TypeScript-first 模板。
- `templates/03-property-modeling.md`: 删除旧 TypeScript-first 模板。
- `templates/04-constraint-facets.md`: 删除旧 TypeScript-first 模板。
- `templates/05-instance-data.md`: 删除旧 TypeScript-first 模板。
- `templates/06-inference-queries.md`: 删除旧 TypeScript-first 模板。
- `README.md`: 更新项目定位、使用方式、示例、仓库结构和中文介绍。
- `docs/complete-guide.md`: 改为英文 extraction-first 完整指南。
- `docs/complete-guide-zh.md`: 改为中文 extraction-first 完整指南。
- `docs/references/ontology-json-model.md`: 新增 ontology JSON 字段语义参考。
- `docs/references/standards-mapping.md`: 新增 PROV-O/SKOS/OWL/SHACL/JSON Schema 映射参考。
- `docs/references/ontology-to-typescript.md`: 保留为可选下游映射，并在开头声明不是主输出。

---

### Task 1: Add Ontology JSON Schema And Validated Examples

**Files:**
- Create: `schemas/ontology.schema.json`
- Create: `examples/document-extraction/source.md`
- Create: `examples/document-extraction/ontology.json`
- Create: `examples/code-extraction/source.ts`
- Create: `examples/code-extraction/ontology.json`

- [ ] **Step 1: Run missing-schema check**

Run:

```bash
test -f schemas/ontology.schema.json
```

Expected: FAIL with exit code `1`, because the schema file does not exist yet.

- [ ] **Step 2: Create `schemas/ontology.schema.json`**

Create a JSON Schema Draft 2020-12 file with these required top-level fields:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://openclaw.dev/schemas/ontology.schema.json",
  "title": "Ontology Extraction Model",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "metadata",
    "sources",
    "competencyQuestions",
    "concepts",
    "properties",
    "relations",
    "constraints",
    "assertions",
    "conflicts",
    "reviewQueue"
  ]
}
```

The full schema must define and use `$defs` for:

- `metadata`
- `source`
- `competencyQuestion`
- `evidence`
- `status`
- `concept`
- `property`
- `relation`
- `constraint`
- `assertion`
- `conflict`
- `conflictCandidate`
- `reviewItem`

Required enum values:

```json
{
  "sourceType": ["document", "code", "schema", "api_spec", "database", "sample_data", "conversation", "other"],
  "extractionType": ["explicit", "inferred", "code_derived", "example_derived", "user_confirmed"],
  "status": ["candidate", "supported", "verified", "rejected", "deprecated"],
  "conceptType": ["entity", "category", "role", "event", "state", "value", "rule", "abstract"],
  "cardinality": ["zero_or_one", "one", "zero_or_many", "one_or_many", "one_to_one", "one_to_many", "many_to_one", "many_to_many", "unknown"],
  "relationType": ["is_a", "part_of", "has_part", "belongs_to", "owns", "uses", "depends_on", "created_by", "manages", "maps_to", "related_to", "precedes", "follows"],
  "constraintType": ["required", "optional", "cardinality", "enum", "range", "unique", "temporal", "lifecycle", "dependency", "format", "custom"],
  "severity": ["info", "warning", "error"],
  "resolutionStatus": ["needs_review", "resolved", "accepted", "rejected", "deferred"],
  "reviewReason": ["low_confidence", "ambiguous_relation", "conflict", "missing_definition", "inferred_without_direct_evidence", "possible_duplicate", "custom"]
}
```

Schema design requirements:

- Use `minimum: 0` and `maximum: 1` for every `confidence` field.
- Use `pattern` for ids: `^(concept|property|relation|constraint|assertion|conflict|review):[a-z0-9][a-z0-9._-]*$`.
- Use `minItems: 1` for `sources`.
- Allow `evidence` arrays to be empty on model objects, but each evidence object must require `sourceId`, `extractionType`, and `confidence`.
- Use `additionalProperties: false` on all core objects.

- [ ] **Step 3: Create document extraction source**

Create `examples/document-extraction/source.md` with this content:

```markdown
# Membership Policy

A user can belong to multiple organizations. Each organization can have many users.

A user has a primary email address. The email address is required for login.

An organization may be called an org, tenant, or company in older documents.

Only organization owners can invite new users. Invited users start in the pending state and become active after accepting the invitation.
```

- [ ] **Step 4: Create document ontology JSON example**

Create `examples/document-extraction/ontology.json` with:

- `metadata.ontologyId`: `membership-policy`
- one `document` source for `source.md`
- at least two competency questions
- concepts for `User`, `Organization`, `Organization Owner`, and `Invitation`
- aliases for Organization: `Org`, `Tenant`, `Company`
- property `property:user.email`
- relation `relation:user-belongs-to-organization`
- constraint `constraint:user-email-required`
- assertion about invited users starting as pending
- empty `conflicts`
- one `reviewQueue` item for invitation lifecycle details

- [ ] **Step 5: Create code extraction source**

Create `examples/code-extraction/source.ts` with this content:

```typescript
export type AccountStatus = 'pending' | 'active' | 'suspended'

export interface Account {
  id: string
  email: string
  organizationIds: string[]
  status: AccountStatus
}

export interface Organization {
  id: string
  displayName: string
  ownerAccountId: string
}
```

- [ ] **Step 6: Create code ontology JSON example**

Create `examples/code-extraction/ontology.json` with:

- `metadata.ontologyId`: `account-code-model`
- one `code` source for `source.ts`
- concepts for `Account` and `Organization`
- aliases mapping `Account` to `User`
- properties for `Account.email`, `Account.status`, `Organization.displayName`
- relation `relation:account-belongs-to-organization` with `many_to_many`
- relation `relation:organization-created-by-account` or `relation:organization-owned-by-account`
- enum constraint for account status
- empty `conflicts`
- review item asking whether `Account` should be canonicalized to `User`

- [ ] **Step 7: Validate schema and examples**

Run:

```bash
python3 -m json.tool schemas/ontology.schema.json >/dev/null
python3 -m json.tool examples/document-extraction/ontology.json >/dev/null
python3 -m json.tool examples/code-extraction/ontology.json >/dev/null
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d examples/document-extraction/ontology.json
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d examples/code-extraction/ontology.json
```

Expected: all commands pass. Ajv output should include `valid`.

- [ ] **Step 8: Commit schema and examples**

Run:

```bash
git add schemas/ontology.schema.json examples/document-extraction examples/code-extraction
git commit -m "feat: add ontology json schema and examples"
```

Expected: commit succeeds.

---

### Task 2: Rewrite Main Ontology Skill

**Files:**
- Modify: `skills/ontology/SKILL.md`

- [ ] **Step 1: Run old-positioning check**

Run:

```bash
rg -n "TypeScript \\+ SQL domain modeling|TypeScript interfaces|Zod validators|SQL schema|refactor god interface|define types for" skills/ontology/SKILL.md
```

Expected: FAIL as a quality gate, because the old file currently contains these TypeScript-first phrases.

- [ ] **Step 2: Replace frontmatter**

Use this frontmatter:

```yaml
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
```

- [ ] **Step 3: Replace body with extraction-first content**

The new `SKILL.md` must include these sections, in this order:

```markdown
# Ontology Extraction For Documents And Code

## Overview
## When To Use
## When Not To Use
## Primary Output
## The 7-Step Extraction Process
### Step 1: Determine Extraction Domain And Scope
### Step 2: Register And Prioritize Sources
### Step 3: Extract Important Terms And Claims
### Step 4: Normalize Concepts And Aliases
### Step 5: Model Properties, Relations, And Constraints
### Step 6: Attach Evidence, Confidence, And Conflicts
### Step 7: Emit And Validate Ontology JSON
## Output Model
## Evidence And Confidence Rules
## Conflict Handling Rules
## Quality Checklist
## Auto-Trigger Keywords
## References
```

Required behavioral rules:

- Every output item should cite evidence when source material is available.
- Every uncertain item must use `status: "candidate"` or enter `reviewQueue`.
- Relations must be directed and typed; vague links use `related_to`.
- Aliases must be preserved instead of creating duplicate concepts.
- Conflicts must be recorded in `conflicts`, not silently resolved.
- The main output is ontology JSON validated by `schemas/ontology.schema.json`.
- TypeScript, SQL, and Zod may only be mentioned as optional input/source material or downstream mappings, not as primary output.

- [ ] **Step 4: Validate main skill positioning**

Run:

```bash
rg -n "TypeScript \\+ SQL domain modeling|producing TypeScript|Zod validators|SQL CREATE TABLE|refactor god interface|define types for" skills/ontology/SKILL.md
rg -n "ontology JSON|schemas/ontology.schema.json|evidence|confidence|conflicts|reviewQueue" skills/ontology/SKILL.md
```

Expected:

- first `rg` returns no matches and exits `1`
- second `rg` returns matches and exits `0`

- [ ] **Step 5: Commit main skill rewrite**

Run:

```bash
git add skills/ontology/SKILL.md
git commit -m "feat: reposition ontology skill for extraction"
```

Expected: commit succeeds.

---

### Task 3: Update Agent Workflow And Templates

**Files:**
- Modify: `agents/ontology/AGENT.md`
- Delete: `templates/01-domain-scoping.md`
- Delete: `templates/02-class-hierarchy.md`
- Delete: `templates/03-property-modeling.md`
- Delete: `templates/04-constraint-facets.md`
- Delete: `templates/05-instance-data.md`
- Delete: `templates/06-inference-queries.md`
- Create: `templates/01-extraction-scoping.md`
- Create: `templates/02-source-inventory.md`
- Create: `templates/03-term-assertion-extraction.md`
- Create: `templates/04-concept-normalization.md`
- Create: `templates/05-relation-constraint-modeling.md`
- Create: `templates/06-ontology-json-review.md`

- [ ] **Step 1: Run old agent/template check**

Run:

```bash
rg -n "TypeScript|Zod|SQL|interface|const data|seed data|src/types" agents/ontology/AGENT.md templates
```

Expected: FAIL as a quality gate, because current agent/templates are TypeScript-first.

- [ ] **Step 2: Rewrite `agents/ontology/AGENT.md`**

The agent file must describe:

- input intake for documents, code, schemas, API specs, and mixed corpora
- source registration
- 7 extraction steps
- output as ontology JSON plus validation report
- guardrails for evidence, confidence, aliases, relation semantics, conflicts, and review queue

Use this output list:

```markdown
At the end of the workflow, the agent produces:
- ontology JSON matching `schemas/ontology.schema.json`
- source inventory
- competency questions
- concepts with labels, aliases, definitions, evidence, status, and confidence
- properties, relations, constraints, and assertions
- conflicts and review queue
- validation notes
```

- [ ] **Step 3: Replace template files**

Delete the six old template files and create the six new template files listed in the task header.

Each new template must include:

- a title naming the extraction step
- a small table or JSON skeleton that can be filled in
- an evidence section
- a review checklist

Required template focus:

- `01-extraction-scoping.md`: domain, extraction purpose, competency questions, in-scope/out-of-scope
- `02-source-inventory.md`: source id, type, location, version, trustPriority, notes
- `03-term-assertion-extraction.md`: nouns, verbs, adjectives, states, rules, examples, assertions
- `04-concept-normalization.md`: preferredLabel, aliases, hiddenLabels, duplicate candidates, `is_a`
- `05-relation-constraint-modeling.md`: properties, relation types, cardinality, constraints
- `06-ontology-json-review.md`: top-level JSON checklist, confidence/status review, conflict review, schema validation commands

- [ ] **Step 4: Validate agent/templates positioning**

Run:

```bash
rg -n "TypeScript|Zod|SQL|interface|const data|seed data|src/types" agents/ontology/AGENT.md templates
rg -n "ontology JSON|evidence|confidence|conflicts|reviewQueue|sourceId" agents/ontology/AGENT.md templates
```

Expected:

- first `rg` returns no matches and exits `1`
- second `rg` returns matches and exits `0`

- [ ] **Step 5: Commit agent and templates**

Run:

```bash
git add agents/ontology/AGENT.md templates
git commit -m "feat: update ontology agent and extraction templates"
```

Expected: commit succeeds.

---

### Task 4: Update README, Guides, And References

**Files:**
- Modify: `README.md`
- Modify: `docs/complete-guide.md`
- Modify: `docs/complete-guide-zh.md`
- Modify: `docs/references/ontology-to-typescript.md`
- Create: `docs/references/ontology-json-model.md`
- Create: `docs/references/standards-mapping.md`

- [ ] **Step 1: Run old documentation check**

Run:

```bash
rg -n "Stop designing types|TypeScript interfaces, SQL schemas, and Zod validators|complete TS \\+ SQL \\+ Zod|God Interface|refactor god interface|define types for" README.md docs/complete-guide.md docs/complete-guide-zh.md
```

Expected: FAIL as a quality gate, because current docs are TypeScript-first.

- [ ] **Step 2: Rewrite README**

README must include these sections:

```markdown
# ontology — Ontology Extraction Skill for AI Code Agents
## What It Does
## The Problem
## The 7-Step Extraction Process
## Output Model
## Installation
## Usage
## Examples
## Evidence, Confidence, And Conflicts
## Repository Structure
## Contributing
## Community
## License
## Acknowledgments
```

Usage examples must be:

```text
/ontology extract docs/product-spec.md
/ontology extract src/models/
/ontology extract openapi.yaml --with-code src/api/
/ontology review examples/document-extraction/ontology.json
```

README must link to:

- `schemas/ontology.schema.json`
- `examples/document-extraction/ontology.json`
- `examples/code-extraction/ontology.json`
- `docs/references/ontology-json-model.md`
- `docs/references/standards-mapping.md`

- [ ] **Step 3: Rewrite complete guides**

`docs/complete-guide.md` must be an English extraction-first guide. `docs/complete-guide-zh.md` must be a Chinese extraction-first guide.

Both guides must include:

- conceptual overview
- when to use and when not to use
- reframed 7-step process
- ontology JSON model explanation
- evidence model explanation
- confidence and status explanation
- alias normalization rules
- relation semantics rules
- conflict handling workflow
- schema validation commands
- quality checklist

Both guides must state that TypeScript/SQL/Zod are optional source materials or downstream targets, not the primary output.

- [ ] **Step 4: Add ontology JSON model reference**

Create `docs/references/ontology-json-model.md` with:

- top-level object overview
- required fields
- id naming rules
- field-by-field semantics for metadata, sources, concepts, properties, relations, constraints, assertions, conflicts, and reviewQueue
- one complete miniature ontology JSON snippet
- validation command using `npx ajv-cli@5.0.0`

- [ ] **Step 5: Add standards mapping reference**

Create `docs/references/standards-mapping.md` with:

- PROV-O mapped to sources/evidence/provenance
- SKOS mapped to preferredLabel/aliases/hiddenLabels/broader/narrower
- OWL/RDFS mapped to concepts/properties/relations/is_a/domain/range
- SHACL mapped to constraints and validation mindset
- JSON Schema mapped to ontology JSON structure validation
- clear statement that the repository outputs practical JSON, not RDF as the default artifact

- [ ] **Step 6: Mark TypeScript reference as optional downstream material**

At the top of `docs/references/ontology-to-typescript.md`, add a note:

```markdown
> This is an optional downstream mapping reference. The primary output of the ontology skill is ontology JSON validated by `schemas/ontology.schema.json`, not TypeScript interfaces.
```

- [ ] **Step 7: Validate documentation positioning**

Run:

```bash
rg -n "Stop designing types|TypeScript interfaces, SQL schemas, and Zod validators|complete TS \\+ SQL \\+ Zod|refactor god interface|define types for" README.md docs/complete-guide.md docs/complete-guide-zh.md
rg -n "ontology JSON|schemas/ontology.schema.json|examples/document-extraction|examples/code-extraction|evidence|confidence|conflicts" README.md docs/complete-guide.md docs/complete-guide-zh.md docs/references/ontology-json-model.md docs/references/standards-mapping.md
```

Expected:

- first `rg` returns no matches and exits `1`
- second `rg` returns matches and exits `0`

- [ ] **Step 8: Commit documentation rewrite**

Run:

```bash
git add README.md docs/complete-guide.md docs/complete-guide-zh.md docs/references/ontology-to-typescript.md docs/references/ontology-json-model.md docs/references/standards-mapping.md
git commit -m "docs: rewrite ontology documentation for extraction"
```

Expected: commit succeeds.

---

### Task 5: Final Repository Verification

**Files:**
- Verify: all changed files

- [ ] **Step 1: Validate JSON syntax**

Run:

```bash
python3 -m json.tool schemas/ontology.schema.json >/dev/null
python3 -m json.tool examples/document-extraction/ontology.json >/dev/null
python3 -m json.tool examples/code-extraction/ontology.json >/dev/null
```

Expected: all commands pass with no output.

- [ ] **Step 2: Validate examples against JSON Schema**

Run:

```bash
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d examples/document-extraction/ontology.json
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d examples/code-extraction/ontology.json
```

Expected: both commands report the data as valid.

- [ ] **Step 3: Verify old primary-output language is gone from main path**

Run:

```bash
rg -n "TypeScript \\+ SQL domain modeling|TypeScript interfaces, SQL schemas, and Zod validators|producing TypeScript|Zod validators|SQL CREATE TABLE|refactor god interface|define types for" README.md skills/ontology/SKILL.md agents/ontology/AGENT.md templates docs/complete-guide.md docs/complete-guide-zh.md
```

Expected: no matches, exit code `1`.

- [ ] **Step 4: Verify new extraction language is present**

Run:

```bash
rg -n "ontology JSON|schemas/ontology.schema.json|evidence|confidence|conflicts|reviewQueue|sourceId|aliases" README.md skills/ontology/SKILL.md agents/ontology/AGENT.md templates docs/complete-guide.md docs/complete-guide-zh.md docs/references/ontology-json-model.md docs/references/standards-mapping.md
```

Expected: matches across README, skill, agent, templates, guides, and references.

- [ ] **Step 5: Inspect changed files**

Run:

```bash
git status --short
git log --oneline -8
```

Expected:

- `git status --short` is empty if every task committed its work.
- recent commits include schema/examples, skill rewrite, agent/templates, and docs rewrite.

- [ ] **Step 6: Final summary**

Prepare a final summary with:

- changed skill purpose
- added schema and example paths
- validation commands that passed
- any remaining risk, especially reliance on `npx ajv-cli@5.0.0` for schema validation

No final commit is needed if Tasks 1-4 already committed their changes.

---

## Self-Review Notes

- Spec coverage: tasks cover schema, examples, skill, agent, templates, README, guides, references, and validation.
- Placeholder scan: no unfinished-marker words or open-ended implementation steps are intentionally included.
- Type consistency: output field names match the approved spec: `metadata`, `sources`, `competencyQuestions`, `concepts`, `properties`, `relations`, `constraints`, `assertions`, `conflicts`, and `reviewQueue`.
