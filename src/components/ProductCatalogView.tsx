/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Search,
  Filter,
  Trash2,
  Edit,
  FolderTree,
  Cpu,
  Database,
  Copy,
  Check,
  Activity,
  Layers,
  Settings,
  Tag,
  Box,
  HelpCircle,
  RefreshCw,
  FileSpreadsheet,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  X,
  Image,
  FolderPlus,
  SlidersHorizontal,
  Sparkles,
  ArrowUpRight,
  Download,
  Upload
} from 'lucide-react';
import { Button, Input, Badge, Card, Modal, Tooltip, Accordion } from './ui/CustomUI';
import { Category, CatalogAttribute, CatalogProduct, ProductVariant } from '../types';
import { initialCategories, initialAttributes, initialProducts } from '../data/catalogMockData';

interface ProductCatalogViewProps {
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const ProductCatalogView: React.FC<ProductCatalogViewProps> = ({ onShowToast }) => {
  // --- Global Catalog States ---
  const [products, setProducts] = useState<CatalogProduct[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [attributes, setAttributes] = useState<CatalogAttribute[]>(initialAttributes);

  // --- UI Sub-Tab Selection ---
  const [activeCatalogTab, setActiveCatalogTab] = useState<'products' | 'categories' | 'attributes'>('products');

  // --- Filtering & Searching States ---
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'all' | 'simple' | 'variable'>('all');

  // --- Product Modal State ---
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // --- Product Form Fields ---
  const [formName, setFormName] = useState('');
  const [formBrand, setFormBrand] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formType, setFormType] = useState<'simple' | 'variable'>('simple');
  const [formBasePrice, setFormBasePrice] = useState<number>(1000);
  const [formCostPrice, setFormCostPrice] = useState<number>(500);
  const [formSku, setFormSku] = useState('');
  const [formCategoryId, setFormCategoryId] = useState<string>('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formSelectedAttributes, setFormSelectedAttributes] = useState<string[]>([]); // Attribute IDs
  const [formVariants, setFormVariants] = useState<ProductVariant[]>([]);

  // --- Category Form States ---
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryModalMode, setCategoryModalMode] = useState<'create' | 'edit'>('create');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [formCatName, setFormCatName] = useState('');
  const [formCatParentId, setFormCatParentId] = useState<string>('none');
  const [formCatDescription, setFormCatDescription] = useState('');

  // --- Attribute Form States ---
  const [isAttrModalOpen, setIsAttrModalOpen] = useState(false);
  const [formAttrName, setFormAttrName] = useState('');
  const [formAttrValuesText, setFormAttrValuesText] = useState(''); // comma separated values

  // --- CSV Import Modal States ---
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importCsvText, setImportCsvText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importStep, setImportStep] = useState<'input' | 'preview'>('input');
  const [parsedRows, setParsedRows] = useState<{
    sku: string;
    name: string;
    brand: string;
    type: 'simple' | 'variable';
    basePrice: number;
    costPrice: number;
    categoryId: string | null;
    description: string;
    status: 'valid' | 'duplicate_sku' | 'duplicate_name' | 'missing_fields' | 'internal_duplicate';
    errorMessage?: string;
  }[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // --- Auto-generate slug from name ---
  useEffect(() => {
    if (modalMode === 'create') {
      const generatedSlug = formName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');
      setFormSlug(generatedSlug);
    }
  }, [formName, modalMode]);

  // --- Recursive Category Tree Helper ---
  // Renders nested list of categories based on parent relationships
  const renderCategoryTreeNodes = (parentId: string | null, depth = 0) => {
    const nodes = categories.filter((c) => c.parentId === parentId);
    if (nodes.length === 0) return null;

    return (
      <div className="space-y-2 mt-1.5 pl-4 border-l border-zinc-800">
        {nodes.map((cat) => {
          const directChildrenCount = categories.filter((c) => c.parentId === cat.id).length;
          const directProductsCount = products.filter((p) => p.categoryId === cat.id).length;
          
          return (
            <div key={cat.id} className="p-3 bg-[#0c0c0e] hover:bg-[#121214] border border-[#27272A]/50 rounded-xl transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FolderTree className="w-4 h-4 text-blue-400 shrink-0" />
                  <div>
                    <span className="text-sm font-bold text-white">{cat.name}</span>
                    <span className="text-[10px] text-zinc-500 font-mono ml-2">/{cat.slug}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{directProductsCount} products</Badge>
                  {directChildrenCount > 0 && (
                    <Badge variant="primary">{directChildrenCount} sub-categories</Badge>
                  )}
                  <button
                    onClick={() => openEditCategoryModal(cat)}
                    className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-1 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {cat.description && (
                <p className="text-[11px] text-zinc-400 mt-1 pl-6">{cat.description}</p>
              )}

              {/* Recursive Call */}
              {renderCategoryTreeNodes(cat.id, depth + 1)}
            </div>
          );
        })}
      </div>
    );
  };

  // --- Non-Recursive Cycle Prevention check ---
  // Before re-assigning parent category, verify the proposal doesn't create circular reference loops
  // e.g. Category A cannot set Category B as parent if Category B is a descendant of Category A
  const hasCircularReference = (categoryId: string, proposedParentId: string): boolean => {
    if (proposedParentId === categoryId) return true;
    
    let currentId = proposedParentId;
    // Iterate up the chain of the proposed parent
    // If we encounter our own categoryId, then we have a loop!
    while (currentId && currentId !== 'none') {
      const parentNode = categories.find((c) => c.id === currentId);
      if (!parentNode) break;
      if (parentNode.parentId === categoryId) {
        return true;
      }
      currentId = parentNode.parentId || 'none';
    }
    return false;
  };

  // --- Category Actions ---
  const handleOpenAddCategory = () => {
    setCategoryModalMode('create');
    setEditingCategoryId(null);
    setFormCatName('');
    setFormCatParentId('none');
    setFormCatDescription('');
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: Category) => {
    setCategoryModalMode('edit');
    setEditingCategoryId(cat.id);
    setFormCatName(cat.name);
    setFormCatParentId(cat.parentId || 'none');
    setFormCatDescription(cat.description || '');
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCatName.trim()) {
      onShowToast("Validation Warning", "Category name is required.", "warning");
      return;
    }

    const proposedParentVal = formCatParentId === 'none' ? null : formCatParentId;

    if (categoryModalMode === 'edit' && editingCategoryId) {
      // Cycle checking guard
      if (proposedParentVal && hasCircularReference(editingCategoryId, proposedParentVal)) {
        onShowToast(
          "Hierarchy Violation Locked",
          `ERR_VAL_CIRCULAR_REF: Relocating to this parent triggers a self-referential cycle loop. Request aborted by Tree Guard.`,
          "danger"
        );
        return;
      }

      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingCategoryId
            ? {
                ...c,
                name: formCatName,
                slug: formCatName.toLowerCase().replace(/\s+/g, '-'),
                parentId: proposedParentVal,
                description: formCatDescription
              }
            : c
        )
      );
      onShowToast("Category Updated", `Successfully updated category tree attributes for ${formCatName}.`, "success");
    } else {
      const newCat: Category = {
        id: `CAT-${Math.floor(Math.random() * 900) + 200}`,
        name: formCatName,
        slug: formCatName.toLowerCase().replace(/\s+/g, '-'),
        parentId: proposedParentVal,
        description: formCatDescription
      };
      setCategories((prev) => [...prev, newCat]);
      onShowToast("Category Registered", `Created ${newCat.name} node into taxonomy trees.`, "success");
    }

    setIsCategoryModalOpen(false);
  };

  const handleDeleteCategory = (id: string) => {
    // Check if other categories reference this as parent
    const hasChildren = categories.some((c) => c.parentId === id);
    if (hasChildren) {
      onShowToast("Deletion Blocked", "Cannot delete. This category possesses active sub-categories. Relocate those first.", "warning");
      return;
    }
    // Check if products reference this
    const hasLinkedProducts = products.some((p) => p.categoryId === id);
    if (hasLinkedProducts) {
      onShowToast("Deletion Blocked", "This category has active inventory items associated with it.", "warning");
      return;
    }

    setCategories((prev) => prev.filter((c) => c.id !== id));
    onShowToast("Node Evicted", "Category successfully unmapped from hierarchy.", "info");
  };

  // --- Attribute Actions ---
  const handleCreateAttribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAttrName.trim() || !formAttrValuesText.trim()) {
      onShowToast("Invalid Fields", "Provide a name and at least one default option.", "warning");
      return;
    }

    const valueOptions = formAttrValuesText
      .split(',')
      .map((v) => v.trim())
      .filter((v) => v.length > 0);

    const newAttr: CatalogAttribute = {
      id: `ATTR-${Math.floor(Math.random() * 90) + 10}`,
      name: formAttrName,
      slug: formAttrName.toLowerCase().replace(/\s+/g, '-'),
      values: valueOptions
    };

    setAttributes((prev) => [...prev, newAttr]);
    onShowToast("Attribute Created", `Attribute ${formAttrName} successfully published in system registry.`, "success");
    
    // Reset
    setFormAttrName('');
    setFormAttrValuesText('');
    setIsAttrModalOpen(false);
  };

  const handleDeleteAttribute = (id: string) => {
    setAttributes((prev) => prev.filter((a) => a.id !== id));
    onShowToast("Attribute Unregistered", "Removed from catalog properties registry.", "info");
  };

  // --- Product Form Variants Generator (Cartesian Product) ---
  const toggleSelectedAttribute = (attrId: string) => {
    setFormSelectedAttributes((prev) =>
      prev.includes(attrId) ? prev.filter((id) => id !== attrId) : [...prev, attrId]
    );
  };

  const generateVariantsMatrix = () => {
    if (formSelectedAttributes.length === 0) {
      onShowToast("Invalid Request", "Please select at least one attribute to generate configurations.", "warning");
      return;
    }

    // Pull selected attributes data
    const activeAttrs = attributes.filter((a) => formSelectedAttributes.includes(a.id));
    
    // Helper to calculate cartesian product
    const cartesian = (arrays: string[][]): string[][] => {
      return arrays.reduce<string[][]>(
        (a, b) => {
          const ret: string[][] = [];
          a.forEach((aItem) => {
            b.forEach((bItem) => {
              ret.push([...aItem, bItem]);
            });
          });
          return ret;
        },
        [[]]
      );
    };

    // Prepare arrays of values grouped by attribute name
    const valuesGroups = activeAttrs.map((a) => a.values);
    const combinations = cartesian(valuesGroups);

    // Build variants array
    const compiledVariants: ProductVariant[] = combinations.map((combo, index) => {
      const mapping: Record<string, string> = {};
      activeAttrs.forEach((attr, idx) => {
        mapping[attr.name] = combo[idx];
      });

      // Construct a clean unique SKU suffix
      const skuSuffix = combo.map((item) => item.toUpperCase().replace(/\s+/g, '')).join('-');
      const cleanBaseSku = formSku.trim() || 'SKU';

      return {
        id: `VAR-${Math.floor(Math.random() * 90000) + 10000}`,
        sku: `${cleanBaseSku}-${skuSuffix}`,
        price: formBasePrice,
        stock: 15,
        attributeValues: mapping
      };
    });

    setFormVariants(compiledVariants);
    onShowToast("Matrix Generated", `Created ${compiledVariants.length} possible product variations dynamically.`, "success");
  };

  // --- Product CRUD Actions ---
  const handleOpenAddProduct = () => {
    setModalMode('create');
    setEditingProductId(null);
    setFormName('');
    setFormBrand('AeroCloth');
    setFormSlug('');
    setFormType('simple');
    setFormBasePrice(1500);
    setFormCostPrice(800);
    setFormSku(`AERO-${Math.floor(Math.random() * 9000) + 1000}`);
    setFormCategoryId(categories[0]?.id || '');
    setFormDescription('');
    setFormImage('');
    setFormSelectedAttributes([]);
    setFormVariants([]);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: CatalogProduct) => {
    setModalMode('edit');
    setEditingProductId(prod.id);
    setFormName(prod.name);
    setFormBrand(prod.brand);
    setFormSlug(prod.slug);
    setFormType(prod.type);
    setFormBasePrice(prod.basePrice);
    setFormCostPrice(prod.costPrice);
    setFormSku(prod.sku);
    setFormCategoryId(prod.categoryId || '');
    setFormDescription(prod.description || '');
    setFormImage(prod.image || '');
    setFormSelectedAttributes(prod.attributes || []);
    setFormVariants(prod.variants || []);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!formName.trim() || !formSku.trim()) {
      onShowToast("Validation Check", "Product name and core SKU code are mandatory.", "warning");
      return;
    }

    if (formBasePrice < 0 || formCostPrice < 0) {
      onShowToast("Negative Price Alert", "Selling or cost prices cannot drop below zero BDT.", "danger");
      return;
    }

    if (formBasePrice < formCostPrice) {
      onShowToast("Margin Warning", "Base retail price is set lower than unit COGS supply cost.", "warning");
    }

    const itemCategory = formCategoryId === '' ? null : formCategoryId;

    if (modalMode === 'edit' && editingProductId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProductId
            ? {
                ...p,
                name: formName,
                brand: formBrand,
                slug: formSlug,
                type: formType,
                basePrice: formBasePrice,
                costPrice: formCostPrice,
                sku: formSku,
                categoryId: itemCategory,
                description: formDescription,
                image: formImage,
                attributes: formSelectedAttributes,
                variants: formType === 'variable' ? formVariants : []
              }
            : p
        )
      );
      onShowToast("Product Saved", `Changes for ${formName} saved successfully.`, "success");
    } else {
      const newProduct: CatalogProduct = {
        id: `PROD-${Math.floor(Math.random() * 9000) + 1000}`,
        name: formName,
        brand: formBrand,
        slug: formSlug,
        type: formType,
        basePrice: formBasePrice,
        costPrice: formCostPrice,
        sku: formSku,
        categoryId: itemCategory,
        status: 'Active',
        description: formDescription,
        image: formImage || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60",
        attributes: formSelectedAttributes,
        variants: formType === 'variable' ? formVariants : []
      };

      setProducts((prev) => [newProduct, ...prev]);
      onShowToast("Product Added", `Successfully registered ${formName} to database.`, "success");
    }

    setIsProductModalOpen(false);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    onShowToast("Item Removed", "Product catalog record archived/removed successfully.", "info");
  };

  const handleUpdateVariantField = (varId: string, field: 'sku' | 'price' | 'stock', value: string | number) => {
    setFormVariants((prev) =>
      prev.map((v) => {
        if (v.id === varId) {
          return {
            ...v,
            [field]: value
          };
        }
        return v;
      })
    );
  };

  // --- Bulk CSV Import Processor ---
  const sampleCsvContent = `sku,name,brand,type,basePrice,costPrice,categoryId,description
JEAN-SKNY,Slim Fit Stretch Denim,AeroCloth,simple,2200,1100,CAT-101,Breathable dark wash indigo jeans.
SMRT-WCH-01,AeroWatch Active 2,AeroSound,simple,3800,2100,CAT-106,OLED display health tracker.
KURTI-LACE-09,Embroidered Georgette Kurti,Elite Saree,simple,1850,900,CAT-105,Elegant designer lace kurti.`;

  const loadCsvSample = () => {
    setImportCsvText(sampleCsvContent);
    onShowToast("Sample Loaded", "CSV structure mapping pasted into workspace.", "info");
  };

  // Safe CSV parser that respects double-quoted commas
  const parseCsvLines = (text: string): string[][] => {
    const lines: string[][] = [];
    let row: string[] = [];
    let insideQuote = false;
    let currentToken = '';

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === ',' && !insideQuote) {
        row.push(currentToken.trim());
        currentToken = '';
      } else if ((char === '\r' || char === '\n') && !insideQuote) {
        if (char === '\r' && text[i + 1] === '\n') {
          i++; // skip \n
        }
        row.push(currentToken.trim());
        lines.push(row);
        row = [];
        currentToken = '';
      } else {
        currentToken += char;
      }
    }
    if (currentToken || row.length > 0) {
      row.push(currentToken.trim());
      lines.push(row);
    }
    return lines.filter(l => l.some(cell => cell.length > 0));
  };

  const handleCsvImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importCsvText.trim()) {
      onShowToast("Empty Data", "Paste comma separated text records or drop a file first.", "warning");
      return;
    }

    setIsImporting(true);

    setTimeout(() => {
      try {
        const rawLines = parseCsvLines(importCsvText);
        if (rawLines.length < 2) {
          throw new Error("No data rows detected. The file must contain a header row followed by at least one data row.");
        }

        const headers = rawLines[0].map(h => h.toLowerCase().trim());
        
        // Check for required headers
        const skuIdx = headers.indexOf('sku');
        const nameIdx = headers.indexOf('name');
        
        if (skuIdx === -1 || nameIdx === -1) {
          throw new Error("Missing mandatory headers. CSV must at least include 'sku' and 'name' columns.");
        }

        const brandIdx = headers.indexOf('brand');
        const typeIdx = headers.indexOf('type');
        const basePriceIdx = headers.indexOf('baseprice') !== -1 ? headers.indexOf('baseprice') : headers.indexOf('price');
        const costPriceIdx = headers.indexOf('costprice') !== -1 ? headers.indexOf('costprice') : headers.indexOf('cost');
        const catIdx = headers.indexOf('categoryid') !== -1 ? headers.indexOf('categoryid') : headers.indexOf('category');
        const descIdx = headers.indexOf('description') !== -1 ? headers.indexOf('description') : headers.indexOf('desc');

        const seenSkus = new Set<string>();
        const seenNames = new Set<string>();

        const validated: any[] = [];

        for (let i = 1; i < rawLines.length; i++) {
          const cells = rawLines[i];
          if (cells.length === 0 || (cells.length === 1 && cells[0] === '')) continue;

          const sku = (skuIdx !== -1 && skuIdx < cells.length ? cells[skuIdx] : '').trim();
          const name = (nameIdx !== -1 && nameIdx < cells.length ? cells[nameIdx] : '').trim();
          const brand = (brandIdx !== -1 && brandIdx < cells.length ? cells[brandIdx] : 'AeroCloth').trim() || 'AeroCloth';
          const typeVal = (typeIdx !== -1 && typeIdx < cells.length ? cells[typeIdx] : 'simple').trim().toLowerCase();
          const type = (typeVal === 'variable' ? 'variable' : 'simple') as 'simple' | 'variable';
          
          const rawBasePrice = basePriceIdx !== -1 && basePriceIdx < cells.length ? cells[basePriceIdx] : '1000';
          const basePrice = parseFloat(rawBasePrice) || 1000;

          const rawCostPrice = costPriceIdx !== -1 && costPriceIdx < cells.length ? cells[costPriceIdx] : '500';
          const costPrice = parseFloat(rawCostPrice) || 500;

          const categoryId = (catIdx !== -1 && catIdx < cells.length ? cells[catIdx] : null) || null;
          const description = (descIdx !== -1 && descIdx < cells.length ? cells[descIdx] : '').trim();

          // Validate fields
          if (!sku || !name) {
            validated.push({
              sku, name, brand, type, basePrice, costPrice, categoryId, description,
              status: 'missing_fields',
              errorMessage: 'SKU and Product Name are mandatory.'
            });
            continue;
          }

          const lowerSku = sku.toLowerCase();
          const lowerName = name.toLowerCase();

          // Uniqueness against DB
          const skuExistsInDb = products.some(p => p.sku.toLowerCase() === lowerSku);
          const nameExistsInDb = products.some(p => p.name.toLowerCase() === lowerName);

          if (skuExistsInDb) {
            validated.push({
              sku, name, brand, type, basePrice, costPrice, categoryId, description,
              status: 'duplicate_sku',
              errorMessage: `SKU "${sku}" is already registered in the system database.`
            });
            continue;
          }

          if (nameExistsInDb) {
            validated.push({
              sku, name, brand, type, basePrice, costPrice, categoryId, description,
              status: 'duplicate_name',
              errorMessage: `Product Name "${name}" is already registered in the system database.`
            });
            continue;
          }

          // Uniqueness internal to CSV
          if (seenSkus.has(lowerSku)) {
            validated.push({
              sku, name, brand, type, basePrice, costPrice, categoryId, description,
              status: 'internal_duplicate',
              errorMessage: `Duplicate SKU "${sku}" found multiple times inside the CSV file.`
            });
            continue;
          }

          if (seenNames.has(lowerName)) {
            validated.push({
              sku, name, brand, type, basePrice, costPrice, categoryId, description,
              status: 'internal_duplicate',
              errorMessage: `Duplicate Product Name "${name}" found multiple times inside the CSV file.`
            });
            continue;
          }

          seenSkus.add(lowerSku);
          seenNames.add(lowerName);

          validated.push({
            sku, name, brand, type, basePrice, costPrice, categoryId, description,
            status: 'valid'
          });
        }

        setParsedRows(validated);
        setImportStep('preview');
        onShowToast("Validation Completed", `Parsed and checked ${validated.length} rows against unique index guards.`, "success");
      } catch (err: any) {
        onShowToast("Parsing Failure", err.message || "Invalid CSV mapping configuration.", "danger");
      } finally {
        setIsImporting(false);
      }
    }, 800);
  };

  const handleCommitImport = () => {
    const validRows = parsedRows.filter(r => r.status === 'valid');
    if (validRows.length === 0) {
      onShowToast("Commit Blocked", "No valid catalog rows available to import. Correct validation errors and try again.", "warning");
      return;
    }

    const newlyImported: CatalogProduct[] = validRows.map((row) => ({
      id: `PROD-${Math.floor(Math.random() * 9000) + 1000}`,
      name: row.name,
      brand: row.brand,
      slug: row.name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-'),
      type: row.type,
      basePrice: row.basePrice,
      costPrice: row.costPrice,
      sku: row.sku,
      categoryId: row.categoryId,
      status: 'Active',
      description: row.description || 'Imported catalog item via bulk CSV.',
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60",
      attributes: []
    }));

    setProducts((prev) => [...newlyImported, ...prev]);
    onShowToast(
      "Bulk Import Success",
      `Successfully written ${newlyImported.length} unique products to the database.`,
      "success"
    );

    // Reset wizard
    setParsedRows([]);
    setImportCsvText('');
    setImportStep('input');
    setIsImportModalOpen(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readAndSetCsvFile(file);
  };

  const readAndSetCsvFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      onShowToast("Unsupported File Format", "Please select a standard comma-separated values (.csv) file.", "warning");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setImportCsvText(text);
      onShowToast("File Loaded", `Successfully read ${file.name} (${(file.size / 1024).toFixed(1)} KB).`, "info");
    };
    reader.onerror = () => {
      onShowToast("Read Error", "Failed to parse selected file from disk.", "danger");
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      readAndSetCsvFile(file);
    }
  };

  // --- Filtering calculation ---
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCatFilter === 'all' || p.categoryId === selectedCatFilter;
    const matchesType = selectedTypeFilter === 'all' || p.type === selectedTypeFilter;

    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className="space-y-6 text-left" id="product-catalog-view-root">
      
      {/* Top Banner Control Board */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#121214] border border-[#27272A] rounded-2xl p-6">
        <div>
          <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
            <Box className="w-5 h-5 text-blue-500" />
            Master Product Catalog Manager
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-1">
            Configure company inventory variables, design nested categories, configure attribute matrices, and coordinate multi-channel sync pipelines.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={() => setIsImportModalOpen(true)}>
            <FileSpreadsheet className="w-4 h-4 mr-1.5 text-green-400" />
            Bulk CSV Import
          </Button>

          <Button variant="primary" size="sm" onClick={handleOpenAddProduct}>
            <Plus className="w-4 h-4 mr-1.5" />
            Create Product
          </Button>
        </div>
      </div>

      {/* Catalog Registry Sections Switched Tab Bar */}
      <div className="border-b border-[#27272A] flex gap-2">
        {(['products', 'categories', 'attributes'] as const).map((tab) => {
          const tabIcons = {
            products: <Box className="w-4 h-4" />,
            categories: <FolderTree className="w-4 h-4" />,
            attributes: <SlidersHorizontal className="w-4 h-4" />
          };
          const tabLabels = {
            products: "Products Inventory",
            categories: "Categories & Taxonomy",
            attributes: "Global Attributes Registry"
          };
          return (
            <button
              key={tab}
              onClick={() => setActiveCatalogTab(tab)}
              className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                activeCatalogTab === tab
                  ? 'border-blue-500 text-white bg-blue-500/5'
                  : 'border-transparent text-zinc-400 hover:text-white'
              }`}
            >
              {tabIcons[tab]}
              {tabLabels[tab]}
            </button>
          );
        })}
      </div>

      {/* ==================================================== */}
      {/* TAB 1: PRODUCTS LISTINGS PANEL                      */}
      {/* ==================================================== */}
      {activeCatalogTab === 'products' && (
        <div className="space-y-4">
          
          {/* Advanced Search & Filtering Board */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-[#18181B] border border-[#27272A] p-4 rounded-xl">
            {/* Keyword Search */}
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search products by SKU, name, or brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 text-zinc-300 pl-10 pr-4 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={selectedCatFilter}
                onChange={(e) => setSelectedCatFilter(e.target.value)}
                className="w-full bg-[#09090B] border border-zinc-800 text-zinc-300 py-2 px-3 rounded-lg text-xs focus:outline-none"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Product Type Filter */}
            <div>
              <select
                value={selectedTypeFilter}
                onChange={(e) => setSelectedTypeFilter(e.target.value as any)}
                className="w-full bg-[#09090B] border border-zinc-800 text-zinc-300 py-2 px-3 rounded-lg text-xs focus:outline-none"
              >
                <option value="all">All Product Types</option>
                <option value="simple">Simple Only</option>
                <option value="variable">Variable Only</option>
              </select>
            </div>
          </div>

          {/* Catalog items output grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-12 text-center space-y-3">
              <HelpCircle className="w-10 h-10 text-zinc-600 mx-auto" />
              <h4 className="text-sm font-bold text-white">No Catalog Products Found</h4>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                No inventory records match the selected filtering bounds. Try clearing or expanding search terms.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((prod) => {
                const prodCatName = categories.find((c) => c.id === prod.categoryId)?.name || 'Unassigned';
                const totalStock = prod.type === 'variable'
                  ? prod.variants?.reduce((acc, curr) => acc + curr.stock, 0) || 0
                  : 48; // placeholder stock for simple products

                return (
                  <Card key={prod.id} hoverEffect className="flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      {/* Top metadata */}
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-zinc-500">
                            {prod.brand}
                          </span>
                          <h3 className="text-sm font-bold text-white leading-tight">{prod.name}</h3>
                        </div>
                        <Badge variant={prod.type === 'variable' ? 'primary' : 'secondary'}>
                          {prod.type.toUpperCase()}
                        </Badge>
                      </div>

                      {/* Image Preview & Description */}
                      <div className="flex gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-16 h-16 rounded-lg object-cover border border-[#27272A] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="space-y-1 text-xs">
                          <p className="text-zinc-400 line-clamp-2 leading-relaxed">{prod.description}</p>
                          <div className="text-[10px] text-zinc-500 font-mono">SKU: {prod.sku}</div>
                        </div>
                      </div>

                      {/* Key Indicators Bar */}
                      <div className="grid grid-cols-3 gap-2 py-2 border-y border-zinc-800/60 font-mono text-center">
                        <div>
                          <span className="text-[9px] text-zinc-500 block">COST</span>
                          <span className="text-[11px] font-bold text-amber-400">{prod.costPrice} ৳</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-zinc-500 block">BASE RETAIL</span>
                          <span className="text-[11px] font-bold text-white">{prod.basePrice} ৳</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-zinc-500 block">TOTAL STOCK</span>
                          <span className={`text-[11px] font-bold ${totalStock < 10 ? 'text-red-400' : 'text-emerald-400'}`}>
                            {totalStock} units
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom actions & Category Tag */}
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded">
                        <Tag className="w-3 h-3 text-blue-500" />
                        {prodCatName}
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={() => handleOpenEditProduct(prod)}
                          className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded text-zinc-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-1.5 bg-zinc-900 border border-zinc-800 hover:border-red-900/50 rounded text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

        </div>
      )}

      {/* ==================================================== */}
      {/* TAB 2: CATEGORIES & TAXONOMY TREES PANEL            */}
      {/* ==================================================== */}
      {activeCatalogTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Collapsible Hierarchy Tree Panel (2 cols) */}
          <div className="lg:col-span-2 bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                <FolderTree className="w-4 h-4 text-blue-400" />
                Category Tree Hierarchy
              </h3>
              <Button variant="primary" size="sm" onClick={handleOpenAddCategory}>
                <FolderPlus className="w-3.5 h-3.5 mr-1" />
                New Node
              </Button>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Tree structures are evaluated recursively to render unlimited nested sub-categories. You can rearrange parent mappings within individual node options.
            </p>

            <div className="space-y-4 pt-2">
              {categories.filter((c) => c.parentId === null).length === 0 ? (
                <p className="text-xs text-zinc-500 italic">No root categories registered in system.</p>
              ) : (
                categories
                  .filter((c) => c.parentId === null)
                  .map((rootCat) => {
                    const directChildrenCount = categories.filter((c) => c.parentId === rootCat.id).length;
                    const directProductsCount = products.filter((p) => p.categoryId === rootCat.id).length;
                    
                    return (
                      <div key={rootCat.id} className="p-4 bg-[#09090b] border border-zinc-800 rounded-xl space-y-2">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-zinc-900 pb-2">
                          <div className="flex items-center gap-2">
                            <Layers className="w-4.5 h-4.5 text-blue-500" />
                            <div>
                              <span className="text-sm font-bold text-white">{rootCat.name}</span>
                              <span className="text-[10px] text-zinc-500 font-mono ml-2">/{rootCat.slug}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <Badge variant="neutral">{directProductsCount} products</Badge>
                            {directChildrenCount > 0 && (
                              <Badge variant="primary">{directChildrenCount} nested nodes</Badge>
                            )}
                            <button
                              onClick={() => openEditCategoryModal(rootCat)}
                              className="p-1 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(rootCat.id)}
                              className="p-1 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {rootCat.description && (
                          <p className="text-[11px] text-zinc-400 pl-1">{rootCat.description}</p>
                        )}

                        {/* Render Subtree recursive loop */}
                        {renderCategoryTreeNodes(rootCat.id)}
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* Interactive QA Guidelines Card (1 col) */}
          <div className="space-y-4">
            <Card className="space-y-4">
              <h4 className="text-sm font-bold text-white font-display border-b border-zinc-800 pb-2 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Anti-Loop Hierarchy Guard
              </h4>
              <p className="text-xs text-zinc-400 leading-normal">
                To prevent circular taxonomy structures (Category A ➔ Category B ➔ Category A) which crash recursive rendering pipelines, our **Tree Guard** runs non-recursive parent checks prior to writing mutations to the database.
              </p>
              <div className="bg-[#09090b] border border-zinc-800 p-3.5 rounded-lg space-y-2.5 font-mono text-[10px]">
                <div className="text-zinc-500">PROTOTYPE RULE:</div>
                <div className="flex justify-between items-center text-zinc-300">
                  <span>Cycle Detection:</span>
                  <span className="text-emerald-400 font-bold">Active (Non-Recursive)</span>
                </div>
                <div className="text-zinc-500 text-[9px] leading-relaxed pt-1.5 border-t border-zinc-900">
                  Try editing an apparel sub-category and set its parent to its own child node to test the safety lock!
                </div>
              </div>
            </Card>

            <Card className="space-y-4">
              <h4 className="text-sm font-bold text-white font-display border-b border-zinc-800 pb-2 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-purple-400" />
                Synchronize Channels
              </h4>
              <p className="text-xs text-zinc-400 leading-normal">
                Categories mapped here translate dynamically into channel adaptor structures mapping Google Product Categories and Facebook Feeds.
              </p>
              <Button
                variant="outline"
                className="w-full text-xs"
                onClick={() => onShowToast("WooCommerce Sync Initiated", "Comparing category schema with active WooCommerce API endpoints...", "info")}
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Sync WooCommerce Channels
              </Button>
            </Card>
          </div>

        </div>
      )}

      {/* ==================================================== */}
      {/* TAB 3: GLOBAL ATTRIBUTES REGISTRY                    */}
      {/* ==================================================== */}
      {activeCatalogTab === 'attributes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Attributes List (2 cols) */}
          <div className="lg:col-span-2 bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-purple-400" />
                Active Global Attribute Properties
              </h3>
              <Button variant="primary" size="sm" onClick={() => setIsAttrModalOpen(true)}>
                <Plus className="w-3.5 h-3.5 mr-1" />
                New Attribute
              </Button>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Global attributes represent properties that can be utilized to generate dynamic variant matrices for variable products (e.g. colors, sizes, storage specifications).
            </p>

            <div className="space-y-3 pt-2">
              {attributes.map((attr) => (
                <div key={attr.id} className="p-4 bg-[#09090b] border border-zinc-800 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{attr.name}</span>
                      <span className="text-[10px] text-zinc-500 font-mono">slug: {attr.slug}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {attr.values.map((val) => (
                        <span key={val} className="text-[10px] bg-zinc-800/60 border border-zinc-700/40 text-zinc-300 px-2.5 py-1 rounded font-medium">
                          {val}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="shrink-0">
                    <button
                      onClick={() => handleDeleteAttribute(attr.id)}
                      className="p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Specifications Guide (1 col) */}
          <div className="space-y-4">
            <Card className="space-y-4">
              <h4 className="text-sm font-bold text-white font-display border-b border-zinc-800 pb-2 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-blue-400" />
                Decoupled Attribute Strategy
              </h4>
              <p className="text-xs text-zinc-400 leading-normal">
                By decoupling attribute fields from product structures, we ensure that variant keys remain completely uniform across thousands of SKU options. This enables seamless product comparisons, search faceting, and checkout filter pipelines.
              </p>
              <div className="bg-[#09090b] border border-zinc-800 p-3.5 rounded-lg space-y-1.5 font-mono text-[9px] text-[#A1A1AA]">
                <div>• Uniform slug mappings prevent database fragmentation</div>
                <div>• Enables infinite multi-attribute Cartesian variations</div>
                <div>• Seamless external mapping adaptors translation</div>
              </div>
            </Card>
          </div>

        </div>
      )}

      {/* ==================================================== */}
      {/* OVERLAY MODAL: CREATE / EDIT PRODUCT                */}
      {/* ==================================================== */}
      <Modal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        title={modalMode === 'create' ? "Register New Catalog Product" : "Edit Product Coordinates"}
      >
        <form onSubmit={handleSaveProduct} className="space-y-4 text-left">
          
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Product Display Name"
              placeholder="e.g. Classic Black Polo"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
            />

            <Input
              label="Brand / Manufacturer"
              placeholder="e.g. AeroCloth"
              value={formBrand}
              onChange={(e) => setFormBrand(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="URL Slug (Auto)"
              placeholder="e.g. classic-black-polo"
              value={formSlug}
              onChange={(e) => setFormSlug(e.target.value)}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Category Mapping
              </label>
              <select
                value={formCategoryId}
                onChange={(e) => setFormCategoryId(e.target.value)}
                className="bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="">Unassigned</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Type Configuration Switcher */}
          <div className="bg-[#09090B] border border-zinc-800 p-3.5 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">Product Configuration Type</span>
                <span className="text-[10px] text-zinc-500">Variable type generates distinct variants options</span>
              </div>
              <div className="flex bg-[#18181B] border border-[#27272A] p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setFormType('simple')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    formType === 'simple' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  Simple
                </button>
                <button
                  type="button"
                  onClick={() => setFormType('variable')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                    formType === 'variable' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  Variable
                </button>
              </div>
            </div>
          </div>

          {/* Pricing & SKU Input for Simple Type */}
          {formType === 'simple' ? (
            <div className="grid grid-cols-3 gap-3 bg-[#09090B]/40 border border-zinc-800 p-3 rounded-xl">
              <Input
                label="Base Retail (BDT)"
                type="number"
                placeholder="1500"
                value={formBasePrice}
                onChange={(e) => setFormBasePrice(Number(e.target.value))}
                required
              />

              <Input
                label="Unit Cost COGS"
                type="number"
                placeholder="800"
                value={formCostPrice}
                onChange={(e) => setFormCostPrice(Number(e.target.value))}
                required
              />

              <Input
                label="Master SKU"
                placeholder="AERO-POLO-BK"
                value={formSku}
                onChange={(e) => setFormSku(e.target.value)}
                required
              />
            </div>
          ) : (
            // Variable product complex interactive configurations matrix generator
            <div className="bg-[#09090B]/40 border border-zinc-800 p-4 rounded-xl space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-white block">Variant Attribute Generation Selector</span>
                <span className="text-[10px] text-zinc-500 block">Select active global attribute keys to generate combination matrix</span>
              </div>

              {/* Attributes Select Grid */}
              <div className="flex flex-wrap gap-2">
                {attributes.map((attr) => {
                  const isChecked = formSelectedAttributes.includes(attr.id);
                  return (
                    <button
                      key={attr.id}
                      type="button"
                      onClick={() => toggleSelectedAttribute(attr.id)}
                      className={`text-[11px] px-3 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-[#2563EB]/10 border-[#2563EB] text-blue-400'
                          : 'bg-[#18181B] border-[#27272A] text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {attr.name} ({attr.values.length} options)
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Defaults Base Price"
                  type="number"
                  value={formBasePrice}
                  onChange={(e) => setFormBasePrice(Number(e.target.value))}
                />
                <Input
                  label="Defaults Cost (COGS)"
                  type="number"
                  value={formCostPrice}
                  onChange={(e) => setFormCostPrice(Number(e.target.value))}
                />
                <Input
                  label="Root SKU Prefix"
                  value={formSku}
                  onChange={(e) => setFormSku(e.target.value)}
                />
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full text-xs"
                onClick={generateVariantsMatrix}
                disabled={formSelectedAttributes.length === 0}
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-yellow-400" />
                Generate Configuration Matrix Grid
              </Button>

              {/* Editable Variations List */}
              {formVariants.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <span className="text-[11px] font-bold text-white block font-display">Generated Variation Sub-items ({formVariants.length})</span>
                  
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {formVariants.map((variant) => {
                      const label = Object.entries(variant.attributeValues)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(', ');

                      return (
                        <div key={variant.id} className="p-3 bg-zinc-950/70 border border-zinc-800 rounded-lg space-y-2 text-xs">
                          <div className="flex justify-between items-center text-[10px] text-zinc-400">
                            <span className="font-bold text-white uppercase">{label}</span>
                            <span className="font-mono text-zinc-500">ID: {variant.id}</span>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <span className="text-[9px] text-zinc-500 font-mono block">SKU</span>
                              <input
                                type="text"
                                value={variant.sku}
                                onChange={(e) => handleUpdateVariantField(variant.id, 'sku', e.target.value)}
                                className="w-full bg-[#18181B] border border-zinc-800 rounded p-1 text-[11px] font-mono text-white"
                              />
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 font-mono block">PRICE (BDT)</span>
                              <input
                                type="number"
                                value={variant.price}
                                onChange={(e) => handleUpdateVariantField(variant.id, 'price', Number(e.target.value))}
                                className="w-full bg-[#18181B] border border-zinc-800 rounded p-1 text-[11px] font-mono text-white"
                              />
                            </div>
                            <div>
                              <span className="text-[9px] text-zinc-500 font-mono block">STOCK UNITS</span>
                              <input
                                type="number"
                                value={variant.stock}
                                onChange={(e) => handleUpdateVariantField(variant.id, 'stock', Number(e.target.value))}
                                className="w-full bg-[#18181B] border border-zinc-800 rounded p-1 text-[11px] font-mono text-white"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <Input
            label="Product Image URL"
            placeholder="https://images.unsplash.com/photo-..."
            value={formImage}
            onChange={(e) => setFormImage(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Description & Marketing Copy
            </label>
            <textarea
              placeholder="Highlight product specifications, sizing recommendations, or brand heritage..."
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              rows={3}
              className="bg-[#18181B] border border-[#27272A] rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="flex gap-2 justify-end pt-3 border-t border-zinc-800">
            <Button variant="ghost" type="button" onClick={() => setIsProductModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Publish Catalog Record
            </Button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* OVERLAY MODAL: CREATE / EDIT CATEGORY                */}
      {/* ==================================================== */}
      <Modal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title={categoryModalMode === 'create' ? "Add Hierarchy Taxonomy Node" : "Modify Taxonomy Specifications"}
      >
        <form onSubmit={handleSaveCategory} className="space-y-4 text-left">
          <Input
            label="Category Node Name"
            placeholder="e.g. Saree & traditional"
            value={formCatName}
            onChange={(e) => setFormCatName(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Parent Node Mapping
            </label>
            <select
              value={formCatParentId}
              onChange={(e) => setFormCatParentId(e.target.value)}
              className="bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
            >
              <option value="none">Root Category (No Parent)</option>
              {categories
                .filter((c) => c.id !== editingCategoryId) // cannot set itself as parent
                .map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Node Description
            </label>
            <textarea
              placeholder="e.g. Traditional, festive, luxury silk wears..."
              value={formCatDescription}
              onChange={(e) => setFormCatDescription(e.target.value)}
              rows={3}
              className="bg-[#18181B] border border-[#27272A] rounded-lg p-3 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="flex gap-2 justify-end pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsCategoryModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Taxonomy Node
            </Button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* OVERLAY MODAL: CREATE ATTRIBUTE                      */}
      {/* ==================================================== */}
      <Modal
        isOpen={isAttrModalOpen}
        onClose={() => setIsAttrModalOpen(false)}
        title="Register Global Catalog Attribute"
      >
        <form onSubmit={handleCreateAttribute} className="space-y-4 text-left">
          <Input
            label="Attribute Name"
            placeholder="e.g. Fit Type"
            value={formAttrName}
            onChange={(e) => setFormAttrName(e.target.value)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Comma-Separated Default Values options
            </label>
            <textarea
              placeholder="e.g. Regular Fit, Slim Fit, Oversized Fit..."
              value={formAttrValuesText}
              onChange={(e) => setFormAttrValuesText(e.target.value)}
              rows={3}
              className="bg-[#18181B] border border-[#27272A] rounded-lg p-3 text-xs text-white focus:outline-none"
              required
            />
            <span className="text-[10px] text-zinc-500">Provide options separated by commas to register values in attribute dictionary.</span>
          </div>

          <div className="flex gap-2 justify-end pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsAttrModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Register Property Key
            </Button>
          </div>
        </form>
      </Modal>

      {/* ==================================================== */}
      {/* OVERLAY MODAL: CSV BULK IMPORT SANDBOX              */}
      {/* ==================================================== */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => {
          setIsImportModalOpen(false);
          setImportStep('input');
          setParsedRows([]);
          setImportCsvText('');
        }}
        title="Bulk Catalog CSV Importer"
      >
        <div className="space-y-4 text-left">
          {importStep === 'input' ? (
            <form onSubmit={handleCsvImportSubmit} className="space-y-4">
              <p className="text-xs text-zinc-400 leading-relaxed">
                Import multiple catalog records simultaneously. You can either drag and drop a <code className="text-blue-400 font-mono">.csv</code> file, select one from your computer, or paste raw comma-delimited content directly in the text area.
              </p>

              {/* Drag and Drop File Picker Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                  isDragging
                    ? 'border-[#2563EB] bg-[#2563EB]/10'
                    : 'border-zinc-800 bg-[#09090B]/60 hover:border-zinc-700'
                }`}
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-blue-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Drag & drop your CSV file here</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Supports standard UTF-8 comma-separated text files up to 5MB</p>
                  </div>
                  <div className="pt-1">
                    <input
                      type="file"
                      id="csv-file-selector"
                      accept=".csv"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <label
                      htmlFor="csv-file-selector"
                      className="px-3 py-1.5 bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors inline-block"
                    >
                      Choose CSV File
                    </label>
                  </div>
                </div>
              </div>

              {/* Textarea Paste Workspace */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white block">Or Paste CSV Raw Comma-Delimited Data</span>
                  <button
                    type="button"
                    onClick={loadCsvSample}
                    className="text-xs text-blue-400 hover:text-blue-300 font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <ArrowUpRight className="w-3 h-3" />
                    Load Sample Headers & Data
                  </button>
                </div>

                <textarea
                  placeholder="sku,name,brand,type,basePrice,costPrice,categoryId,description&#10;JEAN-SKNY,Slim Fit Stretch Denim,AeroCloth,simple,2200,1100,CAT-101,Breathable dark wash indigo jeans."
                  value={importCsvText}
                  onChange={(e) => setImportCsvText(e.target.value)}
                  rows={6}
                  className="w-full bg-[#09090B] border border-[#27272A] rounded-lg p-3 text-xs text-zinc-300 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-zinc-800">
                <span className="text-[10px] text-zinc-500 italic flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Schema expects: sku*, name*, brand, type, basePrice, costPrice, categoryId, description
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      setIsImportModalOpen(false);
                      setImportStep('input');
                      setParsedRows([]);
                      setImportCsvText('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit" isLoading={isImporting}>
                    Parse & Validate Records
                  </Button>
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-zinc-400 leading-relaxed">
                Review the validation diagnostics before committing changes to the Catalog Database. Only products satisfying mandatory SKU/Name uniqueness checks can be written.
              </p>

              {/* Statistics Overview */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#09090B] border border-zinc-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] uppercase text-zinc-500 font-semibold tracking-wider block">Total Parsed</span>
                  <span className="text-lg font-bold text-white font-mono">{parsedRows.length}</span>
                </div>
                <div className="bg-emerald-950/20 border border-emerald-900/40 p-3 rounded-xl text-center">
                  <span className="text-[10px] uppercase text-emerald-500 font-semibold tracking-wider block">Ready to Import</span>
                  <span className="text-lg font-bold text-emerald-400 font-mono">
                    {parsedRows.filter((r) => r.status === 'valid').length}
                  </span>
                </div>
                <div className="bg-red-950/20 border border-red-900/40 p-3 rounded-xl text-center">
                  <span className="text-[10px] uppercase text-red-500 font-semibold tracking-wider block">Rejected / Errant</span>
                  <span className="text-lg font-bold text-red-400 font-mono">
                    {parsedRows.filter((r) => r.status !== 'valid').length}
                  </span>
                </div>
              </div>

              {/* Summary Table Preview list */}
              <div className="border border-zinc-800 rounded-xl overflow-hidden bg-[#09090B]">
                <div className="max-h-60 overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-900/80 text-[10px] font-bold text-zinc-400 uppercase border-b border-zinc-800 font-mono">
                        <th className="p-3">SKU</th>
                        <th className="p-3">Product Name</th>
                        <th className="p-3">Brand</th>
                        <th className="p-3 text-right">Price</th>
                        <th className="p-3 text-center">Validation Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60 text-xs">
                      {parsedRows.map((row, idx) => {
                        const isValid = row.status === 'valid';
                        return (
                          <tr key={idx} className={`hover:bg-zinc-900/40 ${!isValid ? 'bg-red-950/5' : ''}`}>
                            <td className="p-3 font-mono font-semibold text-zinc-300">
                              {row.sku || <span className="text-red-500 italic">Empty</span>}
                            </td>
                            <td className="p-3 font-medium text-white max-w-[140px] truncate" title={row.name}>
                              {row.name || <span className="text-red-500 italic">Empty</span>}
                            </td>
                            <td className="p-3 text-zinc-400">{row.brand}</td>
                            <td className="p-3 text-right font-mono text-zinc-300">৳{row.basePrice}</td>
                            <td className="p-3 text-center">
                              <div className="flex flex-col items-center justify-center gap-1">
                                {isValid ? (
                                  <Badge variant="success" className="text-[9px] px-2 py-0.5">Valid Row</Badge>
                                ) : (
                                  <>
                                    <Badge variant="danger" className="text-[9px] px-2 py-0.5 flex items-center gap-1">
                                      <AlertTriangle className="w-2.5 h-2.5" />
                                      {row.status === 'duplicate_sku' && 'Duplicate SKU'}
                                      {row.status === 'duplicate_name' && 'Duplicate Name'}
                                      {row.status === 'missing_fields' && 'Missing Info'}
                                      {row.status === 'internal_duplicate' && 'Internal Duplicate'}
                                    </Badge>
                                    <span className="text-[9px] text-red-400 max-w-[120px] leading-tight block">
                                      {row.errorMessage}
                                    </span>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Diagnostics feedback message */}
              {parsedRows.some((r) => r.status !== 'valid') && (
                <div className="p-3 bg-red-950/10 border border-red-900/30 rounded-xl flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-red-300 leading-normal">
                    Some rows failed safety validation filters. If you continue, **only the valid rows** will be imported. To resolve duplicates, click "Modify Data" below to fix the entries inside the CSV text area, or verify against existing catalog products.
                  </p>
                </div>
              )}

              {/* Step Navigation Actions */}
              <div className="flex justify-between items-center pt-3 border-t border-zinc-800">
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => setImportStep('input')}
                  className="text-xs"
                >
                  Modify Data / Re-upload
                </Button>

                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      setIsImportModalOpen(false);
                      setImportStep('input');
                      setParsedRows([]);
                      setImportCsvText('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="success"
                    onClick={handleCommitImport}
                    disabled={parsedRows.filter(r => r.status === 'valid').length === 0}
                  >
                    Commit {parsedRows.filter(r => r.status === 'valid').length} Products
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

    </div>
  );
};
