# Commerce Intelligence OS
## Product Catalog & PIM Core Business Specification
### Production-Ready Enterprise Catalog Taxonomy & Attributes Specification

---

## 1. Executive Product Catalog Vision

The **Product Catalog** module serves as the single source of truth (SSOT) for catalog taxonomy, brand registries, smart collections, and custom attributes within **Commerce Intelligence OS**. It handles deep classification mappings across diverse sales channels (WooCommerce, Google Merchant Center, Facebook Catalog, TikTok Shop) while keeping product metadata structurally decoupled from sales-channel-specific variables.

### 1.1 Core Taxonomic Principle
*   **Decoupled Taxonomy:** Products never directly own the logic of categories, attributes, or brands. Instead, products reference independent, reusable, and normalized catalog entities. This ensures that modifying a category, attribute schema, or brand details instantly cascades updates to all referencing products across all mapped channels.

---

## 2. Catalog Domain Modules

The catalog consists of several key modules:
1.  **Categories & Sub-Categories:** Infinite hierarchically nested taxons defining product classifications.
2.  **Brands:** Registries for brand metadata, SEO, and manufacturer relationships.
3.  **Collections:** Flexible grouping mechanisms (manual and dynamic/smart) for merchandising.
4.  **Attributes & Attribute Values:** Normalized, multi-type variable matrices (swatches, sizes, dropdowns) for governing variations.
5.  **Tags:** Flat, color-coded taxonomies for fast micro-filtering and search indexing.
6.  **Labels:** Temporary or promotional high-density badges ("Hot", "New", "Limited").
7.  **Manufacturers:** Logistics and vendor references managing country origins, warranties, and lead times.

---

## 3. Categories Specification & Hierarchical Rules

Categories structure taxonomic trees with infinite nesting capabilities.

```
 [ Root Category ]
        │
        ├── [ Child Category A ]
        │         │
        │         └── [ Sub-Child Category A.1 ]
        │
        └── [ Child Category B ]
```

### 3.1 Category Lifecycle Statuses
*   **Draft:** Inactive and unvalidated state. Hidden from all consumer channels.
*   **Active:** Fully validated and published. Synced to WooCommerce and searchable.
*   **Hidden:** Active but bypassed from navigation menus. Direct link retrieval remains functional.
*   **Archived:** Locked historically. Products can no longer be newly assigned to archived categories.
*   **Deleted (Soft):** Flagged for deletion (`deletedAt = TIMESTAMP`). Hidden from search but easily restorable.

### 3.2 Category Operation & Modification Workflows
*   **Nesting & Sorting:** Category order is governed by a `sortOrder` integer. Reordering triggers a tree-wide recalculation of sorting coordinates.
*   **Scheduling:** Categories can be scheduled to activate or deactivate automatically using `startAt` and `endAt` timestamps (useful for seasonal promotions like Ramadan or Eid).
*   **Category Merging:** Allows merging Category B into Category A. All products referencing Category B are automatically re-assigned to Category A, and Category B is marked as Archived.
*   **Category Splitting:** Distributes children or products of Category A into newly defined Categories B and C.

---

## 4. Brand & Manufacturer Specification

Brands and manufacturers represent core taxonomic origins:
*   **Brand Profiles:** Each brand contains a name, logo, description, country of origin, official website URL, SEO metadata, and a list of brand aliases for typo-tolerant searches.
*   **Featured Flag:** If marked as `featured = true`, the brand automatically populates high-priority filter zones on customer channels.
*   **Manufacturer Registry:** Tracks raw manufacturing entities, contact lists, global trade identification numbers (GTIN), and typical logistics lead times.

---

## 5. Merchandising Collections Specification

Collections group products for promotional or navigation purposes:
*   **Manual Collections:** Static lists of products explicitly added by operators.
*   **Dynamic / Smart Collections:** Populate automatically based on query parameters:
    *   *Rules-Based:* Matches rules such as `Product.Price < 1500 BDT` AND `Product.Brand = "Steadfast"`.
    *   *Stock-Based:* Matches parameters like `Product.StockStatus = "LowStock"`.
*   **Campaign / Seasonal Collections:** Locked to active promotional windows with automated schedule-triggered channel publish queues.

---

## 6. Advanced Attributes & Swatches Engine

Attributes form the foundation of variable products. They are declared globally or mapped directly to categories:

```
+-------------------------------------------------------------------------------+
|                             Attribute Typologies                              |
+-------------------------------------------------------------------------------+
| Text     | Standard textual descriptor (e.g., Fabric: "100% Cotton")          |
| Number   | Quantifiable dimensions, weights, or capacities                    |
| Boolean  | Yes/No toggles (e.g., Waterproof: True)                            |
| Dropdown | Predefined selection lists (e.g., Sleeves: "Short", "Long")        |
| Color    | Swatches containing hex codes (e.g., Crimson: "#DC2626")           |
| Swatch   | Small image swatches for styling patterns                          |
+-------------------------------------------------------------------------------+
```

### 6.1 Attribute Scope & Inheritance
*   **Global Attributes:** Available across all categories (e.g., "Color", "Size").
*   **Category-Specific Attributes:** Only active when a product is assigned to a specific category (e.g., "Sleeve Length" only active under `Apparel ➔ Shirts`).
*   **Brand-Specific Attributes:** Active only for specific brands (e.g., "Vehicle Fitment" under auto parts brands).

---

## 7. Global Catalog Validation Guardrails

To prevent catalog corruption, the validation pipeline enforces strict rules:

| Field / Entity | Validation Rule | Violation Impact |
| :--- | :--- | :--- |
| **Category Name** | Required. Length: 2 to 100 characters. | Reject. Return `ERR_VAL_CAT_NAME`. |
| **Category Slug** | Must be unique within the company tenant context. | Reject. Return `ERR_VAL_CAT_SLUG_DUP`. |
| **Circular Nesting** | Parent category cannot reference itself or any of its child subcategories. | Block transaction. Return `ERR_VAL_CIRCULAR_REF`. |
| **Attribute Type Match** | Attribute values must conform strictly to the defined attribute type (e.g., color hex codes must match `#^[0-9A-Fa-f]{6}$`). | Reject input. Return `ERR_VAL_ATTR_TYPE_MISMATCH`. |
| **Brand Alias** | Required to prevent search dead-ends; must not match existing brand names. | Reject alias addition. |

---

## 8. Robust Error & Edge-Case Strategy

*   **Circular Hierarchies:** Evaluates tree structures before commits using depth-first search (DFS) cycle-detection algorithms. Any detected cycle blocks the write.
*   **Deleted Parent Categories:** If a parent category is archived or deleted, referencing child subcategories are automatically promoted to root level or reassigned to a designated "Uncategorized" safety node.
*   **Type Transition Guard:** Changing an attribute's type (e.g., converting "Size" from a dropdown selection list to a boolean toggle) is blocked if the attribute is active on published variable products.

---

## 9. Module Access Control & Permissions Matrix

| Permission | CEO | Admin | Manager | Agent | Read-Only |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **View Catalog** | ✔ | ✔ | ✔ | ✔ | ✔ |
| **Create Catalog Entities** | ✔ | ✔ | ✔ | ❌ | ❌ |
| **Update Catalog Metadata** | ✔ | ✔ | ✔ | ✔ | ❌ |
| **Archive Taxonomy** | ✔ | ✔ | ✔ | ❌ | ❌ |
| **Merge / Split Nodes** | ✔ | ✔ | ❌ | ❌ | ❌ |
| **Bulk Import / Export** | ✔ | ✔ | ✔ | ❌ | ❌ |

---

## 10. Asynchronous Pub/Sub Event Definitions

The catalog publishes real-time events to handle downstream changes across connected integrations:

| Event Name | Payload Attributes | Consumer Handlers |
| :--- | :--- | :--- |
| `CATALOG_CATEGORY_CREATED` | `companyId`, `categoryId`, `slug`, `actorId` | WooCommerce category sync worker, search index compiler. |
| `CATALOG_CATEGORY_MERGED` | `companyId`, `sourceId`, `targetId`, `productsCount` | Batch product re-mapper queue, active cache purging. |
| `CATALOG_ATTRIBUTE_UPDATED` | `companyId`, `attributeId`, `alteredField`, `actorId` | Variations sync workers, channels cache purger. |
| `CATALOG_TAGS_MERGED` | `companyId`, `sourceTag`, `targetTag`, `actorId` | Product tagging worker, elasticsearch index updater. |

---

## 11. Channel Integration & Mapping Standards

The Product Catalog maps structures to third-party marketplaces and sales engines:
*   **WooCommerce Sync Adapter:** Maps nested category trees and multi-swatch attributes directly using WooCommerce REST API categories and attributes models.
*   **Google Merchant Center Map:** Compiles local categories into standard Google Product Category (GPC) codes (e.g., maps `Apparel ➔ Outerwear` to GPC ID `166`).
*   **Facebook & TikTok Commerce Sync:** Resolves collections and dynamic catalog tags into direct XML pixel feeds for retargeting campaigns.

---

## 12. Testing & Quality Assurance Blueprint

### 12.1 Taxonomy Hierarchy & Merging Checks
*   [ ] Verify creating a category circular loop (Category A ➔ Parent of B, Category B ➔ Parent of A) is blocked.
*   [ ] Verify merging Category B into Category A shifts all matching products' references to Category A in a single transaction.
*   [ ] Verify deleting a parent category automatically updates its children's parent IDs to the root level.

### 12.2 Attributes & SEO Verification
*   [ ] Verify adding a color hex value containing invalid characters (e.g., `invalid-red-color`) fails hex regex checks.
*   [ ] Verify category-specific attributes are excluded from products belonging to unrelated categories.
*   [ ] Verify updating a category's slug triggers automated redirection rules across mapped frontends.

---

## 13. Future Catalog Expansion Strategy

1.  **AI-Generated Taxonomy & Auto-Categorization:** Leverages computer vision models to scan incoming product images, automatically recommending tags, primary categories, and key attributes (e.g., color, sleeve type).
2.  **Global Smart Attribute Translation:** Implements localization dictionaries to translate attributes (e.g., translating "Red" size "Medium" to "লাল" size "মাঝারি" for localized Bangladesh commerce frontends) dynamically.
3.  **Cross-Marketplace Attribute Mapping Matrix:** A multi-dimensional translation grid enabling catalog admins to visually map internal attributes to any marketplace format with custom schema overrides.

---
*End of Catalog Specification.*
