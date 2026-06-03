# Template: Relation And Constraint Modeling (Step 5)

## Purpose

Model intrinsic properties, directed relations, and constraints using schema-supported fields.

## Properties

| property id | label | domain | range | cardinality | evidence |
|---|---|---|---|---|---|
| property:_____ | _____ | concept:_____ | string / number / boolean / enum / object | one / zero_or_many / unknown | source:_____ |

## Relations

| relation id | type | from | to | cardinality | evidence |
|---|---|---|---|---|---|
| relation:_____ | is_a / part_of / has_part / belongs_to / owns / uses / depends_on / created_by / manages / maps_to / related_to / precedes / follows | concept:_____ | concept:_____ | unknown | source:_____ |

## Constraints

| constraint id | type | target | severity | value | evidence |
|---|---|---|---|---|---|
| constraint:_____ | required / enum / range / unique / temporal / lifecycle / dependency / format / custom | property:_____ | info / warning / error | _____ | source:_____ |

## Evidence

```json
{
  "sourceId": "source:example",
  "extractionType": "explicit",
  "confidence": 0.9,
  "locator": "rule or field path"
}
```

## Review Checklist

- [ ] Properties describe intrinsic attributes.
- [ ] Relations use `from`, `to`, and a schema-supported `type`.
- [ ] Vague links use `related_to` and enter `reviewQueue` when important.
- [ ] Constraints target a concept, property, relation, or assertion id.
- [ ] Every item has numeric `confidence` and lifecycle `status`.
