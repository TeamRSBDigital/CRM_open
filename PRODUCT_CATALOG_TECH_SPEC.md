# Commerce Intelligence OS
## Product Catalog & PIM Module Technical Specification
### Production-Ready Enterprise Domain-Driven Design & High-Throughput Catalog Engine

---

## 1. Context Boundaries & Architecture Style

The **Product Catalog (PIM) Module** is designed using a strictly decoupled **Modular Monolith** architecture styled around **Domain-Driven Design (DDD)**. To guarantee sub-500ms transaction speeds and zero data leaks, the Catalog module maintains independent tables, cached keyspaces, and private memory pools. Direct cross-database joins from external modules (e.g., `Orders` or `Billing`) are strictly blocked. 

```
                                  +-----------------------+
                                  |   External Client/API |
                                  +-----------+-----------+
                                              |
                                              ▼ (JWT + Tenant Context Headers)
                                  +-----------------------+
                                  |   Catalog Controller  |
                                  +-----------+-----------+
                                              |
                                              ▼ (Zod Input Validation)
                                  +-----------------------+
                                  |  Application Service  |
                                  +-----------+-----------+
                                              |
                     ┌────────────────────────┴────────────────────────┐
                     ▼                                                 ▼
        +-------------------------+                       +-------------------------+
        |   Domain Hierarchy      |                       |   Product Inventory     |
        |   Engine (Adjacency)    |                       |   Context (Decoupled)   |
        +-------------------------+                       +-------------------------+
```

### 1.1 Bounded Context Ownership
The Catalog module owns and exclusively governs the life cycle of:
*   **Categories & Sub-Categories** (Recursive Adjacency list tree models)
*   **Brands & Brand Aliases**
*   **Collections** (Static lists and dynamically compiled SQL query templates)
*   **Attributes & Custom Attribute Values** (Multi-typed metadata definitions)
*   **Tags & Product Labels**
*   **Manufacturers** (Supply origins and GTIN maps)

---

## 2. Directory & Folder Structure

```
/src/modules/catalog/
├── controllers/             # HTTP Route Handlers, payload mapping, and context binding
│   ├── category.controller.ts
│   ├── brand.controller.ts
│   ├── attribute.controller.ts
│   └── collection.controller.ts
├── services/                # Business logic and domain transactional orchestrators
│   ├── hierarchy.service.ts # Custom tree traversal and nested paths engine
│   ├── collection.service.ts
│   └── public-catalog.service.ts # Public API boundaries contract
├── repositories/            # Direct SQL/ORM client mappings
│   ├── category.repository.ts
│   └── attribute.repository.ts
├── validators/              # Input sanitization and schema schemas (Zod)
│   ├── category.validator.ts
│   └── attribute.validator.ts
├── dtos/                    # Immutable transfer objects across boundaries
│   ├── merge-categories.dto.ts
│   └── update-attribute.dto.ts
├── mappers/                 # Strip internal system database schemas before serialization
│   └── catalog.mapper.ts
├── queues/                  # BullMQ cluster job definitions
│   ├── hierarchy-rebuild.processor.ts
│   └── channel-sync.processor.ts
└── types/                   # Unified TypeScript interfaces and standard types
    └── index.ts
```

---

## 3. Public Service Boundary & Integration Interfaces

External modules interface strictly with the Catalog via clean public contracts. Direct raw queries to catalog tables from outside the module are forbidden:

```typescript
export interface ICatalogPublicService {
  /**
   * Resolves the full canonical breadcrumb path and mapped tags for a product.
   * Target latency: < 50ms
   */
  resolveProductTaxonomy(
    companyId: string,
    productId: string
  ): Promise<{ canonicalUrl: string; categories: string[]; labels: string[] }>;

  /**
   * Validates dynamic attribute compliance against a target category specification.
   */
  validateAttributesForCategory(
    companyId: string,
    categoryId: string,
    attributes: Array<{ attributeId: string; value: any }>
  ): Promise<{ isValid: boolean; errors?: string[] }>;

  /**
   * Compiles and resolves live products matching a Dynamic Collection query template.
   */
  resolveDynamicCollectionProducts(
    companyId: string,
    collectionId: string,
    limit: number,
    offset: number
  ): Promise<{ productIds: string[]; total: number }>;
}
```

---

## 4. API Endpoint Matrix

All routes are fully stateless, versioned, and return standard request/response payloads:

| HTTP Verb | Path | Auth Scope | Functionality |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/v1/catalog/categories/tree` | `catalog:read` | Returns compiled, cached category hierarchy tree. |
| **POST** | `/api/v1/catalog/categories/merge` | `catalog:write` | Initiates ACID transaction to merge Category B into A. |
| **POST** | `/api/v1/catalog/categories/split` | `catalog:write` | Splits child subcategories into newly created parent branches. |
| **POST** | `/api/v1/catalog/attributes` | `catalog:write` | Declares a new global or category-specific attribute model. |
| **GET** | `/api/v1/catalog/search` | `catalog:read` | Executes fuzzy trigram keyword autocomplete search. |

### 4.1 Request Headers Standard
```http
Authorization: Bearer <JWT_TOKEN>
X-Company-ID: b01cb298-7cc9-4112-9c10-e7f01c80ea21
X-Workspace-ID: d47120bc-6512-402b-a192-3bc102cd8bfa
X-Request-ID: req_clg_29a10cb234
X-Client-Timezone: Asia/Dhaka
```

---

## 5. Advanced Category Hierarchy Engine Design

To support unlimited nested category operations, the catalog utilizes a Hybrid Adjacency List model paired with explicit materialized paths stored in the database.

```
   [ Parent: Root ] (Path: "1")
          │
          └── [ Child: Menswear ] (Path: "1.5")
                    │
                    └── [ Sub-Child: Shirts ] (Path: "1.5.12")
```

### 5.1 Cycle Prevention & DFS Inspection Algorithm
Before committing any parental re-assignment (e.g., moving subtrees), the Hierarchy Service runs a non-recursive depth-first cycle validation search:

```typescript
function detectCircularPath(
  nodesMap: Map<string, string>, // Maps childId -> parentId
  startNodeId: string,
  proposedParentId: string
): boolean {
  let currentParentId = proposedParentId;
  while (currentParentId) {
    if (currentParentId === startNodeId) {
      return true; // Cycle detected! proposed parent is a descendant of startNode.
    }
    currentParentId = nodesMap.get(currentParentId) || "";
  }
  return false; // Path is safe.
}
```

### 5.2 Subtree Relocation & Rebuilding Transaction
*   Moving a node from Parent X to Parent Y automatically triggers a cascading rebuild of the `materializedPath` variable for all descendants within a single database transaction block.
*   To prevent table locks, tree rebuilds affecting more than **1,000 sub-nodes** are offloaded to asynchronous background tasks handled by BullMQ workers.

---

## 6. High-Performance Auto-Complete Search Architecture

 Faux auto-complete queries resolve in under **100ms** by utilizing secondary memory layers:

```
                  +--------------------------------+
                  |    Search / Autocomplete API   |
                  +---------------+----------------+
                                  |
                        (Look Up Redis Trie)
                                  ▼
                   [ Match Found? Yes ] ──► Return List
                                  │
                                  ▼ No (Fuzzy Search)
                  +---------------+----------------+
                  |     PostgreSQL Gin Trigram     |
                  +---------------+----------------+
```

### 6.1 Search Index Configuration
*   **Trigram Indexing:** PostgreSQL GIN trigram indexes (`pg_trgm`) are created across combined name, slug, and alias search columns:
    ```sql
    CREATE INDEX idx_catalog_search_trgm ON catalog_entities USING gin (search_vector gin_trgm_ops);
    ```
*   **Redis autocomplete tries:** Prefills standard search keywords, allowing matching characters to return instantly on typing.

---

## 7. Caching & Invalidation Architecture

*   **Caching Strategy:** Caches read-heavy structures (e.g., Category Tree, Active Brands) to reduce relational lookups.
*   **Key Namespaces:**
    *   `company:{companyId}:catalog:category_tree`
    *   `company:{companyId}:catalog:autocomplete:{query_hash}`
*   **Write Purge Loop:** Any write operation (e.g., merge, split, category schedule trigger, manual attribute update) immediately fires cache eviction patterns across active key namespaces before returning the HTTP response.

---

## 8. Asynchronous Processing Queue Architecture (BullMQ)

High-latency batch configurations execute safely on background threads:

```
  ┌───────────────────────┐      ┌───────────────┐      ┌─────────────────────────┐
  │ Merge Subtrees Demand ├─────►│ BullMQ Master │ ───► │ Background Rebuild      │
  │ (10,000 Descendants)  │      │ Rebuild Queue │      │ Worker Worker           │
  └───────────────────────┘      └───────────────┘      └────────────┬────────────┘
                                                                     │
                                                                     ▼
                                                        [ Commit Transaction Blocks ]
```

### 8.1 Active Background Queues
1.  **`catalog-hierarchy-rebuild`:** Calculates canonical path arrays and re-indexes sorting sequences for nested tree shifts.
2.  **`catalog-import-processor`:** Validates and commits bulk spreadsheets up to 100,000 entries. Runs in transactional batch blocks.
3.  **`channel-mapping-sync`:** Fires real-time webhooks syncing taxonomy definitions to external platforms (WooCommerce, Facebook Commerce, TikTok Shop).

---

## 9. Integration Mapping Adapters

Third-party integrations communicate using the standard Adapter Pattern:

```
                     ┌─────────────────────────┐
                     │   Core Catalog Domain   │
                     └────────────┬────────────┘
                                  │
                                  ▼ (Standardized Schema)
                     ┌─────────────────────────┐
                     │    Channel Translator   │
                     └────────────┬────────────┘
                                  │
            ┌─────────────────────┼─────────────────────┐
            ▼                     ▼                     ▼
┌───────────────────────┐ ┌───────────────┐ ┌───────────────────────┐
│  WooCommerce Adapter  │ │  TikTok Shop  │ │ Google Merchant Center│
└───────────────────────┘ └───────────────┘ └───────────────────────┘
```

*   **Taxonomic Mapping Tables:** Stores translation schemas mapping internal categories to third-party marketplaces (e.g., maps ID `102` to Google Category ID `166`).
*   **Attribute Translation Registry:** Resolves custom swatches, sizes, or dropdown variables into structural equivalents required by Shopify or WooCommerce formats.

---

## 10. Audit, Security & Observability

### 10.1 Structured Security Framework
*   **Input Sanitization:** Deep text sanitization filters HTML/JavaScript patterns from inputs, preventing Cross-Site Scripting (XSS).
*   **Company Context Guards:** Every repository query automatically asserts `companyId` parameters, ensuring strict multi-tenant isolation.
*   **API Rate Limiting:** Enforces strict limits: **60 requests per minute** on write routes, **300 requests per minute** on search and tree retrieval routes.

### 10.2 Structured Logs
All operational logs write to stdout in Pino JSON format:
```json
{
  "timestamp": "2026-07-18T10:41:50.041Z",
  "level": 30,
  "service": "catalog-tech-spec",
  "correlationId": "corr_clg_812a1f0a",
  "event": "CATEGORY_MERGE_TX_COMMIT",
  "meta": {
    "sourceId": "cat_b82a",
    "targetId": "cat_a901",
    "remappedProductsCount": 412,
    "durationMs": 145
  }
}
```

---

## 11. Testing & QA Matrix

*   **Unit Tree Tests:** Verifies that circular parent-child reassignments are correctly blocked.
*   **Concurrency Verification:** Evaluates the behavior of multiple operators editing nested category structures simultaneously, ensuring conflicts are handled gracefully via optimistic locking.
*   **Performance Benchmarking:** Validates that search and autocomplete latency queries remain under **100ms** under high request volumes.

---
*End of Technical Specification.*
