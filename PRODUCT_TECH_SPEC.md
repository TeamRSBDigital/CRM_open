# Commerce Intelligence OS
## Product Management Technical Architecture & Systems Specification
### Production-Ready Modular Monolith Design for Bangladesh & Global Scale SaaS

---

## 1. Modular Monolith Boundaries & Folder Structure

To ensure independent module deployability, scaling, and eventual microservices migration, the Product Module operates as a strictly bounded context. It communicates with outside modules (e.g., `Orders`, `Customers`, `Billing`) exclusively through public asynchronous events or explicit API/Service contract interfaces. Direct database joins across module domains are strictly prohibited.

```
/src/modules/product/
├── config/                  # Static constants, feature flags, and module configurations
│   └── constants.ts
├── controllers/             # HTTP Route handlers and request/response orchestration
│   ├── product.controller.ts
│   ├── category.controller.ts
│   ├── stock.controller.ts
│   └── import.controller.ts
├── services/                # Core business transactions and domain services
│   ├── product.service.ts
│   ├── stock.service.ts
│   ├── media.service.ts
│   └── public.service.ts    # Public contracts exposed to other modules
├── repositories/            # Encapsulated database operations (Prisma abstraction)
│   ├── product.repository.ts
│   └── stock.repository.ts
├── validators/              # Zod schema definitions for payload integrity
│   ├── product.validator.ts
│   └── import.validator.ts
├── dtos/                    # Data Transfer Objects for inputs and outputs
│   ├── create-product.dto.ts
│   └── update-stock.dto.ts
├── mappers/                 # Converts DB entities to DTOs or API payloads
│   └── product.mapper.ts
├── queues/                  # BullMQ workers for heavy background calculations
│   ├── image.processor.ts
│   └── import.processor.ts
├── events/                  # Pub/Sub publishers and handlers
│   ├── product.publisher.ts
│   └── order-completed.listener.ts
└── types/                   # Module-specific TypeScript type definitions
    └── index.ts
```

---

## 2. Component Responsibility Contracts

*   **Controllers:** Route HTTP traffic, authenticate incoming headers, translate raw request variables into DTOs, and delegate transactional orchestration to Domain Services.
*   **Services:** Handle core business rules, enforce isolation policies, manage transaction boundaries (commits/rollbacks), and trigger event dispatches.
*   **Repositories:** Provide clean, direct database abstraction over the Prisma client. They encapsulate database indexing, query optimization, raw parameter bindings, and logical queries.
*   **Validators:** Zod-based schemas that filter incoming payloads. They perform schema validation, type checking, string sanitation, and format matching.
*   **DTOs:** Typed containers that ensure immutable inputs across software boundaries, preventing mass-assignment security vulnerabilities.
*   **Mappers & Transformers:** Strip sensitive internal structural indicators (e.g., internal auto-increment primary keys, tenant hashes) before sending payloads to client layers.

---

## 3. Public Service Interface (Module Boundaries Contract)

Other modules must never call the internal methods of the product context. They can only interface through the public service contract:

```typescript
export interface IProductPublicService {
  /**
   * Called by Order Module to verify inventory availability before checkout commit.
   * Target latency: < 30ms
   */
  verifyAndReserveStock(
    companyId: string,
    workspaceId: string,
    items: Array<{ sku: string; quantity: number }>
  ): Promise<{ success: boolean; transactionId: string; errors?: string[] }>;

  /**
   * Called by Order Module to release reserved stock when an order is cancelled.
   */
  releaseReservedStock(
    companyId: string,
    transactionId: string
  ): Promise<{ success: boolean }>;

  /**
   * Called by Order Module to permanently deplete reserved stocks when dispatch is confirmed.
   */
  confirmStockDepletion(
    companyId: string,
    transactionId: string
  ): Promise<{ success: boolean }>;

  /**
   * Resolves basic product info and masked pricing for the Checkout/POS engine.
   */
  resolveCatalogItems(
    companyId: string,
    skus: string[],
    role: string
  ): Promise<Array<{ sku: string; price: number; name: string }>>;
}
```

---

## 4. API Contract & Payload Standards

All endpoints are versioned, predictable, stateless REST interfaces.

### 4.1 Standard Headers Map
```http
Authorization: Bearer <JWT_ACCESS_TOKEN>
X-Company-ID: fb9f8ee1-d24e-4f0b-bf38-552da104a3bb
X-Workspace-ID: c869f7a0-07bf-4e78-9043-43c2c77d4469
X-Request-ID: req_9a102bc84f0e
X-Client-Timezone: Asia/Dhaka
Content-Type: application/json
```

### 4.2 Standard Request Pipeline Flow
```
 [ HTTP Request ]
        │
        ▼
 1. JWT Security Validation  ➔ Checks token structure, lifetime, and signature.
        │
        ▼
 2. Tenant Context Resolver  ➔ Enforces payload.companyId matches X-Company-ID.
        │
        ▼
 3. Permission Gatekeeper    ➔ Matches actor role matrix bits (e.g., catalog:create).
        │
        ▼
 4. Input Validator (Zod)    ➔ Performs sanitation, type checks, and schema parsing.
        │
        ▼
 5. Business Guard Rules     ➔ Performs multi-entity state checks (e.g., unique SKU).
        │
        ▼
 6. DB Repository Transaction➔ Commits operation safely within a secure boundary.
```

### 4.3 Standard Success Response Payload
```json
{
  "success": true,
  "message": "Product created successfully.",
  "data": {
    "uuid": "d8a1f810-7212-4011-80a1-438902cb60fa",
    "name": "Cotton Polo Shirt Premium",
    "sku": "POLO-PREM-001",
    "sellingPrice": 1250.00,
    "status": "Active"
  },
  "meta": {
    "requestId": "req_9a102bc84f0e",
    "timestamp": "2026-07-18T10:33:55Z"
  }
}
```

### 4.4 Standard Paginated Error Payload
```json
{
  "success": false,
  "message": "Validation constraints failed.",
  "errors": [
    {
      "field": "sellingPrice",
      "code": "ERR_VAL_NEGATIVE_PRICE",
      "detail": "Selling price cannot be less than 0.00 BDT."
    }
  ],
  "meta": {
    "requestId": "req_9a102bc84f0e",
    "timestamp": "2026-07-18T10:33:55Z"
  }
}
```

---

## 5. ACID Transaction Boundaries & Concurrency Control

### 5.1 Business Transaction Bounds
1.  **Product Creation (Variable):** Runs inside a single database transaction context. If any individual child SKU creation fails (e.g., due to duplicate SKU conflicts), the parent product wrapper and all successfully processed sibling rows are instantly rolled back.
2.  **Stock Adjustment Transaction:** Updates to warehouse quantities utilize explicit **Optimistic Locking** columns via a `version` attribute:
    $$\text{Update Criteria} \Rightarrow \text{SET stock = new\_stock, version = version + 1 WHERE id = id AND version = current\_version}$$
    If version mismatch occurs due to a concurrent write, the application handles a retry loop up to **3 attempts** before failing.

### 5.2 Idempotency Gate
*   Critical mutating endpoints (e.g., `/api/products/import`, `/api/products/stock/adjust`) require an `Idempotency-Key` header.
*   The API gateway stores the key in Redis with a **1-hour TTL**. Any duplicate keys matching concurrent threads are blocked, returning the cached response from the original execution.

---

## 6. High-Performance Search Architecture

To achieve `< 300ms` search capabilities on database catalogs scales up to 1,000,000 SKUs:

```
                  +--------------------------------+
                  |       Search API Request       |
                  +---------------+----------------+
                                  |
                           (Query Redis)
                                  ▼
                     [ Cache Hit? Yes ] ──► Return Results
                                  │
                                  ▼ No
                  +---------------+----------------+
                  |     PostgreSQL Search Engine   |
                  |  Using Gin Index & Trigram     |
                  +---------------+----------------+
```

### 6.1 Database Indexing Directives
*   **Gin Indexes:** Configured on the product metadata columns using trigram search extensions to enable fuzzy matching on names, descriptions, and tags.
*   **B-Tree Indexes:** Set on high-lookup lookup keys: `sku`, `barcode`, `companyId`, `workspaceId`, and `status`.

---

## 7. Caching & Invalidating Strategy

*   **Caching Engine:** Redis Cluster keyspaces.
*   **Key Design:** `company:{companyId}:product:{productId}` and `company:{companyId}:catalog:search:{md5_query}`.
*   **Invalidation Pipelines:**
    *   Any create, update, delete, archive, or bulk action triggers an asynchronous purge event across the respective keyspace.
    *   To prevent Cache Stampedes under heavy traffic loads, cache entry expirations use sliding windows with randomized TTL offsets.

---

## 8. Asynchronous Processing Queue Architecture (BullMQ)

Heavy computational tasks are offloaded to high-throughput BullMQ background workers driven by Redis lists.

```
┌─────────────────────┐      ┌───────────────┐      ┌─────────────────────────┐
│  Client Import Request ──►│ BullMQ Master │ ──►  │ 5 Concurrent Sandbox   │
│  (10,000 CSV Rows)  │      │ Import Queue  │      │ Parser Workers          │
└─────────────────────┘      └───────────────┘      └────────────┬────────────┘
                                                                 │
                                                                 ▼
                                                    [ DB Batch Commits (1000s) ]
```

### 8.1 Queue Definitions
1.  **`image-processing` Queue:** Re-scales, compresses, and generates responsive sizes for product gallery attachments. Auto-converts to WebP.
2.  **`import-processing` Queue:** Parses massive CSV/Excel files. Reads files in streams, validates batches of 1,000, and commits items to PostgreSQL inside isolated chunks.
3.  **`channels-sync` Queue:** Publishes product price and stock updates outward to WooCommerce, Shopify, or POS channels with exponential backoff retry policies.

---

## 9. Security & Hardening Architecture

*   **Company & Workspace Tenant Segregation:** Every repository query is forced to compile with `companyId` parameters. Row-Level Security (RLS) is applied at the database pool levels where possible.
*   **Mass Assignment Protection:** Input controllers only map whitelisted parameters. Arbitrary JSON body expansion is blocked.
*   **Media Security:** Uploads bypass application processes. The server issues short-lived pre-signed POST URLs for AWS S3/Cloud Storage. S3 configurations enforce content-type limits and scan attachments for malicious scripts.

---

## 10. Unified Logging & Observability

All logs conform to a structured, JSON-based schema format handled by Pino Logger.

```json
{
  "timestamp": "2026-07-18T10:33:55.201Z",
  "level": 30,
  "service": "product-module",
  "correlationId": "corr_f9810a92b11e",
  "event": "STOCK_ADJUSTMENT_COMMIT",
  "actor": {
    "userId": "c869f7a0-07bf-4e78-9043-43c2c77d4469",
    "ip": "103.230.104.18"
  },
  "metrics": {
    "executionTimeMs": 42,
    "previousStock": 12,
    "newStock": 15
  },
  "context": {
    "sku": "POLO-PREM-001",
    "warehouseId": "wh_dhaka_01"
  }
}
```

---

## 11. Testing & QA Automation Framework

### 11.1 API & Core Transaction Checks
*   [ ] Validate that stock adjustments correctly decrement the source warehouse count and increment the target warehouse count within a single transaction block.
*   [ ] Verify concurrency: Spin up 10 simultaneous workers executing checkout operations targeting the exact same final SKU. Confirm that 0 items are double-allocated and that optimistic locking fails safely.
*   [ ] Validate that CSV dry-run parsing matches validation guidelines perfectly without writing any dirty records to PostgreSQL.

### 11.2 performance SLA Tests
*   [ ] Search engine benchmark validation: Execute search calls against 1,000,000 products. Ensure the result is resolved and returned in under **300ms**.
*   [ ] Large scale export validation: Process 100,000 catalog exports. Verify container memory usage remains flat (< 200MB) due to Node.js streaming constructs.

---

## 12. Future Scalability Plan

```
             ┌───────────────────────────────────────────────┐
             │            MODULAR MONOLITH (Current)         │
             │           Single deployable database          │
             └───────────────────────┬───────────────────────┘
                                     │ (Scale-Out Phase)
                                     ▼
             ┌───────────────────────────────────────────────┐
             │       DISTRIBUTED READ REPLICAS (PostgreSQL)  │
             │        Read queries directed to replicas      │
             └───────────────────────┬───────────────────────┘
                                     │ (Microservices Phase)
                                     ▼
             ┌───────────────────────┴───────────────────────┐
             │               DECOUPLED microservice          │
             │     - Own dedicated database (PostgreSQL)     │
             │     - Private cache (Redis keyspace)          │
             │     - Event broker message pipeline           │
             └───────────────────────────────────────────────┘
```

1.  **Distributed Read Replicas:** Read-heavy workloads (search queries, collection renders) automatically target read replicas, reserving the primary database master for transactions (checkouts, imports).
2.  **Physical Database Partitioning:** Sharding the database tables vertically using PostgreSQL partitions on the `companyId` key as tenant size scales up.
3.  **Complete Decoupled Microservice:** When scale boundaries cross 1,000,000 active transactions per day, the Product module can be lifted into an independent Node.js container with a separate database pool, communicating outwards via high-speed gRPC API structures.

---
*End of Technical Specification document.*
