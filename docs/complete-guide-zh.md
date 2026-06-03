# 完整指南：本体抽取

本文说明如何使用 `ontology` skill 从文档、代码、schema、API 规范、样例数据和混合项目材料中抽取领域本体。主输出是 ontology JSON，并用 `schemas/ontology.schema.json` 校验。

## 概念概览

本体抽取的目标，是把来源材料转成显式的概念模型，包含 concepts、properties、relations、constraints、assertions、conflicts 和 reviewQueue。

这个 skill 复用 Stanford 7 步本体方法论，但改造成抽取流程：

- 先定义 competency questions
- 先登记 sources，再建模
- 抽取术语和候选断言
- 归一化别名
- 建模关系和约束
- 挂载 evidence 和 confidence
- 输出并校验 ontology JSON

TypeScript、数据库 DDL、OpenAPI、GraphQL 和校验库可以作为输入材料，也可以作为下游映射目标，但不是主产物。

## 何时使用

适合使用：

- 文档里包含领域概念和业务规则
- 代码或 schema 隐含实体、字段、状态和关系
- 多个团队或文件使用的术语不一致
- 多个来源互相冲突
- 知识图谱或数据目录需要经过审核的概念模型
- AI 抽取结果需要来源、证据和置信度

不适合使用：

- 三五个字段的简单手写结构
- 纯格式化任务
- 已稳定且已审核的模型
- 不需要领域解释的运行时实现任务

## 重写后的 7 步流程

### Step 1：确定抽取领域和范围

定义领域、抽取目的、目标使用者、来源边界和排除范围。写出抽取后的本体必须回答的 competency questions。

示例：

```text
问题：用户是否可以属于多个组织？
模型支持：concept:user 和 concept:organization 之间的 relation cardinality
```

### Step 2：登记并排序来源

每个输入都要变成一个稳定 source。

schema 支持的 source type：

```text
document, code, schema, api_spec, database, sample_data, conversation, other
```

来源权威性、新鲜度和可信度可以记录在 source description 或 evidence notes 中。

### Step 3：抽取重要术语和候选断言

抽取名词、动词、形容词、状态、规则、示例和代码符号。不确定的声明先放入 `assertions`，不要过早强行归入最终模型。

### Step 4：归一化概念和别名

选择一个 canonical concept，并把所有观察到的名称保存在 `aliases` 中。缩写、翻译名、旧名称不应变成重复概念。

如果两个术语可能重复但证据不足，放入 `reviewQueue`。

### Step 5：建模属性、关系和约束

`properties` 表达概念自身的内在属性。`relations` 表达 ontology objects 之间有方向的语义连接。

支持的 relation type：

```text
is_a, part_of, has_part, belongs_to, owns, uses, depends_on,
created_by, manages, maps_to, related_to, precedes, follows
```

`constraints` 用于表达必填、基数、枚举、范围、唯一性、时间规则、生命周期规则、依赖、格式和自定义规则。

### Step 6：挂载证据、置信度和冲突

只要来源材料存在，每个模型条目都应该引用 evidence。

```json
{
  "sourceId": "source:membership-policy",
  "extractionType": "explicit",
  "confidence": 0.96,
  "locator": "paragraph 2"
}
```

confidence 是 `0` 到 `1` 的数字。status 表示审核状态：`candidate`、`supported`、`verified`、`rejected`、`deprecated`。

多个来源互相矛盾时，创建 `conflicts`，不要静默选择一个结论。

### Step 7：输出并校验 ontology JSON

最终对象必须通过 `schemas/ontology.schema.json` 校验。

```bash
python3 -m json.tool ontology.json >/dev/null
npx --yes ajv-cli@5.0.0 validate --spec=draft2020 -s schemas/ontology.schema.json -d ontology.json
```

## Ontology JSON 模型

必需顶层字段：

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

关键规则：

- `metadata` 必须包含 `ontologyId`、`title`、`version`、`generatedAt`
- `sources` 至少包含一个来源
- 对象 id 使用类型前缀，例如 `concept:`、`property:`、`relation:`、`constraint:`、`assertion:`、`conflict:`、`review:`
- evidence 必须包含 `sourceId`、`extractionType` 和数字 `confidence`
- relation 端点字段是 `from` 和 `to`

完整字段说明见 `docs/references/ontology-json-model.md`。

## Evidence 模型

Evidence 应足够精确，让审核者能回到原始材料。优先使用标题、行号、字段路径、endpoint 名称、符号名或短摘录。

extractionType：

- `explicit`：来源直接陈述
- `inferred`：由多个信号推断
- `code_derived`：由代码结构或命名推断
- `example_derived`：由样例或测试推断
- `user_confirmed`：由用户确认

## Confidence And Status

confidence 是复核优先级信号：

- `0.80` 到 `1.00`：强直接证据
- `0.50` 到 `0.79`：中等证据或间接证据
- `0.00` 到 `0.49`：弱证据、推断、陈旧或不完整证据

status 管理生命周期：

- `candidate`：可能正确，但尚不可信
- `supported`：有证据支持
- `verified`：已审核或确认
- `rejected`：已排除
- `deprecated`：已过时或被替代

## 别名归一化规则

- 选择一个 canonical `label`
- 把同义词和缩写放入 `aliases`
- 不要把别名拆成重复 concepts
- 语义不同的术语保持分离
- 可能重复但未确认的条目进入 `reviewQueue`

## 关系语义规则

- 每条 relation 都有方向
- 每条 relation 都有 `from`、`to` 和 schema 支持的 `type`
- 只有无法确认更强语义时才使用 `related_to`
- 不确定关系使用 `status: "candidate"` 并进入 review

## 冲突处理流程

以下情况需要创建 conflict：

- 概念身份或定义冲突
- 首选术语或别名冲突
- 属性是否必填冲突
- 基数冲突
- 关系类型冲突
- 允许值冲突
- 生命周期状态冲突
- 所属关系或责任归属冲突

每个 conflict 应保留候选结论和 evidence。高影响的未解决冲突也应进入 `reviewQueue`。

## 质量检查清单

- [ ] 范围和 competency questions 清楚
- [ ] 每个输入都登记在 `sources`
- [ ] concepts 有 label、aliases、evidence、confidence、status
- [ ] properties 表达内在属性
- [ ] relations 有方向并使用 schema 支持的类型
- [ ] constraints 与 prose assertions 分开
- [ ] conflicts 被保留
- [ ] reviewQueue 包含不确定和高影响条目
- [ ] ontology JSON 通过 schema 校验
