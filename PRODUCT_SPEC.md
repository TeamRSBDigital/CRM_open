# Commerce Intelligence OS
## Enterprise Product & Inventory Core Business Specification
### Production-Ready ERP & Inventory Lifecycle System Design

---

## 1. Executive Product Vision & Scope

The Product & Inventory Management module serves as the primary system of record for all physical, digital, bundled, and variable inventory within **Commerce Intelligence OS**. Designed to replace disconnected standalone ERPs, spreadsheets, and point-of-sale databases, this system governs the complete lifecycle of inventory tracking across multiple warehouses, sales channels (WooCommerce, Facebook, WhatsApp), and suppliers.

### 1.1 Support Scope & Core Target Scales
*   **Single Store Operations:** Localized, rapid checkout alignment with single retail storefronts.
*   **Multi-Store / Multi-Tenant Scaling:** Cross-tenant brand structures with isolated catalog profiles.
*   **Multi-Warehouse Layouts:** Virtual and physical stock allocation maps.
*   **Future Integrations Readiness:** Hardened data structures prepared for downstream Point-of-Sale (POS) registers, third-party marketplaces (e.g., Daraz), and full-scale ERP accounting connectors.

---

## 2. Complete Catalog Domain Model

The catalog structure models complex product classifications with strict relationship hierarchies:

```
                  +-----------------------+
                  |     Parent Product    |
                  | (Shared Base Metadata)|
                  +-----------+-----------+
                              |
            ┌─────────────────┼─────────────────┐
            ▼                 ▼                 ▼
     +-------------+   +-------------+   +-------------+
     |  Variant A  |   |  Variant B  |   |  Variant C  |
     | (Size: S)   |   | (Size: M)   |   | (Size: L)   |
     | - SKU A     |   | - SKU B     |   | - SKU C     |
     | - Stock A   |   | - Stock B   |   | - Stock C   |
     +-------------+   +-------------+   +-------------+
```

### 2.1 Supported Product Typologies
1.  **Simple Product:** A single physical item with no variations (e.g., "Generic Barcode Scanner").
2.  **Variable Product:** A parent wrapper that contains multiple combinations of attributes (e.g., "Cotton Polo Shirt" containing variants representing *Size* and *Color* combinations).
3.  **Grouped Product:** A compilation of related individual products purchased together (e.g., "Content Creator Starter Kit" containing a microphone, tripod, and light ring).
4.  **Bundle Product:** A custom pack allowing customer customization, dynamic pricing formulas, and physical item dependencies (e.g., "Buy 3 Shirts, Get 1 Free Promo Bundle").
5.  **Digital Product:** Intangible downloads governed by cryptographic access links, expiration rules, and download download tracking logs (e.g., "E-commerce Operations Playbook").
6.  **Service Product:** Non-physical service bookings billed on a per-hour or per-contract basis.

### 2.2 Global Identity Metadata Matrix
To preserve absolute multi-tenant safety and track operational data lineages, every product catalog record must contain:
*   `internalId` / `uuid`: Cryptographically random unique key.
*   `companyId` / `workspaceId`: Strict tenant boundaries.
*   `sku` (Stock Keeping Unit): Parent-level or variant-level tracking key.
*   `slug`: Clean SEO-friendly canonical URL path component.
*   `barcode`: UPC, EAN, or custom-generated code.
*   `createdBy` / `updatedBy`: User references to the authorization directory.

---

## 3. Product Status & Lifecycle Transition Rules

A product must transition sequentially through approved stages to ensure catalog consistency and verify accuracy before publishing.

```
 [ DRAFT ] ──► [ PENDING REVIEW ] ──► [ ACTIVE / PUBLISHED ] ──► [ INACTIVE ]
     ▲                                            │                   │
     │                                            ▼                   ▼
     └────────────────────────────────────── [ ARCHIVED ] ◄─── [ DELETED (SOFT) ]
```

### 3.1 Transition Logic & Gates
1.  **Draft:** Initial entry state. No validation rules are enforced. Hidden from external customer syncs and internal orders.
2.  **Pending Review:** Initiated when creator requests publication. Locks fields against modifications by agents. Triggers a `Product Review Needed` approval task for managers.
3.  **Active / Published:** Approved by manager. Synchronized to WooCommerce and active on live checkout terminals.
4.  **Inactive:** Manually suspended. Prevents new order checkouts immediately, but preserves current carts.
5.  **Archived:** Historically locked. Preserved strictly for financial audit lookups on historic orders. Can never be deleted if referenced in historic transactions.
6.  **Deleted (Soft):** Flagged as `deletedAt = TIMESTAMP`. Hidden from search but easily restored by Admins.

---

## 4. Multi-Tenant Pricing Engine

A multi-currency, multi-layer pricing grid provides real-time visibility into operational profitability:

$$\text{Gross Profit Margin} = \left( \frac{\text{Selling Price} - \text{Cost Price}}{\text{Selling Price}} \right) \times 100$$

### 4.1 Granular Price Field Rules
*   **Cost Price:** Pure acquisition price paid to the supplier. Masked for junior roles.
*   **Selling Price (MSRP):** Standard retail price.
*   **Compare Price:** Displayed crossed-out retail reference for sales and discounts.
*   **Wholesale / Dealer Price:** Restricted tiers reserved for certified bulk accounts.
*   **Offer Price:** Promotional price bounded by strict activation dates (`start_at` to `end_at`).
*   **VAT & Local Taxes:** Enforces Bangladesh National Board of Revenue (NBR) default formats (standard **15% VAT**, **7.5% Retail VAT**, or custom tax rates).

---

## 5. Warehouse & Stock Allocation Engine

Stock balances are split into isolated categories to prevent double-booking and stock conflicts:

$$\text{Available Stock} = \text{Warehouse Physical Stock} - \text{Reserved Stock} - \text{Damaged Stock}$$

```
+-----------------------------------------------------------------------------------------+
|                                    TOTAL PHYSICAL WAREHOUSE STOCK                       |
+-------------------------------------------------------+---------------------------------+
|                        SALABLE                        |          NON-SALABLE            |
+--------------------------+----------------------------+----------------+----------------+
|        AVAILABLE         |          RESERVED          |    DAMAGED     |    RETURNED    |
| - Salable on channels    | - Locked in checkout cart  | - To write off | - Pending QA   |
| - Triggers replenishment | - Awaiting courier pickup  |                |   review       |
+--------------------------+----------------------------+----------------+----------------+
```

### 5.1 Salable vs. Reserved Metrics
*   **Warehouse Stock:** Physical count across all active locations (e.g., Dhaka HQ, Chittagong Hub).
*   **Reserved Stock:** Allocated to confirmed, paid, or awaiting courier pickup orders.
*   **Available Stock:** Salable inventory displayed on live channels.
*   **Negative Stock Config:** Fully configurable per category. If enabled, displays warning banners but allows checkouts during high-demand promotional events.
*   **Stock Location Priority:** Orders automatically route to deplete the warehouse closest to the shipping address.

---

## 6. Supplier & Purchasing Specification

Suppliers represent core external logistical endpoints:
*   **Supplier Directory:** Legal name, contact details, lead time matrix, and local trade licenses.
*   **Supplier SKU Mapping:** Standardizes vendor SKU numbers with internal SKUs.
*   **Preferred Supplier Rule:** Automatically targets the primary vendor for low-stock automated purchase requests.
*   **Purchase History Tracker:** Logs landed costs, itemized shipping expenses, and delay history.

---

## 7. Granular Category, Collection & Brand Hierarchies

A fast-indexing categorization schema provides organized visual navigation:
*   **Nested Categories:** Supports up to 5 levels of child-parent nesting (e.g., `Apparel ➔ Men's ➔ Outerwear ➔ Jackets ➔ Denim`).
*   **Primary Category Tag:** Enforces exactly one primary category to determine canonical breadcrumb pathing for SEO and tax allocation.
*   **Dynamic Collections:** Automatically groups products based on rules (e.g., "Cost Price > ৳ 5,000" or "Stock < 10").

---

## 8. Variable Attribute & Variant Overrides

Variants represent the actual physical SKUs. They inherit shared properties (e.g., base descriptions, categories, supplier IDs) from the parent, but can override variant-specific fields:
*   **Attribute Matrix Generator:** Automatically generates the SKU combinations based on custom variants (e.g., Red/S, Red/M, Blue/S, Blue/M).
*   **Variant Independent Fields:** Independent weights, SKU overrides, barcodes, dimensions, image uploads, pricing structures, and stock pools.

---

## 9. Bulk Operations & Data Flow Rules

To handle massive volume inventory updates, the core bulk engine operates on asynchronous worker queues:
*   **Bulk Price Rules:** Allows updating pricing by percentage or flat amount (e.g., "Add ৳ 100 to all Mens T-Shirts").
*   **Bulk Status / Stock Shifts:** Batch archive or migrate stock positions between warehouses.
*   **Bulk Import/Export Specifications:** Enforces dry-run validations on Excel/CSV files. Any row error halts the processing stream and logs error codes to prevent partial catalog corruption.

---

## 10. Core Catalog Validation & Business Logic Constraints

| Field/Rule | Validation Constraint | System Action on Violation |
| :--- | :--- | :--- |
| **Product Name** | Required. String length 3 to 255 characters. | Reject save. Return `ERR_VAL_PRODUCT_NAME`. |
| **SKU Unique Check** | Must be unique within the tenant's company context. | Reject save. Highlight duplicate product path. |
| **Selling Price** | Must be positive, greater than or equal to `0.00`. | Revert to `0.00` or throw validation block. |
| **Cost Price** | Must be positive. | Reject. Throw `ERR_VAL_NEGATIVE_COST`. |
| **Offer Price Gate** | Offer Price must be less than standard `Selling Price`. | Reject promotional campaign save. |
| **Warehouse Deletion** | Cannot delete warehouse if it holds non-zero stock. | Block action. Prompt warehouse transfer wizard. |

---

## 11. Module Permission & Security Matrix

| Role | Read Catalog | Create Product | Edit Price | Mask Cost Price | Adjust Stock | Import/Export |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Company CEO** | ✔ | ✔ | ✔ | Bypass (Visible) | ✔ | ✔ |
| **Admin** | ✔ | ✔ | ✔ | Bypass (Visible) | ✔ | ✔ |
| **Manager** | ✔ | ✔ | Limited (No Cost) | Masked (***) | ✔ | ✔ |
| **Agent** | ✔ | ❌ | ❌ | Masked (***) | ❌ | ❌ |
| **Read-Only** | ✔ | ❌ | ❌ | Masked (***) | ❌ | ❌ |

---

## 12. Asynchronous Event Definitions

| Event Name | Payload Keys | Downstream System Handlers |
| :--- | :--- | :--- |
| `CATALOG_PRODUCT_CREATED` | `companyId`, `productId`, `sku`, `actorId` | Sync queue, Search index compiler. |
| `CATALOG_STOCK_DEPL_WARN` | `companyId`, `productId`, `sku`, `currentStock` | Notify procurement manager, update warehouse order routes. |
| `CATALOG_PRICE_MODIFIED` | `productId`, `sku`, `oldPrice`, `newPrice`, `actorId` | WooCommerce price sync worker, Audit logger. |
| `CATALOG_IMPORT_FAILED` | `companyId`, `userId`, `errorLogUrl`, `rowNumber` | Push real-time notification alert, dispatch email report. |

---

## 13. Low Stock & Out of Stock Notification Rules

*   **Low Stock Threshold:** Configurable per SKU or Variant. If empty, defaults to **5 units**.
*   **Notification Channels:** Pushes immediate system toasts, emails the procurement desk, and flags the item in the inventory dashboard.
*   **Out of Stock Status:** When salable stock reaches **0**, the system automatically toggles visibility on WooCommerce channel endpoints to prevent accidental order backlogs.

---

## 14. Testing & QA Blueprint Checklist

### 14.1 Validation & Core Logic Checks
*   [ ] Verify saving a product with a duplicate SKU fails validation.
*   [ ] Verify the system calculates exact margins: `((Selling - Cost) / Selling) * 100`.
*   [ ] Verify setting `Offer Price` higher than `Selling Price` blocks the transaction.
*   [ ] Verify soft delete hides records from general views but preserves database relations.

### 14.2 Inventory & Warehouse Allocations
*   [ ] Verify creating a reservation depletes `Available Stock` but preserves `Physical Warehouse Stock`.
*   [ ] Verify stock transfers decrease source warehouse inventory and increase target warehouse inventory.
*   [ ] Verify negative stock configurations block or permit checkouts according to company settings.
*   [ ] Verify deleting a warehouse with stock is blocked by the safety system.

### 14.3 Bulk Data Import & Sync Resilience
*   [ ] Verify importing 5,000 products with 1 duplicate SKU rolls back the entire batch.
*   [ ] Verify large exports (100,000 rows) stream to CSV to prevent memory exhaustion on server containers.
*   [ ] Verify WooCommerce sync failures queue retry requests with exponential backoff timers.

---

## 15. Product Acceptance Criteria
1.  **Search Latency:** Catalog searches with filter tags return results in under **300ms** on collections containing up to 100,000 SKU variants.
2.  **No Stock Double-Allocation:** Simultaneous checkouts of the same final SKU variant resolve via transactional database row locks. No double-allocation can occur.
3.  **Data Integrity:** Bulk price updates apply across all affected records inside a single SQL transaction block.
4.  **Auditing Complete:** Any stock change logs the previous value, new value, reason code, and actor ID.

---
*End of Catalog Core Specification.*
