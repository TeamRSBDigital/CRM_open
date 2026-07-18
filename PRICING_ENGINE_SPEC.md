# Commerce Intelligence OS
## Enterprise Pricing Engine Business Rules & Functional Specification
### Rule-Driven Multi-Strategy Revenue Optimization for Bangladesh & Global Scale SaaS

---

## 1. Executive Summary & Pricing Philosophy

The **Enterprise Pricing Engine** of **Commerce Intelligence OS** is a highly optimized, modular, and rule-driven system designed to serve as the single authority for pricing calculations across all sales channels (WooCommerce, POS, B2B Channels, Marketplace, Facebook/Instagram Shop). 

### 1.1 Core Pricing Principle
*   **Separation of Pricing & Product Data:** Products and variants store *only* base pricing information (Base Price, Cost Price, Reference Price). They do *not* own or store promotional, wholesale, campaign, channel-specific, or customer-group-specific prices.
*   **Dynamic Price Calculation:** The Pricing Engine is the exclusive calculator of the final selling price. No downstream business module (e.g., Checkout, POS, Catalog Renders) may hardcode or directly calculate prices. Prices are resolved dynamically at runtime based on the context of the request (User, Channel, Quantity, Campaign, and Region).

---

## 2. Dynamic Price Sources Hierarchy

The Pricing Engine resolves the final selling price by evaluating multiple distinct price sources:

| Price Source | Description | Hierarchy Priority | Type |
| :--- | :--- | :---: | :--- |
| **Manual Override** | Arbitrary price applied directly by an authorized agent on an active cart. | 1 (Highest) | Override |
| **Customer Group Price** | Group-specific price agreements (e.g., Corporate, VIP, Reseller, Wholesaler). | 2 | Base Adjustment |
| **Campaign / Festival Price** | Special prices locked to active campaigns (e.g., Eid Campaign, Ramadan, Flash Sale). | 3 | Rule / Override |
| **Channel Price** | Marketplace-specific variations (e.g., WooCommerce, POS, TikTok Shop). | 4 | Adjustment |
| **Dealer / Wholesale Price** | Pre-negotiated tier prices mapped to high-volume buyers. | 5 | Base Adjustment |
| **Reference Price** | Recommended Retail Price (RRP / MSRP) used for comparison visuals. | 6 | Display |
| **Base Price** | Default catalog retail listing price. | 7 | Fallback Base |
| **Cost Price** | Internal supply/procurement price used for margin validation guardrails. | 8 (Lowest) | Ground Reference |

---

## 3. Pricing Lifecycle & Approval Workflows

Price variations and campaign rules must pass through a strict audit and validation loop before going live on sales channels.

```
 [ Draft ] ──► [ Pending Approval ] ──► [ Approved ] ──► [ Scheduled ] ──► [ Active ] ──► [ Expired / Archived ]
                    │                         │
                    └─── (Rejected by Finance)┘
```

### 3.1 Status Transitions Definitions
*   **Draft:** Rule or price sheet is being prepared by a *Pricing Analyst*. No impact on active checkout calculations.
*   **Pending Approval:** Submitted for review. Multi-level locks are activated; the rule cannot be modified while in this state.
*   **Approved:** Cleared by authorized *Pricing* and *Finance Managers*. Eligible to enter scheduling queues.
*   **Scheduled:** Verified rules awaiting their exact `startAt` timestamp triggers.
*   **Active:** Live within the engine. Active rule conditions are parsed on every checkout price request.
*   **Expired:** Past the defined `endAt` timestamp. Safely decommissioned.
*   **Archived:** Historically frozen record preserved for audit trails and invoice-generation reference.

---

## 4. Multi-Condition Pricing Rules Engine

The Pricing Engine utilizes a high-performance **Rete-style rule evaluation graph** to resolve final transaction prices.

### 4.1 Rule Condition Matrix
Calculations evaluate conditions dynamically grouped by logical operators (`AND`, `OR`, `NOT`):

| Scope | Condition Attribute | Target Matches |
| :--- | :--- | :--- |
| **Product Target** | Product ID, Category Tree Branch, Brand ID, Collection ID, SKU list. | e.g., Brand = "Steadfast" |
| **Actor context** | Customer Group, Active Tag, Lifetime Purchase Value, Corporate VAT ID. | e.g., Group = "VIP" |
| **Geographic Context**| Delivery Region, Country Code, Target Warehouse ID. | e.g., Warehouse = "Dhaka_Central" |
| **Transaction Bounds**| Order Item Quantity, Total Order Value, Payment Gateway, Courier ID. | e.g., Quantity >= 12 |
| **Temporal Context**  | Active Campaign, Start Time, End Time, Active Weekday, Festive Holiday. | e.g., Weekday = "Friday" |

### 4.2 Rule Action Pipeline
When conditions evaluate to `true`, the rules engine executes one or more prioritized actions:
*   **Fixed Price:** Forces the final price to a static value (e.g., "Set price to 1200 BDT").
*   **Percentage Discount:** Deducts a percentage from the evaluated base price (e.g., "Apply 15% discount").
*   **Fixed Discount:** Subtracts a static value (e.g., "Subtract 200 BDT").
*   **Margin Adjustment:** Configures price dynamically over cost price (e.g., "Cost Price + 12% margin").
*   **Tax Override:** Applies special VAT rules based on region (e.g., "Tax-Exempt for export").
*   **BOGO / Bundle Action:** Evaluates mult-item matches (e.g., "Buy 2 get 1 Free", "Bundle discount: Buy Shirt + Pants for 2200 BDT").

---

## 5. Coupon & Campaign Merchandising Rules

### 5.1 Flash Campaigns
*   **Exclusive Scheduling:** Campaigns (e.g., "Ramadan Midnight Flash Sale") define strict boundaries. If marked as `exclusive = true`, all overlapping global rules and customer group discounts are suspended for matching products.
*   **Inventory Allocations:** Campaigns define maximum quantity quotas. Once the campaign pool is depleted, checkout reverts immediately to the next available pricing source in the hierarchy.

### 5.2 Dynamic Coupon Validation Rules
Coupons evaluate a strict checklist before application:
1.  **Single-use vs. Multi-use checks:** Enforces per-customer email limits and global activation thresholds.
2.  **Minimum Order Value (MOV):** Coupon is inactive until the cart subtotal exceeds the MOV.
3.  **Maximum Discount Caps:** Prevents hyper-discounts on high-value carts (e.g., "15% off, capped at 500 BDT").
4.  **Taxonomy Whitelist / Blacklist:** Filters items by category, brand, or SKU, recalculating discount factors *only* for eligible items.

---

## 6. Global Price Validation Guardrails

To prevent financial loss from conflicting rules or configuration errors, the validation pipeline evaluates every price output before serialization:

| Validation Rule | Formula / Check | Severity | Operational Action |
| :--- | :--- | :---: | :--- |
| **No Negative Selling Price** | $\text{Final Price} \ge 0.00$ BDT | **CRITICAL** | Abort calculation. Block checkout. Throw `ERR_PRICING_NEGATIVE`. |
| **Floor Margin Guard** | $\text{Final Price} \ge \text{Cost Price} \times (1 + \text{Minimum Margin})$ | **HIGH** | Raise `Low Margin Alert`. Flag pricing supervisor. |
| **Offer Cap Guard** | $\text{Offer Price} \le \text{Base Price}$ | **MEDIUM** | Block rule creation. Return `ERR_PRICING_OFFER_EXCEEDS_BASE`. |
| **Exclusive Campaign Overlaps**| Check overlap for `exclusive` campaign schedules on same SKUs. | **MEDIUM** | Throw validation warning `ERR_CAMPAIGN_OVERLAP`. |

---

## 7. Versioning, Auditing, & Rollback Strategy

*   **Immutable Historical Snapshots:** Every price variation, campaign modification, or rule change creates a new immutable version in the database (`PriceSnapshot`). Old versions are never modified or overwritten.
*   **Active Activation Schedules:** Changes are written to the database with a specific `effectiveFrom` date. The checkout engine automatically queries the valid version matching the current timestamp.
*   **Instant Rollback Mechanism:** In the event of a configuration error, administrators can trigger a one-click rollback. This updates the `effectiveTo` timestamp of the active version and reactivates the previous historical version instantly.

---

## 8. Conflict Resolution Matrix

When multiple overlapping rules match a checkout context, conflicts are resolved systematically:

```
              +-----------------------------------------------+
              |   Conflict: Multiple Matching Pricing Rules   |
              +-----------------------+-----------------------+
                                      |
                               (Check Priority)
                                      ▼
                      [ Priority Match? No ] ────► Check Stackability flag
                                      │
                                      ▼ Yes
                     Apply Highest Priority Rule
                                      │
                                      ▼
                      [ Stackable? Yes ] ────────► Apply in sequence (Campaign -> Coupon)
                                      │
                                      ▼ No
                            Apply Lowest Price Only
```

### 8.1 Rule Priority Guide
1.  **Manual Override:** Always takes precedence and bypasses all other rules.
2.  **Exclusivity Flag:** If any matching campaign is marked as `exclusive`, all other matching coupons, wholesale agreements, and group rules are disabled.
3.  **Default Rule Stack Order:** If stackable, adjustments are processed in this sequence:
    $$\text{Final Price} \Rightarrow ((\text{Base Price} \times \text{Customer Group Adjustments}) \times \text{Campaign Discounts}) - \text{Coupon Value}$$

---

## 9. Security & Tenant Isolation

*   **Tenant Segregation:** All price variations, coupons, campaigns, and configurations are queried with mandatory `companyId` parameters to ensure strict data isolation.
*   **Rate-Limiting on Coupon Tries:** Implements rate-limiting: **10 coupon validation attempts per minute per user session** to prevent brute-force discount attacks.
*   **Mass Assignment Protection:** Whitelists input fields on pricing controllers, preventing unauthorized modifications of margin rules.

---

## 10. Module Access Control (Permissions Matrix)

| Operational Action | Pricing Analyst | Pricing Manager | Finance Manager | CEO | Read-Only |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **View Catalog Prices** | ✔ | ✔ | ✔ | ✔ | ✔ |
| **Create Base Prices** | ✔ | ✔ | ❌ | ❌ | ❌ |
| **Create Promotional Rules / Coupons**| ✔ | ✔ | ❌ | ❌ | ❌ |
| **Approve Campaigns / Price Sheets** | ❌ | ✔ | ✔ | ✔ | ❌ |
| **Publish Price Overrides / Rollback** | ❌ | ❌ | ✔ | ✔ | ❌ |
| **Manage AI Margin Estimator** | ❌ | ✔ | ✔ | ✔ | ❌ |

---

## 11. Asynchronous Pub/Sub Pricing Events

The Pricing Engine publishes real-time events to sync price changes across external marketplaces and channels:

| Event Name | Payload Properties | Primary Consumer Handlers |
| :--- | :--- | :--- |
| `PRICING_PRICE_CREATED` | `companyId`, `sku`, `basePrice`, `effectiveFrom` | Search indexer, WooCommerce sync adapter. |
| `PRICING_RULE_EXECUTED` | `companyId`, `orderId`, `rulesApplied`, `discountTotal` | Revenue reporting ledger, audit logger. |
| `PRICING_CAMPAIGN_STARTED` | `companyId`, `campaignId`, `affectedSKUs` | Real-time channel price updater, cache evictor. |
| `PRICING_MARGIN_ALERT` | `companyId`, `sku`, `evaluatedMargin`, `costPrice` | Slack alert webhook, Admin dashboard notification. |

---

## 12. Quality Assurance & Test Scenarios

### 12.1 Concurrency & Race Condition Tests
*   [ ] Verify that running 100 simultaneous checkouts targeting the exact same Flash Sale item correcty deprecates the inventory quota without over-allocating discounts.
*   [ ] Test applying an expired campaign price; verify the Pricing Engine rejects the cached price and resolves the current base price instead.

### 12.2 Conflict & Exclusivity Tests
*   [ ] Verify that checking out with an "Exclusive" campaign and a coupon code applies *only* the campaign price, ignoring the coupon completely.
*   [ ] Verify that changing an active campaign's pricing rule to a negative value is caught by the validation guardrail, returning `ERR_PRICING_NEGATIVE` and blocking publication.

---

## 13. Future Strategic Roadmaps

1.  **AI-Powered Dynamic Pricing Engine:** Uses machine learning models to analyze competitor pricing, local weather, festive demand, and inventory velocity, automatically adjusting pricing margins in real-time.
2.  **Dynamic B2B Tier Price Negotiator:** Implements customer-specific portals where high-volume corporate buyers can submit dynamic pricing requests directly. If approved, the engine automatically compiles a custom price sheet.
3.  **Multi-Currency Inflation Hedging:** Automatically updates catalog base prices in real-time based on currency exchange rate fluctuations, protecting import-heavy businesses in Bangladesh and global markets from currency devaluation.

---
*End of Functional Specification.*
