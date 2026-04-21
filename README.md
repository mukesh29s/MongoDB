# MongoDB DBA Team Lead — Interview Prep Guide

A React-based interactive study guide covering everything you need to know for a **MongoDB DBA Team Lead** role. Browse 10 topic areas using tabbed navigation, with expandable sections and syntax-highlighted code blocks.

---

## Topics Covered

| Tab | Icon | What's Inside |
|---|---|---|
| Architecture | 🏗️ | Document model, BSON, replica sets, sharding, core components |
| CRUD & Queries | 🔍 | Insert/find/update/delete, query operators, aggregation pipeline |
| Indexes | 📇 | Index types, explain(), ESR rule, covered queries, index management |
| HA & DR | 🛡️ | Replica set sizing, backup strategies, disaster recovery, failover |
| Performance | ⚡ | mongostat, profiler, WiredTiger tuning, query optimization patterns |
| Security | 🔒 | SCRAM, x.509, RBAC roles, TLS, encryption at rest, auditing |
| Schema Design | 📐 | Embedding vs referencing, design patterns, schema validation |
| Transactions & Ops | 🔄 | ACID transactions, change streams, FCV, rolling upgrades |
| MongoDB Atlas | ☁️ | Cluster tiers, Atlas CLI, backups, Atlas vs on-premises |
| Team Lead Topics | 👑 | Code review, incident response, Airflow/Kafka pipelines, interview Q&A |

---

## Features

- **Tab navigation** — switch between topics instantly
- **Accordion sections** — expand only what you need
- **Syntax-highlighted code blocks** — with one-click copy button
- **Dark theme** — per-topic accent colors for easy orientation
- **No external dependencies** — only React

---

## Usage

This is a single React component. Drop it into any React project:

```bash
# 1. Copy MongoDBGuide.jsx into your project
cp MongoDBGuide.jsx src/

# 2. Render it in your app
```

```jsx
import MongoDBGuide from './MongoDBGuide';

function App() {
  return <MongoDBGuide />;
}
```

### Quick start with Vite

```bash
npm create vite@latest mongo-guide -- --template react
cd mongo-guide
cp /path/to/MongoDBGuide.jsx src/
# Replace src/App.jsx content with the import above
npm install && npm run dev
```

---

## File Structure

```
MongoDB/
├── MongoDBGuide.jsx   # Main component — all topics and UI in one file
└── README.md
```

---

## Key Concepts at a Glance

### Replica Sets
- Primary + 2 Secondaries minimum for HA
- Quorum required for elections
- Write concern `w: "majority"` for durable writes

### Indexes
- Follow the **ESR Rule**: Equality → Sort → Range
- Use `explain("executionStats")` to diagnose slow queries
- `COLLSCAN` in winning plan = missing or unused index

### Sharding
- Shard key cannot be changed after sharding
- Avoid monotonically increasing keys (hot shard problem)
- Hashed shard keys for even distribution; ranged for range queries

### Transactions
- Multi-document ACID since MongoDB 4.0 (replica sets) / 4.2 (sharded)
- Max 1000 documents per transaction, 60-second timeout
- Single-document ops are always atomic without transactions

### Atlas
- Performance Advisor auto-suggests indexes from query patterns
- Continuous backups with point-in-time recovery on M10+
- Atlas CLI for scripting cluster and user management

---

## Interview Quick Reference

| Question | Key Answer |
|---|---|
| Secondary replication lag | Check `rs.printSecondaryReplicationInfo()`, investigate oplog size and I/O |
| Slow query diagnosis | `explain("executionStats")` → look for COLLSCAN, high docsExamined/returned ratio |
| w:1 vs w:"majority" | majority survives primary failure; w:1 may lose data on crash |
| Choosing a shard key | High cardinality, avoid hotspots, supports query patterns, irreversible |
| Zero-downtime upgrade | Rolling: upgrade secondaries → stepDown primary → upgrade → set FCV |
| When to use transactions | Multi-doc atomicity only; single-doc ops are already atomic |

---

## License

MIT
