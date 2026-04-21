import { useState } from "react";

const topics = [
  {
    id: "architecture",
    label: "Architecture",
    icon: "🏗️",
    sections: [
      {
        title: "Document Model vs Relational",
        content: `MongoDB is a **document-oriented NoSQL database**. Instead of rows in tables, data is stored as **BSON documents** (Binary JSON) in **collections**.

**Key differences:**
- **Schema flexibility**: Collections have no enforced schema by default (though Schema Validation can be added)
- **Embedding**: Related data can be nested inside a single document instead of joining tables
- **No foreign keys**: Relationships are modeled via embedding or manual references (\`ObjectId\`)
- **Horizontal scaling**: Built for sharding across many nodes; relational DBs scale vertically by default

**BSON types** you must know: String, Int32, Int64, Double, Boolean, Date, ObjectId, Array, Document (nested), Binary, Null, Decimal128, Timestamp`
      },
      {
        title: "Core Components",
        content: `**mongod** — The primary daemon process (the actual database server). Stores data, handles queries.

**mongos** — The query router in a sharded cluster. Clients connect to mongos, which routes to the correct shard.

**Config Servers** — Store cluster metadata (which chunks live on which shard). Always deployed as a replica set (CSRS).

**mongosh** — The modern MongoDB shell (replaced the old \`mongo\` shell). Used for admin tasks, queries, and scripting.

**WiredTiger** — Default storage engine since MongoDB 3.2. Supports document-level concurrency control, compression (Snappy by default), and has an internal cache (default: 50% of RAM - 1GB).`
      },
      {
        title: "Replica Sets",
        content: `A **replica set** is MongoDB's HA solution — a group of mongod instances that maintain the same dataset.

**Members:**
- **Primary** — Receives all write operations. Only one at a time.
- **Secondary** — Replicates data from primary via the **oplog** (operation log). Can serve reads.
- **Arbiter** — Votes in elections but holds no data. Used to break ties in even-member sets.

**Oplog (Operation Log):**
- A capped collection in the \`local\` database on each member
- Records all data-modifying operations
- Secondaries continuously tail the primary's oplog to replicate changes
- Size matters for replication lag tolerance

**Elections:**
- Triggered when primary becomes unavailable
- Requires a majority of votes (quorum) to elect a new primary
- A 3-member set can tolerate 1 failure; a 5-member set can tolerate 2
- Priority 0 members can never become primary
- Hidden members are priority 0 and invisible to drivers

**Write Concern** — Controls acknowledgment of writes:
- \`w: 1\` — Primary acknowledged (default)
- \`w: "majority"\` — Majority of members acknowledged (durable)
- \`w: 0\` — Fire and forget (no acknowledgment)
- \`j: true\` — Written to journal (disk)

**Read Preference** — Controls where reads go:
- \`primary\` — Always read from primary (default, consistent)
- \`primaryPreferred\` — Primary if available, else secondary
- \`secondary\` — Always read from secondary (may be stale)
- \`nearest\` — Lowest network latency
- \`secondaryPreferred\` — Secondary if available, else primary`
      },
      {
        title: "Sharding",
        content: `**Sharding** = horizontal partitioning of data across multiple servers (shards).

**Architecture:**
- Each **shard** is a replica set
- **mongos** routes queries using cluster metadata from config servers
- **Balancer** runs on config servers; migrates chunks to keep shards balanced

**Shard Key** — The field(s) used to distribute documents across shards. Critically important choice:
- Must be chosen carefully — **cannot be changed** after sharding
- High cardinality (many unique values) is essential
- Avoid monotonically increasing keys (e.g., timestamps, auto-increment IDs) → causes "hot shard"
- Compound shard keys often work better

**Shard Key Strategies:**
- **Ranged** — Documents with similar key values live on the same shard. Good for range queries, bad for write hotspots.
- **Hashed** — Key is hashed before distribution. Eliminates hotspots, but range queries hit all shards.
- **Zone-based (tag-aware)** — Route data to specific shards based on ranges. Useful for geo-partitioning.

**Chunks** — MongoDB splits data into chunks (default 128MB). The balancer moves chunks between shards.

**Targeted vs Scatter-Gather queries:**
- Queries including the shard key → targeted (efficient)
- Queries without shard key → scatter-gather (hits every shard, expensive)`
      }
    ]
  },
  {
    id: "crud",
    label: "CRUD & Queries",
    icon: "🔍",
    sections: [
      {
        title: "Basic CRUD Operations",
        content: `**Insert:**
\`\`\`js
db.users.insertOne({ name: "Alice", age: 30, email: "alice@example.com" })
db.users.insertMany([{ name: "Bob" }, { name: "Carol" }])
\`\`\`

**Find:**
\`\`\`js
db.users.find({ age: { $gt: 25 } })           // Greater than
db.users.find({ age: { $gte: 25, $lte: 40 }}) // Between
db.users.find({ status: { $in: ["A","B"] }})  // In array
db.users.find({ name: /^Ali/ })               // Regex
db.users.findOne({ email: "alice@example.com" })
\`\`\`

**Update:**
\`\`\`js
db.users.updateOne({ name: "Alice" }, { $set: { age: 31 } })
db.users.updateMany({ status: "inactive" }, { $set: { archived: true } })
db.users.replaceOne({ name: "Alice" }, { name: "Alice", age: 31 }) // Full replace
\`\`\`

**Delete:**
\`\`\`js
db.users.deleteOne({ name: "Bob" })
db.users.deleteMany({ archived: true })
\`\`\`

**Upsert** (insert if not exists):
\`\`\`js
db.users.updateOne(
  { email: "alice@example.com" },
  { $set: { age: 31 } },
  { upsert: true }
)
\`\`\``
      },
      {
        title: "Essential Query Operators",
        content: `**Comparison:** \`$eq, $ne, $gt, $gte, $lt, $lte, $in, $nin\`

**Logical:** \`$and, $or, $not, $nor\`
\`\`\`js
db.orders.find({ $or: [{ status: "pending" }, { amount: { $gt: 1000 } }] })
\`\`\`

**Array Operators:**
\`\`\`js
db.posts.find({ tags: "mongodb" })           // Array contains value
db.posts.find({ tags: { $all: ["a","b"] }}) // Contains all
db.posts.find({ tags: { $size: 3 } })       // Array has exactly 3 elements
db.posts.find({ "scores.0": { $gt: 90 } })  // First element > 90
\`\`\`

**Element:**
\`\`\`js
db.col.find({ field: { $exists: true } })   // Field exists
db.col.find({ field: { $type: "string" } }) // Type check
\`\`\`

**Update Operators:**
\`\`\`js
$set      // Set field value
$unset    // Remove field
$inc      // Increment/decrement numeric field
$push     // Append to array
$pull     // Remove from array
$addToSet // Add to array only if not present
$pop      // Remove first (-1) or last (1) element
$rename   // Rename a field
$mul      // Multiply a field value
\`\`\`

**Projection** (control returned fields):
\`\`\`js
db.users.find({}, { name: 1, email: 1, _id: 0 }) // Include name, email; exclude _id
db.users.find({}, { password: 0 })               // Exclude password
\`\`\``
      },
      {
        title: "Aggregation Pipeline",
        content: `The aggregation pipeline processes documents through stages sequentially. **Essential for the DBA Team Lead role.**

**Core Stages:**
\`\`\`js
db.orders.aggregate([
  { $match: { status: "completed" } },          // Filter (use early!)
  { $group: {
      _id: "$customerId",
      totalSpent: { $sum: "$amount" },
      orderCount: { $sum: 1 },
      avgOrder: { $avg: "$amount" }
  }},
  { $sort: { totalSpent: -1 } },               // Sort
  { $limit: 10 },                              // Top 10
  { $project: {                                // Shape output
      customerId: "$_id",
      totalSpent: 1,
      orderCount: 1,
      _id: 0
  }}
])
\`\`\`

**$lookup** (left outer join):
\`\`\`js
{ $lookup: {
    from: "products",           // Collection to join
    localField: "productId",    // Field in current collection
    foreignField: "_id",        // Field in joined collection
    as: "productDetails"        // Output array field name
}}
\`\`\`

**$unwind** — Deconstructs array field into separate documents:
\`\`\`js
{ $unwind: "$tags" }  // Each tag becomes its own document
\`\`\`

**$facet** — Multiple parallel pipelines in one stage (great for faceted search):
\`\`\`js
{ $facet: {
    byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } }}],
    byRegion: [{ $group: { _id: "$region", total: { $sum: "$amount" } }}]
}}
\`\`\`

**$graphLookup** — Recursive lookups (tree structures, org charts)

**$bucket / $bucketAuto** — Group into ranges/bins

**Performance tips:**
- Place \`$match\` and \`$limit\` as early as possible
- \`$match\` before \`$unwind\` to reduce document count
- Indexes are used only by the first \`$match\` stage
- Use \`allowDiskUse: true\` for large aggregations that exceed 100MB memory limit`
      }
    ]
  },
  {
    id: "indexes",
    label: "Indexes",
    icon: "📇",
    sections: [
      {
        title: "Index Types",
        content: `**Single Field:**
\`\`\`js
db.users.createIndex({ email: 1 })   // Ascending
db.users.createIndex({ age: -1 })    // Descending
\`\`\`

**Compound Index:**
\`\`\`js
db.orders.createIndex({ customerId: 1, createdAt: -1 })
// Supports queries on: customerId alone, OR customerId + createdAt
// Does NOT support: createdAt alone (prefix rule)
\`\`\`

**Multikey Index** — Automatically created when indexing an array field. Indexes each array element.

**Text Index** — Full-text search:
\`\`\`js
db.articles.createIndex({ title: "text", body: "text" })
db.articles.find({ $text: { $search: "mongodb performance" } })
\`\`\`
Only one text index per collection.

**Hashed Index** — Used for hashed shard keys:
\`\`\`js
db.col.createIndex({ userId: "hashed" })
\`\`\`

**Geospatial:** \`2dsphere\` for GeoJSON, \`2d\` for legacy coordinate pairs.

**Wildcard Index** — Indexes all fields (or a subset):
\`\`\`js
db.col.createIndex({ "$**": 1 })          // All fields
db.col.createIndex({ "metadata.$**": 1 }) // All subfields of metadata
\`\`\`

**TTL Index** — Auto-deletes documents after expiry:
\`\`\`js
db.sessions.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 })
\`\`\`

**Partial Index** — Only indexes documents matching a filter (smaller, faster):
\`\`\`js
db.orders.createIndex(
  { amount: 1 },
  { partialFilterExpression: { status: "active" } }
)
\`\`\`

**Sparse Index** — Only indexes documents where the field exists.

**Unique Index:**
\`\`\`js
db.users.createIndex({ email: 1 }, { unique: true })
\`\`\``
      },
      {
        title: "explain() & Query Plans",
        content: `**explain()** is your most important diagnostic tool as a DBA.

\`\`\`js
db.users.find({ email: "alice@example.com" }).explain("executionStats")
\`\`\`

**Key fields to read:**

- **winningPlan.stage** — What MongoDB did:
  - \`COLLSCAN\` → Full collection scan 🚨 Bad if collection is large
  - \`IXSCAN\` → Index scan ✅ Good
  - \`FETCH\` → Retrieved full document after index lookup
  - \`PROJECTION\` → Applied projection
  - \`SORT\` → In-memory sort (may be slow)
  - \`SORT_KEY_GENERATOR\` → Sort using index (good)

- **executionStats.nReturned** — Docs returned
- **executionStats.totalDocsExamined** — Docs examined
- **executionStats.totalKeysExamined** — Index entries scanned

**Ratio to check:**
- \`totalDocsExamined / nReturned\` should be close to 1
- High ratio = index not selective enough or missing index

**Force an index (hint):**
\`\`\`js
db.users.find({ age: 30 }).hint({ age: 1 })
db.users.find({ age: 30 }).hint({ $natural: 1 }) // Force COLLSCAN
\`\`\`

**Index stats:**
\`\`\`js
db.users.aggregate([{ $indexStats: {} }])
// Shows how often each index is used → find unused indexes
\`\`\``
      },
      {
        title: "Index Strategy & Best Practices",
        content: `**ESR Rule** — For compound indexes, order fields as:
1. **E**quality fields first (exact match)
2. **S**ort fields second
3. **R**ange fields last

Example: Query \`{ status: "active", createdAt: { $gt: date } }\` sorted by \`amount\`:
\`\`\`js
// Optimal index:
db.orders.createIndex({ status: 1, amount: 1, createdAt: 1 })
// Equality(status) → Sort(amount) → Range(createdAt)
\`\`\`

**Covered Queries** — Query satisfied entirely by index (no FETCH step):
\`\`\`js
// Index: { email: 1, name: 1 }
// Query + projection both only use indexed fields:
db.users.find({ email: "a@b.com" }, { email: 1, name: 1, _id: 0 })
// → IXSCAN only, no FETCH → very fast
\`\`\`

**Index limits & costs:**
- Each index adds write overhead (updated on every insert/update/delete)
- Don't over-index — use \`$indexStats\` to find unused indexes
- \`foreground\` builds block reads/writes (avoid in production)
- \`background\` / \`rolling builds\` (MongoDB 4.4+) don't block
- Index builds on Atlas are always non-blocking

**Managing indexes:**
\`\`\`js
db.users.getIndexes()                    // List all indexes
db.users.dropIndex("email_1")            // Drop by name
db.users.dropIndex({ email: 1 })         // Drop by spec
db.users.hideIndex({ email: 1 })         // Hide (disable) without dropping (4.4+)
\`\`\`

**Index hiding** (MongoDB 4.4+) — Disable an index without dropping it. The planner ignores it; you can re-enable if needed. Useful for safely removing suspected-unused indexes.`
      }
    ]
  },
  {
    id: "ha-dr",
    label: "HA & DR",
    icon: "🛡️",
    sections: [
      {
        title: "High Availability Design",
        content: `**HA Requirements for a DBA Team Lead:**

**Replica Set Sizing:**
- Minimum 3 members for HA (Primary + 2 Secondaries)
- 5 members for higher fault tolerance
- Always odd number of voting members (to ensure quorum)
- Maximum 7 voting members; up to 50 total members

**Priority & Votes configuration:**
\`\`\`js
// Example: Force failover to a specific secondary
rs.reconfig({
  _id: "myReplicaSet",
  members: [
    { _id: 0, host: "host1:27017", priority: 2 },   // Preferred primary
    { _id: 1, host: "host2:27017", priority: 1 },
    { _id: 2, host: "host3:27017", priority: 0, hidden: true, votes: 0 }
  ]
})
\`\`\`

**Election triggers:**
- Primary unreachable for >10 seconds (electionTimeoutMillis default: 10000ms)
- Manual stepDown: \`rs.stepDown()\`
- Manual freeze (prevent from being primary): \`rs.freeze(60)\`

**Delayed members** — Replica that replicates with a fixed delay (e.g., 1 hour). Acts as a hot backup — can recover from accidental deletes. Must be hidden + priority 0.

**Monitoring replication health:**
\`\`\`js
rs.status()          // Full replica set status
rs.printReplicationInfo()   // Primary oplog window
rs.printSecondaryReplicationInfo()  // Replication lag per secondary
\`\`\``
      },
      {
        title: "Backup Strategies",
        content: `**mongodump / mongorestore** — Logical backup:
\`\`\`bash
# Dump entire cluster
mongodump --uri="mongodb://host:27017" --out=/backup/$(date +%Y%m%d)

# Dump specific database
mongodump --db=mydb --out=/backup/mydb

# Dump with oplog (point-in-time for replica sets)
mongodump --oplog --out=/backup/

# Restore
mongorestore --uri="mongodb://host:27017" /backup/20240101/
mongorestore --oplogReplay /backup/  # Replay oplog for PIT
\`\`\`
- **Pros:** Simple, cross-version compatible
- **Cons:** Slow for large datasets, not atomic across collections

**Filesystem Snapshots (LVM / EBS / Azure Disk):**
- Stop or flush writes: \`db.fsyncLock()\` before snapshot, \`db.fsyncUnlock()\` after
- Much faster than mongodump for large datasets
- Requires snapshot at storage layer
- For replica sets: snapshot a secondary (zero production impact)

**Atlas Automated Backups:**
- Continuous cloud backups with point-in-time recovery (PITR)
- Snapshots: hourly (last 24h), daily (last 7 days), weekly, monthly
- \`M10\` tier and above
- Restore to same cluster, new cluster, or download

**Oplog-based Point-in-Time Recovery:**
- Requires a full backup + oplog from that point forward
- Can restore to any second within the oplog retention window
- Critical concept: oplog window must be large enough to cover your backup + restore time

**Best practice checklist:**
- [ ] Test restores regularly (not just the backup process)
- [ ] Monitor oplog window size
- [ ] Store backups off-site / different region
- [ ] Encrypt backups at rest
- [ ] Document RTO and RPO targets`
      },
      {
        title: "Disaster Recovery",
        content: `**RTO** (Recovery Time Objective) — Maximum acceptable downtime
**RPO** (Recovery Point Objective) — Maximum acceptable data loss

**DR Strategies:**

**Passive Secondary in another region:**
\`\`\`js
// Add a delayed, hidden, priority-0 secondary in DR region
{ _id: 3, host: "dr-host:27017", priority: 0, hidden: true,
  slaveDelay: 3600, votes: 0 }
\`\`\`

**Multi-region replica set:**
- 3 members across 2+ regions
- Concern: Write latency increases with geographic distance
- Use \`w: "majority"\` carefully — might wait for cross-region ack

**Active-Passive vs Active-Active:**
- MongoDB supports active-active via multi-region Atlas clusters (Global Clusters)
- Zone-based sharding routes reads/writes to nearest region

**Failover procedure (manual):**
\`\`\`js
// Check current state
rs.status()

// Step down primary (graceful)
rs.stepDown()

// Force failover (emergency)
cfg = rs.conf()
cfg.members[0].priority = 0
rs.reconfig(cfg, { force: true })

// After recovery: restore priority
cfg.members[0].priority = 1
rs.reconfig(cfg)
\`\`\`

**Key metrics to monitor for DR readiness:**
- Replication lag (should be near 0 in normal conditions)
- Oplog window size (hours of oplog retained)
- Election count (frequent elections = instability)
- Rollbacks (data loss events — investigate immediately)`
      }
    ]
  },
  {
    id: "performance",
    label: "Performance",
    icon: "⚡",
    sections: [
      {
        title: "Monitoring & Diagnostics",
        content: `**mongostat** — Real-time server stats (like \`vmstat\` for MongoDB):
\`\`\`bash
mongostat --uri="mongodb://host:27017" 1  # Stats every 1 second
\`\`\`
Key columns: \`insert, query, update, delete, getmore, command, dirty, used, flushes, vsize, res, qrw, arw, net_in, net_out\`

**mongotop** — Shows time spent per collection:
\`\`\`bash
mongotop --uri="mongodb://host:27017" 5
\`\`\`

**currentOp()** — Show running operations (find long-running queries):
\`\`\`js
db.currentOp({ "secs_running": { $gt: 5 }, op: "query" })
// Kill a long-running operation:
db.killOp(opId)
\`\`\`

**Database Profiler** — Logs slow operations:
\`\`\`js
// Level 0: off, Level 1: slow only, Level 2: all
db.setProfilingLevel(1, { slowms: 100 })  // Log queries > 100ms
db.system.profile.find().sort({ ts: -1 }).limit(10)
// View slow queries
db.system.profile.find({
  op: "query",
  millis: { $gt: 100 }
}).sort({ millis: -1 })
\`\`\`

**serverStatus()** — Key metrics:
\`\`\`js
db.serverStatus()
// Important fields:
// .opcounters (ops/sec)
// .connections (current, available, totalCreated)
// .wiredTiger.cache (bytes currently in cache, dirty bytes)
// .repl.lag
// .mem (resident, virtual)
// .locks
\`\`\`

**Atlas Performance Advisor** — Automatically suggests indexes based on query patterns. Must-know for Atlas environments.`
      },
      {
        title: "WiredTiger & Memory Tuning",
        content: `**WiredTiger Cache:**
- Default: 50% of RAM - 1GB (min 256MB)
- All actively used data + indexes should fit in cache
- \`wiredTigerCacheSizeGB\` in mongod.conf to override

\`\`\`yaml
# mongod.conf
storage:
  wiredTiger:
    engineConfig:
      cacheSizeGB: 4
      journalCompressor: snappy
    collectionConfig:
      blockCompressor: snappy
    indexConfig:
      prefixCompression: true
\`\`\`

**Compression options:**
- \`snappy\` — Fast, moderate compression (default)
- \`zlib\` — Better compression, more CPU
- \`zstd\` — Best compression + speed (MongoDB 4.2+)
- \`none\` — No compression

**Key WiredTiger metrics to watch:**
\`\`\`js
db.serverStatus().wiredTiger.cache
// "bytes currently in the cache" — should be < cache size
// "tracked dirty bytes in the cache" — dirty data not yet flushed
// "pages read into cache" — high = working set > cache (bad)
// "maximum bytes configured" — your cache size
\`\`\`

**Connection pooling:**
- MongoDB drivers manage a connection pool
- Default pool size: 100 per mongod
- \`maxPoolSize\` in connection string
- Too many connections → overhead; too few → queuing
- Monitor: \`db.serverStatus().connections.current\`

**Document padding & fragmentation:**
- WiredTiger handles compression internally
- \`compact\` command reclaims space (blocks reads/writes — use carefully)
- \`collMod\` with \`validator\` for schema control`
      },
      {
        title: "Query Optimization Patterns",
        content: `**Common slow query causes and fixes:**

1. **Missing Index (COLLSCAN)**
   - Fix: Create appropriate index
   - Detect: explain() shows COLLSCAN, \`totalDocsExamined >> nReturned\`

2. **Index not used (low selectivity)**
   - MongoDB may choose COLLSCAN if index isn't selective
   - Fix: Use partial index or compound index

3. **In-memory sort (no index for sort)**
   - Detect: explain() shows SORT stage
   - Fix: Create index that covers both filter AND sort fields
   - Limit: 100MB memory for sort; use \`allowDiskUse: true\` or add index

4. **$or across different fields**
   - Each clause needs its own index or MongoDB does COLLSCAN
   - Consider \`$in\` instead when possible

5. **Negation operators (\`$ne\`, \`$nin\`, \`$not\`)**
   - Cannot use indexes efficiently; often cause COLLSCAN
   - Restructure queries to use positive operators

6. **Regex without anchors**
   - \`/pattern/\` → COLLSCAN
   - \`/^pattern/\` → Can use index (anchored to start)

7. **Large result sets without limit**
   - Always use \`limit()\` for exploratory queries
   - Paginate with range queries rather than \`skip()\` for large offsets

8. **$where and $function**
   - JavaScript evaluation is slow and can't use indexes
   - Avoid entirely; replace with native operators

**Advising developers (your Team Lead responsibility):**
- Review schema for unbounded arrays
- Catch N+1 query patterns (use $lookup or embed instead)
- Guide use of \`findOneAndUpdate\` vs separate find + update
- Ensure write concern matches durability needs`
      }
    ]
  },
  {
    id: "security",
    label: "Security",
    icon: "🔒",
    sections: [
      {
        title: "Authentication",
        content: `**SCRAM (Salted Challenge Response Authentication Mechanism):**
- Default authentication mechanism
- SCRAM-SHA-1 (older) and SCRAM-SHA-256 (recommended, default MongoDB 4.0+)

\`\`\`js
// Create user with SCRAM
use admin
db.createUser({
  user: "dbAdmin",
  pwd: "securePassword",
  roles: [{ role: "dbAdminAnyDatabase", db: "admin" }]
})
\`\`\`

**x.509 Certificate Authentication:**
- Client presents TLS certificate instead of password
- Common in production environments and sharded clusters
- Members of a replica set authenticate to each other with x.509

**LDAP / Active Directory:**
- Enterprise feature (MongoDB Enterprise Advanced)
- Maps LDAP groups to MongoDB roles
- Useful for centralized identity management in enterprises

**Keyfile Authentication** (between cluster members):
\`\`\`bash
# Generate keyfile
openssl rand -base64 756 > /etc/mongodb/keyfile
chmod 400 /etc/mongodb/keyfile
\`\`\`
\`\`\`yaml
# mongod.conf
security:
  keyFile: /etc/mongodb/keyfile
  authorization: enabled
\`\`\`

**Enable authentication:**
\`\`\`yaml
# mongod.conf
security:
  authorization: enabled
\`\`\``
      },
      {
        title: "Authorization (RBAC)",
        content: `MongoDB uses **Role-Based Access Control (RBAC)**.

**Built-in roles:**

*Database User Roles:*
- \`read\` — Read-only on specific database
- \`readWrite\` — Read and write on specific database

*Database Admin Roles:*
- \`dbAdmin\` — Schema management, index management, statistics (no user data access)
- \`userAdmin\` — Create/manage users and roles on the database
- \`dbOwner\` — dbAdmin + userAdmin + readWrite combined

*Cluster Admin Roles:*
- \`clusterAdmin\` — Full cluster management (sharding, replication)
- \`clusterMonitor\` — Read-only cluster monitoring
- \`hostManager\` — Monitor and manage servers

*All-Database Roles:*
- \`readAnyDatabase\`, \`readWriteAnyDatabase\`, \`dbAdminAnyDatabase\`

*Super Role:*
- \`root\` — Full access to everything ⚠️ Use sparingly

**Custom Roles:**
\`\`\`js
db.createRole({
  role: "readWriteSpecificCollections",
  privileges: [
    {
      resource: { db: "myapp", collection: "orders" },
      actions: ["find", "insert", "update"]
    }
  ],
  roles: []
})
\`\`\`

**Principle of Least Privilege** — Always grant minimum necessary permissions. Key interview topic.`
      },
      {
        title: "Encryption & Network Security",
        content: `**Encryption in Transit (TLS/SSL):**
\`\`\`yaml
# mongod.conf
net:
  tls:
    mode: requireTLS
    certificateKeyFile: /etc/ssl/mongodb.pem
    CAFile: /etc/ssl/ca.pem
    allowConnectionsWithoutCertificates: false
\`\`\`

**Encryption at Rest:**
- **WiredTiger Encryption at Rest** (Enterprise feature) — AES256-CBC
- **AWS/Azure/GCP KMS integration** for key management
- MongoDB Atlas: Encryption at rest enabled by default; supports BYOK (Bring Your Own Key)
- For community edition: use filesystem-level encryption (LUKS, BitLocker, FileVault)

**Network Hardening:**
\`\`\`yaml
# mongod.conf — bind only to specific interfaces
net:
  bindIp: 127.0.0.1,10.0.0.5  # Not 0.0.0.0!
  port: 27017
\`\`\`
- Use VPC/firewall rules to restrict port 27017
- Never expose MongoDB directly to the internet
- Use VPN or private network for inter-node communication

**Auditing** (Enterprise / Atlas):
- Logs authentication attempts, CRUD operations, admin actions
- Configure in mongod.conf:
\`\`\`yaml
auditLog:
  destination: file
  format: JSON
  path: /var/log/mongodb/auditLog.json
\`\`\`

**Atlas Security Features:**
- IP Access List (whitelist)
- VPC Peering / Private Link
- Database Access (users & roles)
- Advanced Security (field-level encryption)
- Atlas Auditing
- Client-Side Field Level Encryption (CSFLE) — Enterprise/Atlas`
      }
    ]
  },
  {
    id: "schema",
    label: "Schema Design",
    icon: "📐",
    sections: [
      {
        title: "Embedding vs Referencing",
        content: `The most important schema design decision in MongoDB.

**Embedding (Denormalization):**
\`\`\`js
// Embedded address inside user document
{
  _id: ObjectId("..."),
  name: "Alice",
  address: {
    street: "123 Main St",
    city: "Warsaw",
    country: "PL"
  }
}
\`\`\`
✅ Single read operation, atomically updated, good for "has-a" relationships
❌ Document grows large, data duplication if shared

**When to embed:**
- Data is "owned" by the parent (address, phone numbers)
- One-to-few relationships
- Data queried together almost always
- Embedded data doesn't grow unboundedly

**Referencing (Normalization):**
\`\`\`js
// User references product by ObjectId
{
  _id: ObjectId("u1"),
  name: "Alice",
  orderIds: [ObjectId("o1"), ObjectId("o2")]
}
// Separate orders collection
{ _id: ObjectId("o1"), amount: 150, customerId: ObjectId("u1") }
\`\`\`
✅ Avoids duplication, document stays small, flexible
❌ Requires multiple queries or $lookup (slower)

**When to reference:**
- Many-to-many relationships
- Data shared across many documents (product catalog)
- Arrays that could grow very large
- Independent access patterns for parent/child`
      },
      {
        title: "Common Design Patterns",
        content: `**Subset Pattern** — Embed only the most-used subset of related data:
\`\`\`js
// Movie document: embed only top 3 cast, reference full cast separately
{
  _id: ObjectId("..."),
  title: "Movie",
  topCast: [
    { name: "Actor 1", role: "Hero" },
    { name: "Actor 2", role: "Villain" }
  ],
  fullCastRef: ObjectId("cast_collection_id")
}
\`\`\`

**Bucket Pattern** — Group time-series or sequential data into buckets:
\`\`\`js
{
  sensorId: "sensor_01",
  date: ISODate("2024-01-01"),
  readings: [
    { ts: ISODate("2024-01-01T00:00:00Z"), temp: 22.5 },
    { ts: ISODate("2024-01-01T00:01:00Z"), temp: 22.7 },
  ],
  count: 200,
  minTemp: 22.1,
  maxTemp: 23.0
}
\`\`\`

**Polymorphic Pattern** — Different document shapes in same collection:
\`\`\`js
{ _id: 1, type: "book", title: "...", author: "...", isbn: "..." }
{ _id: 2, type: "movie", title: "...", director: "...", runtime: 120 }
{ _id: 3, type: "album", title: "...", artist: "...", tracks: 12 }
\`\`\`

**Attribute Pattern** — Handle documents with many optional fields:
\`\`\`js
{
  _id: 1,
  name: "Laptop",
  specs: [
    { k: "cpu", v: "Intel i7", u: "GHz" },
    { k: "ram", v: 16, u: "GB" },
    { k: "storage", v: 512, u: "GB" }
  ]
}
// Create multikey index: { "specs.k": 1, "specs.v": 1 }
\`\`\`

**Anti-patterns to avoid:**
- **Massive arrays** — Arrays that grow without bound cause document bloat and performance issues
- **Unnecessary indexes** — Every index costs write performance
- **Bloated documents** — Embedding too much data that isn't always needed
- **$lookup on every query** — Sign of a schema that should use embedding`
      },
      {
        title: "Schema Validation",
        content: `MongoDB supports JSON Schema validation to enforce document structure.

\`\`\`js
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "age"],
      properties: {
        name: {
          bsonType: "string",
          description: "Must be a string and is required"
        },
        email: {
          bsonType: "string",
          pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$"
        },
        age: {
          bsonType: "int",
          minimum: 0,
          maximum: 150
        },
        status: {
          enum: ["active", "inactive", "pending"]
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
})
\`\`\`

**validationLevel:**
- \`strict\` — Validate all inserts AND updates
- \`moderate\` — Validate inserts and updates to documents that currently pass validation

**validationAction:**
- \`error\` — Reject invalid operations (default)
- \`warn\` — Allow but log a warning

**Add/modify validation on existing collection:**
\`\`\`js
db.runCommand({
  collMod: "users",
  validator: { $jsonSchema: { ... } },
  validationLevel: "moderate"
})
\`\`\``
      }
    ]
  },
  {
    id: "transactions",
    label: "Transactions & Ops",
    icon: "🔄",
    sections: [
      {
        title: "ACID Transactions",
        content: `MongoDB supports **multi-document ACID transactions** since version 4.0 (replica sets) and 4.2 (sharded clusters).

**Single-document operations are always atomic** — even without transactions.

**Multi-document transaction:**
\`\`\`js
const session = db.getMongo().startSession();
session.startTransaction({
  readConcern: { level: "snapshot" },
  writeConcern: { w: "majority" }
});

try {
  const accounts = session.getDatabase("bank").accounts;

  accounts.updateOne(
    { _id: "sender" },
    { $inc: { balance: -100 } },
    { session }
  );

  accounts.updateOne(
    { _id: "receiver" },
    { $inc: { balance: 100 } },
    { session }
  );

  session.commitTransaction();
} catch (err) {
  session.abortTransaction();
} finally {
  session.endSession();
}
\`\`\`

**Transaction limits:**
- Maximum 1000 documents modified per transaction
- Maximum 16MB transaction (oplog entry size limit)
- Timeout: 60 seconds by default (\`transactionLifetimeLimitSeconds\`)
- Use sparingly — transactions add overhead vs single-doc operations

**Read Concern levels:**
- \`local\` — Latest data (may rollback)
- \`majority\` — Data acknowledged by majority (durable)
- \`snapshot\` — Consistent point-in-time view (required in transactions)
- \`linearizable\` — Most up-to-date data (only with primary, slow)`
      },
      {
        title: "Change Streams",
        content: `**Change Streams** allow applications to subscribe to real-time data changes without polling. Available on replica sets and sharded clusters (MongoDB 3.6+).

\`\`\`js
const changeStream = db.orders.watch();
changeStream.forEach(change => {
  print(JSON.stringify(change));
});

const pipeline = [
  { $match: { operationType: { $in: ["insert", "update"] } } }
];
const stream = db.orders.watch(pipeline);

// Watch with resume token (survive restarts)
const stream = db.orders.watch([], {
  resumeAfter: lastResumeToken,
  fullDocument: "updateLookup"
});
\`\`\`

**Change event fields:**
- \`operationType\` — insert, update, delete, replace, invalidate
- \`fullDocument\` — The new document
- \`documentKey\` — The \`_id\` of the changed document
- \`updateDescription.updatedFields\` — What fields changed
- \`_id\` — Resume token

**Use cases:**
- Real-time notifications
- Audit logging
- Cache invalidation
- ETL pipelines (feed changes to Kafka, Elasticsearch, etc.)
- Triggers / event-driven architecture`
      },
      {
        title: "Version Upgrades & FCVersion",
        content: `**Feature Compatibility Version (FCV)** — Controls which features the database can use.

\`\`\`js
db.adminCommand({ getParameter: 1, featureCompatibilityVersion: 1 })
db.adminCommand({ setFeatureCompatibilityVersion: "7.0" })
db.adminCommand({ setFeatureCompatibilityVersion: "6.0" })
\`\`\`

**Rolling Upgrade Process (zero-downtime):**
1. Upgrade secondaries one at a time (wait for each to sync)
2. Step down primary: \`rs.stepDown()\`
3. Upgrade old primary (now secondary)
4. Upgrade FCV: \`setFeatureCompatibilityVersion\`

**Patch Management:**
\`\`\`bash
mongod --version
db.version()
\`\`\`
Atlas: patch upgrades applied automatically with maintenance windows.
On-prem: plan rolling restarts for each patch.`
      }
    ]
  },
  {
    id: "atlas",
    label: "MongoDB Atlas",
    icon: "☁️",
    sections: [
      {
        title: "Atlas Architecture & Tiers",
        content: `**MongoDB Atlas** = fully managed cloud MongoDB service (AWS, GCP, Azure).

**Cluster Tiers:**
- **M0 (Free)** — 512MB storage, shared infrastructure. Dev/test only.
- **M2/M5** — Shared, limited features
- **M10+** — Dedicated instances, full feature access
- **M30+** — Production-grade, HA replica sets
- **Serverless** — Pay-per-operation, auto-scales to zero

**Key Atlas features:**
- **Atlas Search** — Full-text search powered by Apache Lucene
- **Atlas Vector Search** — AI/ML similarity search
- **Atlas Data Lake** — Query data in S3/Azure Blob/GCS directly
- **Atlas Online Archive** — Automatically tier cold data to object storage
- **Atlas Charts** — Built-in data visualization
- **Atlas App Services** — Serverless functions, triggers, GraphQL

**Atlas Backup:**
- Continuous backup with PITR (M10+)
- Snapshot retention: hourly, daily, weekly, monthly
- Cross-region backup storage

**Atlas Monitoring:**
- Real-time metrics dashboard
- Alerts (CPU, connections, replication lag, etc.)
- Performance Advisor — recommends indexes based on query patterns
- Query Profiler — visual slow query analysis`
      },
      {
        title: "Atlas Operations",
        content: `**Connecting to Atlas:**
\`\`\`bash
mongodb+srv://username:password@cluster.mongodb.net/mydb?retryWrites=true&w=majority
\`\`\`

**Atlas CLI:**
\`\`\`bash
atlas auth login
atlas clusters list
atlas clusters describe MyCluster
atlas clusters pause MyCluster
atlas clusters resume MyCluster
atlas dbusers list
atlas dbusers create --username appUser --password secret --role readWrite@mydb
atlas accessLists create 10.0.0.1/32 --comment "Office IP"
atlas backups snapshots list MyCluster
atlas backups restores start pointInTime --clusterName MyCluster --pointInTimeUTCMillis 1700000000000
\`\`\`

**Atlas Triggers** — Serverless functions triggered by database events:
- Database Triggers (via change streams)
- Authentication Triggers
- Scheduled Triggers (cron)

**Multi-Cloud Clusters:**
- Distribute replica set members across AWS + GCP + Azure
- Ultimate resilience against cloud provider outages
- Available from M10+`
      },
      {
        title: "Atlas vs On-Premises",
        content: `| Feature | Atlas | On-Premises |
|---|---|---|
| Backup | Automated, continuous | Manual setup required |
| Upgrades | Managed rolling upgrades | Manual rolling upgrade |
| Monitoring | Built-in dashboard | mongostat/mongotop/Ops Manager |
| Scaling | UI/API slider | Add nodes manually |
| Security | Managed TLS, IP whitelist | Manual TLS, firewall |
| Storage | Auto-scaling | Manual disk management |

**MongoDB Ops Manager** (on-prem management):
- Backup automation
- Monitoring and alerting
- Automated rolling upgrades
- Agent-based, deployed in your infrastructure

**Key on-prem mongod.conf:**
\`\`\`yaml
systemLog:
  destination: file
  path: /var/log/mongodb/mongod.log
  logAppend: true
storage:
  dbPath: /var/lib/mongodb
  wiredTiger:
    engineConfig:
      cacheSizeGB: 8
net:
  port: 27017
  bindIp: 127.0.0.1
replication:
  replSetName: "rs0"
security:
  authorization: enabled
  keyFile: /etc/mongodb/keyfile
operationProfiling:
  slowOpThresholdMs: 100
  mode: slowOp
\`\`\``
      }
    ]
  },
  {
    id: "leadership",
    label: "Team Lead Topics",
    icon: "👑",
    sections: [
      {
        title: "DBA Team Lead Responsibilities",
        content: `**Technical Leadership:**
- Final decision-maker on MongoDB configuration changes
- Review and approve schema design decisions from developers
- Set standards for index strategy, write concern, read preference
- Own the on-call rotation and incident response process
- Drive capacity planning and growth projections

**Code Review Anti-patterns to catch:**
\`\`\`js
// ❌ Filtering in app code
const allUsers = await db.users.find({}).toArray();
const adults = allUsers.filter(u => u.age >= 18);

// ✅ Filter in MongoDB
const adults = await db.users.find({ age: { $gte: 18 } }).toArray();

// ❌ N+1 queries
for (const order of orders) {
  const user = await db.users.findOne({ _id: order.userId });
}

// ✅ Batch fetch
const userIds = orders.map(o => o.userId);
const users = await db.users.find({ _id: { $in: userIds } }).toArray();
\`\`\`

**Incident Response Process:**
1. Identify — replication lag, query spike, disk pressure, connection storm?
2. Triage — \`db.currentOp()\`, \`rs.status()\`, \`mongostat\`
3. Mitigate — kill long-running ops, scale up, add index in background
4. Resolve — root cause fix
5. Post-mortem — document and prevent recurrence`
      },
      {
        title: "Data Pipeline Integration",
        content: `**Change Streams + Kafka:**
\`\`\`json
{
  "name": "mongo-source",
  "config": {
    "connector.class": "com.mongodb.kafka.connect.MongoSourceConnector",
    "connection.uri": "mongodb://host:27017",
    "database": "mydb",
    "collection": "orders",
    "pipeline": "[{\\"$match\\":{\\"operationType\\":\\"insert\\"}}]"
  }
}
\`\`\`

**mongodump → S3 → Airflow:**
\`\`\`python
from airflow.operators.bash import BashOperator

extract_mongo = BashOperator(
    task_id='extract_mongo',
    bash_command='''
      mongodump --uri="{{ var.value.mongo_uri }}" \\
        --db=mydb --collection=orders \\
        --query='{"createdAt":{"$gte":{"$date":"{{ ds }}T00:00:00Z"}}}' \\
        --out=/tmp/mongo_extract/{{ ds }}/
    ''',
)
\`\`\`

**MongoDB Spark Connector:**
\`\`\`python
df = spark.read.format("mongodb") \\
    .option("uri", "mongodb://host:27017") \\
    .option("database", "mydb") \\
    .option("collection", "orders") \\
    .load()
\`\`\`

**Liquibase for MongoDB:**
\`\`\`yaml
# liquibase.properties
url: mongodb://localhost:27017/mydb
changeLogFile: db.changelog.xml
\`\`\``
      },
      {
        title: "Interview Q&A",
        content: `**Q: How do you handle a secondary that falls significantly behind the primary?**
A: Check \`rs.printSecondaryReplicationInfo()\` for lag. Investigate CPU/IO pressure, oplog size, blocking ops. Options: increase oplog size, add read capacity, resolve slow ops, check network bandwidth.

**Q: A developer reports very slow queries. What's your approach?**
A: 1) Check profiler (\`system.profile\`). 2) Run \`explain("executionStats")\`. 3) Check for COLLSCAN or high \`totalDocsExamined/nReturned\`. 4) Review existing indexes. 5) Build appropriate index. 6) Verify improvement.

**Q: Difference between w:1 and w:"majority"?**
A: \`w:1\` = primary acknowledges; data may be lost if primary crashes before replicating. \`w:"majority"\` = majority of voting members acknowledged; survives primary failure.

**Q: How do you choose a shard key?**
A: Need high cardinality, good write distribution, supports query patterns. Avoid monotonically increasing values. Consider compound shard key. Cannot change after sharding.

**Q: How do you perform a zero-downtime major version upgrade?**
A: 1) Upgrade secondaries one at a time. 2) Wait for each to sync. 3) Step down primary. 4) Upgrade old primary. 5) Update FCV. Test drivers and app compatibility first.

**Q: When should you use transactions?**
A: When you need atomicity across multiple documents/collections. Single-document ops are already atomic. Use sparingly — transactions add overhead. Be aware of 1000-doc limit and 60-second timeout.

**Q: Backup strategy for a critical production database?**
A: Layered — Atlas automated backups with PITR, or filesystem snapshots on secondaries for on-prem. Validate by restoring to test env regularly. Monitor oplog window. Test RTO/RPO. Store backups in separate region.`
      }
    ]
  }
];

const colorMap = {
  architecture: { bg: "#0f172a", accent: "#38bdf8", light: "#e0f2fe" },
  crud: { bg: "#0f1b0f", accent: "#4ade80", light: "#dcfce7" },
  indexes: { bg: "#1a0f2e", accent: "#a78bfa", light: "#ede9fe" },
  "ha-dr": { bg: "#1a0a0a", accent: "#f87171", light: "#fee2e2" },
  performance: { bg: "#1a1200", accent: "#fbbf24", light: "#fef3c7" },
  security: { bg: "#0a1a1a", accent: "#34d399", light: "#d1fae5" },
  schema: { bg: "#1a0f1a", accent: "#f472b6", light: "#fce7f3" },
  transactions: { bg: "#0f1a1a", accent: "#22d3ee", light: "#cffafe" },
  atlas: { bg: "#0a0f1a", accent: "#60a5fa", light: "#dbeafe" },
  leadership: { bg: "#1a1000", accent: "#fb923c", light: "#ffedd5" },
};

function CodeBlock({ code }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div style={{ position: "relative", margin: "12px 0" }}>
      <button
        onClick={handleCopy}
        style={{
          position: "absolute", top: 8, right: 8, zIndex: 2,
          background: copied ? "#22c55e" : "#334155",
          color: "#fff", border: "none", borderRadius: 4,
          padding: "2px 8px", fontSize: 11, cursor: "pointer", fontFamily: "monospace"
        }}
      >{copied ? "Copied!" : "Copy"}</button>
      <pre style={{
        background: "#0d1117", color: "#e6edf3", padding: "16px",
        borderRadius: 8, overflowX: "auto", fontSize: 12.5,
        lineHeight: 1.6, margin: 0, fontFamily: "'Fira Code', 'Cascadia Code', monospace",
        border: "1px solid #21262d"
      }}>{code}</pre>
    </div>
  );
}

function renderContent(content, accent) {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith("```")) {
      const code = part.replace(/^```\w*\n?/, "").replace(/```$/, "");
      return <CodeBlock key={i} code={code} />;
    }
    const lines = part.split("\n");
    return (
      <div key={i}>
        {lines.map((line, j) => {
          if (!line.trim()) return <div key={j} style={{ height: 6 }} />;
          const formatted = line
            .replace(/\*\*(.*?)\*\*/g, (_, t) => `<strong style="color:${accent}">${t}</strong>`)
            .replace(/`([^`]+)`/g, (_, t) => `<code style="background:#1e293b;color:#7dd3fc;padding:1px 5px;border-radius:3px;font-size:12px;font-family:monospace">${t}</code>`);
          const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("* ");
          const isNumbered = /^\d+\.\s/.test(line.trim());

          if (isBullet) {
            return (
              <div key={j} style={{ display: "flex", gap: 8, marginBottom: 4, paddingLeft: 8 }}>
                <span style={{ color: accent, flexShrink: 0, marginTop: 1 }}>◆</span>
                <span style={{ color: "#cbd5e1", fontSize: 13.5, lineHeight: 1.65 }}
                  dangerouslySetInnerHTML={{ __html: formatted.replace(/^[-*]\s(\[ \]|\[x\])?\s*/, "") }} />
              </div>
            );
          }
          if (isNumbered) {
            const num = line.match(/^(\d+)\./)[1];
            return (
              <div key={j} style={{ display: "flex", gap: 8, marginBottom: 4, paddingLeft: 8 }}>
                <span style={{ color: accent, flexShrink: 0, fontWeight: 700, minWidth: 20 }}>{num}.</span>
                <span style={{ color: "#cbd5e1", fontSize: 13.5, lineHeight: 1.65 }}
                  dangerouslySetInnerHTML={{ __html: formatted.replace(/^\d+\.\s/, "") }} />
              </div>
            );
          }
          return (
            <p key={j} style={{ color: "#cbd5e1", fontSize: 13.5, lineHeight: 1.7, margin: "3px 0" }}
              dangerouslySetInnerHTML={{ __html: formatted }} />
          );
        })}
      </div>
    );
  });
}

export default function MongoDBGuide() {
  const [activeTab, setActiveTab] = useState("architecture");
  const [openSections, setOpenSections] = useState({ 0: true });
  const colors = colorMap[activeTab];
  const topic = topics.find(t => t.id === activeTab);

  const toggleSection = (i) => {
    setOpenSections(prev => ({ ...prev, [i]: !prev[i] }));
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#020617",
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      color: "#f1f5f9"
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        borderBottom: "1px solid #1e293b",
        padding: "20px 24px 0"
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
            <span style={{ fontSize: 28 }}>🍃</span>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", color: "#f8fafc" }}>
                MongoDB DBA Team Lead — Interview Prep
              </h1>
              <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
                Complete Study Guide · 10 Topics
              </p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div style={{ display: "flex", gap: 2, marginTop: 16, overflowX: "auto", paddingBottom: 0 }}>
            {topics.map(t => {
              const isActive = t.id === activeTab;
              const c = colorMap[t.id];
              return (
                <button
                  key={t.id}
                  onClick={() => { setActiveTab(t.id); setOpenSections({ 0: true }); }}
                  style={{
                    background: isActive ? c.accent : "transparent",
                    color: isActive ? "#000" : "#94a3b8",
                    border: "none",
                    borderRadius: "8px 8px 0 0",
                    padding: "8px 12px",
                    fontSize: 12,
                    fontWeight: isActive ? 700 : 500,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    transition: "all 0.15s",
                    display: "flex", alignItems: "center", gap: 5
                  }}
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px" }}>
        {/* Topic Header */}
        <div style={{
          background: `linear-gradient(135deg, ${colors.bg} 0%, #0f172a 100%)`,
          border: `1px solid ${colors.accent}22`,
          borderRadius: 12,
          padding: "16px 20px",
          marginBottom: 20,
          display: "flex", alignItems: "center", gap: 12
        }}>
          <span style={{ fontSize: 32 }}>{topic.icon}</span>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: colors.accent }}>
              {topic.label}
            </h2>
            <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
              {topic.sections.length} sections · click to expand
            </p>
          </div>
        </div>

        {/* Sections */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {topic.sections.map((section, i) => (
            <div key={i} style={{
              background: "#0f172a",
              border: `1px solid ${openSections[i] ? colors.accent + "44" : "#1e293b"}`,
              borderRadius: 10,
              overflow: "hidden",
              transition: "border-color 0.2s"
            }}>
              <button
                onClick={() => toggleSection(i)}
                style={{
                  width: "100%", textAlign: "left",
                  background: openSections[i] ? `${colors.bg}` : "transparent",
                  border: "none", padding: "14px 18px",
                  cursor: "pointer", display: "flex",
                  justifyContent: "space-between", alignItems: "center"
                }}
              >
                <span style={{ fontWeight: 700, fontSize: 14.5, color: openSections[i] ? colors.accent : "#cbd5e1" }}>
                  {section.title}
                </span>
                <span style={{ color: colors.accent, fontSize: 18, lineHeight: 1 }}>
                  {openSections[i] ? "−" : "+"}
                </span>
              </button>
              {openSections[i] && (
                <div style={{ padding: "4px 18px 18px", borderTop: `1px solid ${colors.accent}22` }}>
                  {renderContent(section.content, colors.accent)}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 24, padding: "12px 16px",
          background: "#0f172a", borderRadius: 8,
          border: "1px solid #1e293b", textAlign: "center"
        }}>
          <p style={{ margin: 0, color: "#475569", fontSize: 12 }}>
            10 topic areas · architecture · queries · indexes · HA/DR · performance · security · schema · transactions · Atlas · team leadership
          </p>
        </div>
      </div>
    </div>
  );
}
