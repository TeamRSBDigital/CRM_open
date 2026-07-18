# Commerce Intelligence OS
## Enterprise Product Catalog (PIM) UI/UX Design Specification
### High-Density UX, Multi-Tenant Hierarchy, & Scalable PIM Workspace

---

## 1. Executive UX Vision & Scalability Standard

The Product Information Management (PIM) catalog UI handles extreme data density while maintaining a smooth user experience. The system is engineered to scale from **100 products to over 1,000,000 products** without requiring layout alterations or experiencing UI degradation.

### 1.1 Core UX Tenets
1.  **Zero Layout Reflows:** Content renders within fixed structural viewports, utilizing lazy-loading and windowed scrolling pools (virtual lists) for deep datasets.
2.  **Keyboard-First Operability:** Power-users can navigate hierarchy trees, execute inline edits, and assign attributes utilizing standard hotkey combinations (e.g., `Tab`, `Enter`, `Esc`, `Spacebar`).
3.  **Immediate Visual Feedback:** Every state transition (e.g., drag-and-drop category move, inline name update) registers under **100ms** via client-side optimistic rendering, backed by temporary undo queues.
4.  **Information Hierarchy Clarity:** Bold styling separation, typography pairings, and structured negative spaces prevent user fatigue during long catalog management sessions.

---

## 2. Global Navigation & Workspace Layout

The Catalog Management console operates within a persistent, high-density, three-column responsive grid layout:

```
+-----------------------------------------------------------------------------------------+
|                                    TOP UTILITY HEADER                                   |
+-------------------+---------------------------------------------------------------------+
| PERSISTENT        | ACTIVE WORKSPACE WORK AREA (MIDDLE COLUMN)                           |
| SIDEBAR           | - Global Context Filters                                            |
|                   | - Dynamic Interactive View (Tree / Grid / List View Toggle)          |
| - Categories      | - Bulk Operation Bar                                                |
| - Brands          |                                                                     |
| - Collections     +---------------------------------------------------------------------+
| - Attributes      | METADATA INSPECTOR & CONFIG PANEL (RIGHT COLUMN)                    |
| - Tags            | - Selected Entity Settings                                          |
| - Labels          | - Quick-Save Controls                                               |
| - Import/Export   | - Live Channel Previews (e.g., WooCommerce, Shopify Sync Status)    |
+-------------------+---------------------------------------------------------------------+
```

### 2.1 Sidebar Directory Architecture
*   **Categories:** Core taxonomic tree workspace.
*   **Brands:** Partner logo references, domain records, and authority metrics.
*   **Collections:** Smart automated groups and static promotional pools.
*   **Attributes:** Configuration engine for variations (Sizes, Colors, Fabric weights).
*   **Tags:** Micro-classification label clouds.
*   **Labels:** Custom badges (e.g., "Trending", "Out of Stock", "Vat Free").
*   **Manufacturers:** Detailed vendor production registry and logistics lead times.
*   **Import / Export Portal:** Dynamic file payload queues.
*   **Settings:** Module defaults and channel routing logic.

---

## 3. Advanced Category Tree Workspace

Managing millions of product records across deeply nested category hierarchies requires a dynamic taxonomic tree controller that bypasses traditional full-page reloads.

```
[-] [Root] Apparel
    ├── [+] Men's Wear
    └── [-] Women's Wear
        ├── [X] Tops & Blouses  <-- (Selected: Triggers metadata editor in right panel)
        └── [X] Jeans & Denim
```

### 3.1 Tree View Features
*   **Asynchronous Node Hydration:** Expanding a parent category folder fetches only its immediate child nodes in real-time, preventing large memory payloads on initial load.
*   **Drag-and-Drop Reordering:** Handled via intuitive cursor grab handles. Dragging triggers a transparent shadow representation of the node being moved. Releasing the node opens a temporary confirm/undo banner at the bottom of the screen.
*   **Search Overlay Filter:** Standard input searches across the entire hierarchy. Unmatching nodes fade to 20% opacity, while matching targets are highlighted.
*   **Bulk Move Actions:** Multi-select checkbox controls allow batch moving 100+ categories to a different parent.

---

## 4. Brand & Collection Workspace

Brands and Collections act as the primary marketing and curation layers of the catalog:

### 4.1 Brand Profiles Panel
*   **High-Contrast Logo Container:** A clean image-upload zone with drag-and-drop file detection and an inline previewer.
*   **SEO Parameters Form:** Provides real-time character limit counts for meta tags (e.g., title, description) to optimize organic visibility.
*   **Featured Flag Toggle:** Automatically pins the selected brand to high-visibility carousels on external retail channels.

### 4.2 Dynamic Collections Configurator
Collections can be curated manually or populated automatically using custom filter rules:
*   **Manual collections:** Items are added by checking SKUs.
*   **Dynamic collections:** Created using structured query selectors (e.g., `WHERE Product.Stock < 10 AND Product.Brand = "Steadfast"`).
*   **Dynamic Renders:** Previews the matched product grid in real-time within the workspace.

---

## 5. Attributes & Variant Swatch Engine

Attributes govern the variable data inputs that form custom product variants:

```
+------------------------------------------------------------------------+
|                          Swatch Configuration Panel                     |
+------------------------------------------------------------------------+
| Color Hex Swatch:      [ #FF0000 ] -> Renders Red Circle Preview        |
| Image Swatch Upload:   [ Drag Image ] -> Thumbnail Swatch Preview       |
| Text Swatch:           [ Medium ] -> Renders Standard Label Badge       |
+------------------------------------------------------------------------+
```

### 5.1 Swatch Types & Interfaces
1.  **Color Picker Swatch:** Renders standard hexadecimal swatches on detail pages, replacing plain text descriptors.
2.  **Image Swatch:** Allows uploading micro-thumbnails to represent complex fabrics, styles, or patterns.
3.  **Standard Text Swatch:** Provides styled pills for sizes, lengths, or volumes (e.g., `S`, `M`, `L`, `XL`).

---

## 6. Micro-Interactions & State Changes

To keep the application highly responsive, user interactions are paired with micro-animations:
*   **Tree Node Expand/Collapse:** Smooth, hardware-accelerated height transitions.
*   **Inline Editing Feedback:** Double-clicking text transforms the element into an input field with a subtle scale transition. Pressing `Enter` flashes a green checkmark before saving.
*   **Action Confirmation & Undo Loop:** Deleting an item triggers a sliding notification banner at the bottom-right corner:
    `"Category 'Outerwear' deleted. [ Undo ]"` (expires after 6 seconds).

---

## 7. Component Hierarchy & Organization

```
PIMWorkspace (Container)
├── TopUtilityHeader (Global Controls)
├── WorkspaceSidebar (Left Directory Navigation)
├── MainWorkspacePanel (Center Contextual Viewport)
│   ├── TaxonomyTreeView (Nested Categories Node Panel)
│   │   └── TreeNodeItem (Individual Draggable Leaf)
│   ├── CollectionQueryBuilder (Dynamic Filters Form)
│   └── BrandGridPanel (Logo Directory & Actions)
└── MetadataInspectorPanel (Right Side Configuration Column)
    ├── SEOFormGroup (Meta Tag Analytics Preview)
    ├── IntegrationSyncStatus (Real-Time External WooCommerce status)
    └── SwatchConfigurator (Hex Color Picker & Image uploads)
```

---

## 8. Accessibility (A11y) & Usability Guidelines

To ensure the interface is accessible and easy to navigate for all users, the design adheres to the following rules:
*   **Color Contrast Standards:** All text, badges, and controls maintain a contrast ratio of at least **4.5:1** against backgrounds (compliant with WCAG AA).
*   **Screen Reader Integration:** Nested category list items use explicit ARIA attributes:
    `role="treeitem" aria-expanded="true" aria-level="2" aria-selected="false"`.
*   **Keyboard Focus Indicators:** Interactive elements display a high-contrast focus ring (`outline-2 outline-blue-500`) when navigated using keyboard controls.
*   **Accessible Touch Targets:** Buttons and interactive touchpoints are styled with a minimum tap target of **44px × 44px** to ensure usability on mobile and tablet displays.

---
*End of PIM UI Specification.*
