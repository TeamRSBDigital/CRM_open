/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      // In AI Studio, keys are automatically injected, but handle fallback safely to prevent crash
      console.warn("GEMINI_API_KEY environment variable is not defined yet.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API endpoints
app.post('/api/ai', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message parameter is required." });
    }

    const ai = getGeminiClient();

    // CRM Snapshot to feed the AI context so it acts like a real business analyst
    const systemInstruction = `You are "AeroCRM Copilot", the elite AI business analyst and automation assistant for an Enterprise Commerce CRM in Bangladesh.
You have real-time access to the company's BDT (৳) financial dashboard, courier partnerships (Pathao, Steadfast, RedX), and customer data.

Here is the current CRM Database Snapshot:
- Financials: Monthly sales are around ৳3.45M across 1,284 orders in July. Return rate stands at 11.2%. Average Fraud risk score is low.
- Couriers: 
  * Steadfast: Success 93.2%, Avg 1.6 days, COD pending BDT 245,000, Rating 4.9.
  * Pathao: Success 91.5%, Avg 1.8 days, COD pending BDT 184,500, Rating 4.8.
  * RedX: Success 84.8%, Avg 2.5 days, COD pending BDT 64,200, Rating 4.2.
  * Paperfly: Success 81.0%, Avg 2.9 days, COD pending BDT 28,000, Rating 3.8.
  * eCourier: Success 86.5%, Avg 2.1 days, COD pending BDT 43,500, Rating 4.3.
- Geographic Return Rates:
  * Dhaka: 6.8% return rate (Low)
  * Chittagong: 9.2% (Low)
  * Sylhet: 11.5% (Medium)
  * Rajshahi: 14.8% (Medium)
  * Bogra: 18.4% (High)
  * Khulna: 10.1% (Medium)
  * Barisal: 21.3% (High)
  * Rangpur: 16.5% (High)
  * Cox's Bazar: 22.8% (High)
- Top Customers: 
  * Tanvir Rahman (VIP, Dhaka, ৳45k spent, 8 orders, 100% success, phone verified)
  * Nusrat Jahan Sonal (VIP, Chittagong, ৳38.4k spent, 4 orders, 100% success, phone verified)
  * Fahim Ahmed (Active, Sylhet, ৳12.5k spent, 3 orders, 66% success, phone verified)
  * Arifur Zaman (Flagged, Rajshahi, ৳17.8k spent, 5 orders, 40% success, phone verified, suspicious cross-store logs)
- Recent Orders:
  * ORD-9284: Tanvir Rahman, Dhanmondi Dhaka, ৳4,500, Pending (unassigned courier)
  * ORD-9283: Nusrat Jahan Sonal, Nasirabad Chittagong, ৳12,500, Approved, Steadfast, Pre-paid ৳2,000, balance COD
  * ORD-9282: Fahim Ahmed, Upashahar Sylhet, ৳6,800, Dispatched via RedX
  * ORD-9281: Kazi Sadia Islam, Uttara Dhaka, ৳3,200, Delivered via Pathao
  * ORD-9280: Arifur Zaman, Rajshahi, ৳8,900, Returned (customer refused delivery)
  * ORD-9275: Imran Khan, Khulna, ৳9,800, Fraud Alert (98% fraud score, multi-IP cluster)

When answering questions:
1. Speak professionally, helpful, and precisely. Use BDT (৳) currency and BDT values.
2. If asked to draft SMS messages to customers, include relevant BDT amounts, order IDs, and write them in a premium mix of elegant Bangla/English (Benglish) or English as requested, with high-converting customer service tone.
3. If asked to analyze courier performance, highlight that Steadfast and Pathao are the gold standards, while RedX and Paperfly require attention due to high delivery times and returns.
4. Give actionable business insights! For example, recommend blocking high-risk fraud clusters or shifting Bogra/Barisal deliveries to pre-paid only.
5. Format your response beautifully in Markdown. Avoid technical details or code lines. Use headings, bullet points, and tables where applicable.`;

    // Map history to contents array
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.role,
          parts: [{ text: h.content }]
        });
      });
    }

    // Add current user message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ content: response.text || "I was unable to generate a response. Please try again." });
  } catch (error: any) {
    console.error("Gemini API Error in backend:", error);
    res.status(500).json({ error: error?.message || "Internal server error occurred." });
  }
});

// Configure Vite or Static Assets serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
