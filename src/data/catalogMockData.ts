/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Category, CatalogAttribute, CatalogProduct } from '../types';

export const initialCategories: Category[] = [
  {
    id: "CAT-101",
    name: "Men's Apparel",
    slug: "mens-apparel",
    parentId: null,
    description: "Quality menswear, casual outfits, formal attire, and traditional items."
  },
  {
    id: "CAT-102",
    name: "Women's Apparel",
    slug: "womens-apparel",
    parentId: null,
    description: "Stunning sarees, kurtis, western apparel, and wedding wear collections."
  },
  {
    id: "CAT-103",
    name: "Electronics",
    slug: "electronics",
    parentId: null,
    description: "Smartphones, home appliances, devices, and accessories."
  },
  {
    id: "CAT-104",
    name: "Tops & Shirts",
    slug: "tops-shirts",
    parentId: "CAT-101",
    description: "Casual t-shirts, premium shirts, and polo lines for men."
  },
  {
    id: "CAT-105",
    name: "Saree & Kurtis",
    slug: "saree-kurtis",
    parentId: "CAT-102",
    description: "Traditional Jamdani, Tangail cotton sarees, and luxury designer kurtas."
  },
  {
    id: "CAT-106",
    name: "Gadgets & Accessories",
    slug: "gadgets",
    parentId: "CAT-103",
    description: "ANC headphones, smartwatches, powerbanks, and modern travel chargers."
  }
];

export const initialAttributes: CatalogAttribute[] = [
  {
    id: "ATTR-01",
    name: "Color",
    slug: "color",
    values: ["Navy Blue", "Crimson Red", "Classic Black", "Snow White", "Emerald Green"]
  },
  {
    id: "ATTR-02",
    name: "Size",
    slug: "size",
    values: ["S", "M", "L", "XL", "XXL"]
  },
  {
    id: "ATTR-03",
    name: "Storage",
    slug: "storage",
    values: ["128GB", "256GB", "512GB"]
  }
];

export const initialProducts: CatalogProduct[] = [
  {
    id: "PROD-1001",
    name: "Premium Cotton Polo",
    slug: "premium-cotton-polo",
    type: "variable",
    basePrice: 1200,
    costPrice: 650,
    sku: "POLO-PREM",
    categoryId: "CAT-104",
    brand: "AeroCloth",
    status: "Active",
    description: "100% combed cotton pique fabric with double-needle tailoring. Features superior breathability perfect for Bangladesh weather.",
    image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=500&auto=format&fit=crop&q=60",
    attributes: ["ATTR-01", "ATTR-02"],
    variants: [
      {
        id: "VAR-101",
        sku: "POLO-PREM-NV-M",
        price: 1200,
        stock: 45,
        attributeValues: { "Color": "Navy Blue", "Size": "M" }
      },
      {
        id: "VAR-102",
        sku: "POLO-PREM-NV-L",
        price: 1200,
        stock: 30,
        attributeValues: { "Color": "Navy Blue", "Size": "L" }
      },
      {
        id: "VAR-103",
        sku: "POLO-PREM-RD-M",
        price: 1250,
        stock: 20,
        attributeValues: { "Color": "Crimson Red", "Size": "M" }
      },
      {
        id: "VAR-104",
        sku: "POLO-PREM-RD-L",
        price: 1250,
        stock: 15,
        attributeValues: { "Color": "Crimson Red", "Size": "L" }
      },
      {
        id: "VAR-105",
        sku: "POLO-PREM-BK-XL",
        price: 1300,
        stock: 10,
        attributeValues: { "Color": "Classic Black", "Size": "XL" }
      }
    ]
  },
  {
    id: "PROD-1002",
    name: "Genuine Leather Bifold Wallet",
    slug: "genuine-leather-bifold-wallet",
    type: "simple",
    basePrice: 1800,
    costPrice: 950,
    sku: "WAL-LTH-01",
    categoryId: "CAT-101",
    brand: "Dhaka Leather Co.",
    status: "Active",
    description: "Sourced from local grain leather, handcrafted by master artisans in Hazaribagh. Contains 6 card slots and dual cash compartments.",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&auto=format&fit=crop&q=60",
    attributes: []
  },
  {
    id: "PROD-1003",
    name: "Pure Handloom Tangail Cotton Saree",
    slug: "pure-handloom-tangail-saree",
    type: "simple",
    basePrice: 6500,
    costPrice: 3800,
    sku: "SAREE-TNG-02",
    categoryId: "CAT-105",
    brand: "Elite Saree",
    status: "Active",
    description: "Traditional Tangail handwoven saree. Features elaborate border work and gold zari threads.",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=60",
    attributes: []
  },
  {
    id: "PROD-1004",
    name: "Wireless ANC Earbuds Pro",
    slug: "wireless-anc-earbuds-pro",
    type: "variable",
    basePrice: 4500,
    costPrice: 2600,
    sku: "EAR-ANC-PRO",
    categoryId: "CAT-106",
    brand: "AeroSound",
    status: "Active",
    description: "Hybrid active noise cancellation up to 40dB, 12mm drivers, and custom app integration. 30 hours of total playtime.",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&auto=format&fit=crop&q=60",
    attributes: ["ATTR-01"],
    variants: [
      {
        id: "VAR-201",
        sku: "EAR-ANC-PRO-BK",
        price: 4500,
        stock: 12,
        attributeValues: { "Color": "Classic Black" }
      },
      {
        id: "VAR-202",
        sku: "EAR-ANC-PRO-WT",
        price: 4500,
        stock: 8,
        attributeValues: { "Color": "Snow White" }
      }
    ]
  },
  {
    id: "PROD-1005",
    name: "Premium Silk Kurta",
    slug: "premium-silk-kurta",
    type: "simple",
    basePrice: 2800,
    costPrice: 1500,
    sku: "KURTA-SILK-05",
    categoryId: "CAT-101",
    brand: "AeroCloth",
    status: "Draft",
    description: "Luxurious silk blend kurta designed for festive celebrations. Intricate collar embroidery and slim fit tailoring.",
    image: "https://images.unsplash.com/photo-1597983073453-ef25a894def1?w=500&auto=format&fit=crop&q=60",
    attributes: []
  }
];
