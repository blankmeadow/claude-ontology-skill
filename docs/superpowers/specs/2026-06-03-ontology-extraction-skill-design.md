# 本体抽取 Skill 改造设计

日期：2026-06-03

## 摘要

将现有 `ontology` skill 从“以 TypeScript 为中心的领域建模助手”改造成“从文档和代码中抽取本体并建模的 skill”。新 skill 应该接受用户提供的文档、代码、schema、API 规范或混合项目材料作为输入，抽取领域概念和关系，归一化为可审计的本体模型，并输出 JSON 产物，而不是 TypeScript、SQL 或 Zod 文件。

Stanford 7 步本体方法论仍然作为主干保留，但每一步都要围绕抽取、证据、归一化、冲突处理和 JSON 校验重新解释。

## 目标

- 将 skill 的主要用途从“设计 TypeScript 数据模型”改为“从文档或代码中抽取本体模型”。
- 保留有价值的本体工程方法：范围定义、复用、术语枚举、类层级、属性、约束和实例验证。
- 产出一份规范的 ontology JSON 模型，支持来源追溯、证据、置信度、术语别名、关系语义、约束和冲突候选。
- 提供一份 JSON Schema Draft 2020-12，用来校验 ontology JSON 输出结构。
- 更新 agent 工作流、模板、README 和示例，避免后续 agent 继续默认输出 TypeScript、SQL 或 Zod。

## 非目标

- 不在这次改造中构建完整解析器或 CLI。这个仓库仍然是 skill 包、文档和模板仓库。
- 不要求 RDF、OWL、Turtle 或 SPARQL 作为主输出格式。
- 不移除所有 OWL、SKOS、SHACL、PROV-O 或 JSON Schema 相关内容；它们应作为设计参考和映射参考存在。
- 不强迫每条抽取结果都进入最终验证过的本体。候选知识和冲突知识必须可以被保留下来。

## 推荐方案

采用“直接重定位现有 skill”的方案，而不是新增第二个 skill。

仓库仍然暴露名为 `ontology` 的 skill，但 description 和 triggers 要体现“从文档/代码抽取本体”的场景。这样可以避免维护两个高度重叠的 skill，也能让项目定位更清楚。

旧的 TypeScript 建模材料应从主流程中移除，或移动到 references 作为可选的下游映射。主路径应该输出 JSON 产物。

## 输入契约

skill 应能处理以下输入形式：

- Markdown、纯文本、产品文档、业务规则、政策文档、手册或术语表
- 代码文件和目录，尤其是类型定义、模型类、API handler、注释、测试和配置
- 数据库 schema、API 规范、JSON 样例、OpenAPI 文件或 GraphQL schema
- 文档和代码互相矛盾的混合材料

每个输入都应该注册为输出模型中的一个 `source`。source 应包含稳定 id、来源类型、位置、标题或路径、可选版本和可选可信优先级。

## 输出契约

主输出是一份规范的 ontology JSON 文档：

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

仓库还应新增 `schemas/ontology.schema.json`，这是一份 JSON Schema Draft 2020-12 文档，用来校验 ontology JSON 模型的结构。

## 核心模型语义

### Metadata

`metadata` 标识本体模型自身：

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

`sources` 记录用于抽取的语料：

- `id`
- `type`：`document`、`code`、`schema`、`api_spec`、`database`、`sample_data`、`conversation` 或 `other`
- `location`：文件路径、URL、章节名或用户提供的标签
- `title`
- `version`
- `trustPriority`
- `notes`

### Evidence

每个 concept、property、relation、constraint、assertion 和 conflict candidate 都应该可以挂载 evidence。

推荐 evidence 结构：

```json
{
  "sourceId": "prd-v3",
  "location": "Section 2.1",
  "quote": "A user can belong to multiple organizations.",
  "extractionType": "explicit",
  "confidence": 0.92
}
```

`extractionType` 用来区分证据来源方式：

- `explicit`：来源中直接明确陈述
- `inferred`：由多个信号推断得出
- `code_derived`：由代码结构或命名推断得出
- `example_derived`：由样例或测试推断得出
- `user_confirmed`：由用户确认

### Confidence And Status

同时使用数值置信度和生命周期状态。状态比裸数字更适合控制工作流。

推荐状态：

- `candidate`：已抽取，但尚未可信
- `supported`：有足够证据支持，可以谨慎使用
- `verified`：已审核或已确认
- `rejected`：已明确否定
- `deprecated`：曾经有效，但已被替代

数值置信度应为 `0` 到 `1` 之间的数字。它不应被当作数学意义上的真理分数，而是用于决定人工复核优先级的信号。

### Concepts

`concepts` 表示领域实体、分类、角色、事件、状态、值对象和重要抽象概念。

推荐 concept 结构：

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

概念命名遵循 SKOS 启发的语义：

- `preferredLabel`：规范术语
- `aliases`：同义词、近义词、缩写、多语言标签
- `hiddenLabels`：拼写变体、内部名、旧名称、仅用于检索的标签

### Properties

`properties` 描述概念自身的内在属性。

推荐 property 结构：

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

properties 不应用来表达概念之间的语义关系。跨概念关系应放入 `relations`。

### Relations

`relations` 描述概念之间有方向的语义连接。

推荐 relation 结构：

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

relation type 应足够明确，方便后续推理和审核：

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

当关系语义不清楚时，使用 `related_to`，并将该项加入 `reviewQueue`。

### Constraints

`constraints` 描述作用在概念、属性或关系上的规则。

常见约束包括：

- 必填字段
- 基数约束
- 枚举取值域
- 数值范围
- 唯一性
- 时间规则
- 生命周期流转规则
- 依赖规则

推荐 constraint 结构：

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

`assertions` 表示已经抽取出来、但还不能干净地归入 concepts、properties、relations 或 constraints 的事实或规则。

它们是抽取过程中的中间暂存区。每条 assertion 后续都应该被提升进本体模型，或在审核中标记为 rejected/deprecated。

### Conflicts

`conflicts` 用来保留互相不兼容的候选结论，而不是静默选择其中一个。

推荐 conflict 结构：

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

推荐 resolution status：

- `needs_review`
- `resolved`
- `accepted`
- `rejected`
- `deferred`

### Review Queue

`reviewQueue` 列出需要人工判断的条目：

- 低置信度概念
- 语义不明确的关系
- 基数冲突
- 缺少定义的概念
- 没有直接证据的推断概念
- 可能只是别名的重复概念

## 重写后的 7 步流程

### Step 1：确定抽取领域和范围

定义抽取目的、目标领域、目标使用者和 competency questions。competency questions 仍然是验收标准，但问题应围绕“抽取出的本体必须支持什么”来写。

### Step 2：登记并排序输入来源

梳理所有文档和代码输入。为每个来源分配 source id 和可选可信优先级。记录来源类型和已知局限。

### Step 3：抽取重要术语和候选断言

抽取名词、动词、形容词、状态、规则、示例和代码符号。不确定的材料先进入 assertions，不要过早强行放入最终模型。

### Step 4：归一化概念和别名

合并重复术语，区分别名和真正不同的概念，识别 broader/narrower 或 `is_a` 关系。当合并不确定时，保留候选而不是直接覆盖。

### Step 5：建模属性、关系和约束

将概念自身属性放入 properties。将跨概念语义连接放入 relations。能结构化表达的规则转换为 constraints。

### Step 6：挂载证据、置信度和冲突

每个模型条目都应引用证据。互相冲突的证据应生成 `conflicts` 条目，而不是被隐藏。

### Step 7：输出并校验 ontology JSON

输出 ontology JSON 模型，并用 `schemas/ontology.schema.json` 校验。对需要人工判断的条目生成 review queue。

## 仓库改造范围

实现阶段应更新以下文件和目录：

- `skills/ontology/SKILL.md`：围绕本体抽取和 JSON 输出重写主 skill 流程。
- `agents/ontology/AGENT.md`：更新工作流和预期输出。
- `README.md`：更新项目定位、使用方式、示例和仓库结构。
- `docs/complete-guide.md`：将 TypeScript-first 指南改为 extraction-first 指南，或重写。
- `docs/complete-guide-zh.md`：同步更新中文指南。
- `templates/`：用抽取模板替换 TypeScript/SQL 模板。
- `schemas/ontology.schema.json`：新增 canonical ontology JSON 的 JSON Schema Draft 2020-12 校验文件。
- `examples/`：至少新增一个 document-to-ontology 示例和一个 code-to-ontology 示例。

可选参考文档：

- `docs/references/ontology-json-model.md`
- `docs/references/standards-mapping.md`
- `docs/references/extraction-quality-checklist.md`

## 验证策略

实现阶段应通过以下仓库级检查：

- 确认主使用路径不再承诺以 TypeScript、SQL 或 Zod 作为主输出。
- 确认 `schemas/ontology.schema.json` 是合法 JSON。
- 确认示例 ontology JSON 文件能通过 schema 校验。
- 确认 README 使用示例符合新工作流。
- 确认 skill frontmatter triggers 覆盖文档/代码抽取场景。

## 风险和缓解措施

风险：输出模型对简单场景来说过大。

缓解：evidence、conflicts、assertions 和 review queue 作为顶层数组保留，但允许为空。

风险：agent 过度套用 RDF/OWL，而不是输出实用 JSON。

缓解：W3C 标准只作为概念参考，不作为输出格式要求。

风险：confidence 被误读为客观真理。

缓解：confidence 必须和 lifecycle status、evidence 一起使用，并强调它只是复核优先级信号。

风险：conflicts 让输出看起来像“未完成”。

缓解：把冲突保留视为功能，而不是缺陷。模型应该暴露不确定性，而不是隐藏不确定性。

## 验收标准

- skill 明确说明它从文档和代码中抽取本体模型。
- 主输出是 ontology JSON 和 JSON Schema 校验器。
- 方法仍然遵循 7 步本体流程，但每一步都面向抽取场景重写。
- 输出模型支持证据、置信度、关系语义、术语别名和冲突。
- 旧的 TypeScript/SQL/Zod 输出语言从主路径中移除，或移动到可选参考材料。
- 至少一个示例展示从文档抽取本体。
- 至少一个示例展示从代码抽取本体。
