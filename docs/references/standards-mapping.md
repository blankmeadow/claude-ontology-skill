# Standards Mapping

The repository outputs practical ontology JSON by default. W3C and JSON standards inform the model, but RDF is not the default artifact.

## PROV-O

PROV-O is the inspiration for provenance.

| PROV-O idea | Ontology JSON field |
|---|---|
| source provenance | `sources` |
| derived claim | `evidence` |
| source locator | `evidence.locator` |
| extraction method | `evidence.extractionType` |

## SKOS

SKOS is the inspiration for terminology management.

| SKOS idea | Ontology JSON field |
|---|---|
| preferred label | `concept.label` |
| alternative label | `concept.aliases` |
| broader / narrower | `relations` with `is_a`, `part_of`, or `has_part` |
| related concept | `relations` with `related_to` |

## OWL And RDFS

OWL and RDFS inform class, property, relation, domain, and range modeling.

| OWL/RDFS idea | Ontology JSON field |
|---|---|
| class | `concepts` |
| property | `properties` |
| object relation | `relations` |
| domain | `property.domain` |
| range | `property.range` |
| subclass | `relations` with `is_a` |

## SHACL

SHACL informs validation thinking.

| SHACL idea | Ontology JSON field |
|---|---|
| shape | `constraints` |
| severity | `constraint.severity` |
| target | `constraint.target` |
| value rule | `constraint.value` |

## JSON Schema

JSON Schema validates the shape of ontology JSON itself.

| JSON Schema idea | Repository usage |
|---|---|
| structural validation | `schemas/ontology.schema.json` |
| required fields | top-level object and core object definitions |
| enum domains | source types, relation types, status values |
| numeric bounds | confidence from `0` to `1` |

## Practical Rule

Use standards as modeling references. Emit ontology JSON first. Convert to RDF, graph databases, code, or database artifacts only as explicit downstream work.
