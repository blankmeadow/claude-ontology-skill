# ontology — Ontology Extraction Skill for AI Code Agents

> "An ontology is an explicit specification of a conceptualization."
> — Thomas R. Gruber, Stanford KSL, 1993

`ontology` helps AI code agents extract auditable domain ontologies from documents, code, schemas, API specs, sample data, and mixed project materials. The primary artifact is ontology JSON validated by [`schemas/ontology.schema.json`](schemas/ontology.schema.json).

## What It Does

The skill turns messy source material into a structured model:

- sources with stable ids
- competency questions
- concepts with labels, aliases, definitions, status, confidence, and evidence
- properties, directed relations, constraints, and assertions
- conflicts and review queue items
- validation notes against the ontology JSON schema

TypeScript, database definitions, OpenAPI files, GraphQL schemas, and validation libraries can be source material or downstream targets. They are not the main output.

## The Problem

Real project knowledge is scattered:

| Problem | Symptom |
|---|---|
| Terminology drift | `User`, `Account`, `Member`, and `Customer` may refer to the same thing. |
| Hidden relations | Documents mention ownership or lifecycle rules that code only implies. |
| Source conflicts | Product docs, code, and schemas disagree about cardinality or required fields. |
| No provenance | A generated model cannot explain where a concept came from. |
| Hard review | Humans cannot easily approve or reject inferred knowledge. |

This skill keeps uncertainty visible instead of flattening everything into a false final answer.

## The 7-Step Extraction Process

```text
Step 1: Determine Extraction Domain & Scope
  -> competency questions and boundaries
Step 2: Register And Prioritize Sources
  -> source inventory with ids and authority notes
Step 3: Extract Important Terms And Claims
  -> concepts, properties, relations, rules, assertions
Step 4: Normalize Concepts And Aliases
  -> canonical labels, aliases, duplicate candidates
Step 5: Model Properties, Relations, And Constraints
  -> schema-supported ontology objects
Step 6: Attach Evidence, Confidence, And Conflicts
  -> provenance, review status, conflict candidates
Step 7: Emit And Validate Ontology JSON
  -> ontology JSON plus validation notes
```

## Output Model

The top-level ontology JSON shape is:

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

See [`docs/references/ontology-json-model.md`](docs/references/ontology-json-model.md) for field semantics and [`schemas/ontology.schema.json`](schemas/ontology.schema.json) for the validation contract.

## Installation

### OpenClaw Marketplace

```bash
claw install ontology-skill
```

### Git Clone

```bash
git clone https://github.com/leofankm/claude-ontology-skill
cp -r claude-ontology-skill/skills/ontology ~/.claude/skills/
```

### Manual Copy

Copy [`skills/ontology/SKILL.md`](skills/ontology/SKILL.md) into your agent skills directory.

## Usage

```text
/ontology extract docs/product-spec.md
/ontology extract src/models/
/ontology extract openapi.yaml --with-code src/api/
/ontology review examples/document-extraction/ontology.json
```

## Examples

- Document extraction source: [`examples/document-extraction/source.md`](examples/document-extraction/source.md)
- Document extraction output: [`examples/document-extraction/ontology.json`](examples/document-extraction/ontology.json)
- Code extraction source: [`examples/code-extraction/source.ts`](examples/code-extraction/source.ts)
- Code extraction output: [`examples/code-extraction/ontology.json`](examples/code-extraction/ontology.json)

Validate examples:

```bash
python3 -m json.tool examples/document-extraction/ontology.json >/dev/null
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d examples/document-extraction/ontology.json
```

## Evidence, Confidence, And Conflicts

Evidence makes every modeled item reviewable:

```json
{
  "sourceId": "source:membership-policy",
  "extractionType": "explicit",
  "confidence": 0.96,
  "locator": "paragraph 2"
}
```

Confidence is numeric from `0` to `1`. Model item status uses `candidate`, `supported`, `verified`, `rejected`, or `deprecated`.

Conflicts are first-class objects. If sources disagree, keep competing claims in `conflicts` and place high-impact uncertainty in `reviewQueue`.

## Repository Structure

```text
claude-ontology-skill/
├── skills/ontology/SKILL.md
├── agents/ontology/AGENT.md
├── schemas/ontology.schema.json
├── templates/
│   ├── 01-extraction-scoping.md
│   ├── 02-source-inventory.md
│   ├── 03-term-assertion-extraction.md
│   ├── 04-concept-normalization.md
│   ├── 05-relation-constraint-modeling.md
│   └── 06-ontology-json-review.md
├── examples/
│   ├── document-extraction/
│   └── code-extraction/
└── docs/
    ├── complete-guide.md
    ├── complete-guide-zh.md
    └── references/
        ├── ontology-json-model.md
        ├── standards-mapping.md
        └── ontology-to-typescript.md
```

## Contributing

Useful contributions include:

- new extraction examples from real domains
- better review checklists
- mappings to downstream systems
- multilingual terminology examples
- stricter schema tests

## Community

Join the community for ontology extraction, knowledge modeling, and AI agent workflow discussions:

<p align="center">
  <img src="public/wechat-qr-zh-v3.jpg" width="200" alt="WeChat Group QR Code" />
  <br/>
  <em>Scan to join WeChat group / 扫码加入微信交流群</em>
</p>

## License

[MIT](LICENSE)

## Acknowledgments

- Thomas R. Gruber for the foundational ontology definition.
- Natasha Noy and Deborah McGuinness for the 7-step ontology development method.
- W3C PROV-O, SKOS, OWL/RDFS, SHACL, and JSON Schema for practical modeling guidance.
