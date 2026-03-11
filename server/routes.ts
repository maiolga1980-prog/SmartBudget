import type { Express } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { storage } from "./storage";
import { insertTransactionSchema, insertSavingsGoalSchema, insertGoalSchema, insertCategorySchema, insertInvestmentSchema, insertWishListSchema, insertRecurringTransactionSchema, insertSavedCalculationSchema } from "@shared/schema";
import { z } from "zod";
import {
  ObjectStorageService,
  ObjectNotFoundError,
} from "./objectStorage";
import { setupAuth, hashPassword, comparePasswords } from "./auth";
import Stripe from "stripe";
import { Resend } from "resend";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();
console.log('✅ Environment variables loaded from .env');

// App version based on server start time - changes on every republish/restart
const APP_VERSION = Date.now().toString();
console.log(`📦 App version: ${APP_VERSION}`);

// Initialize Stripe with proper environment variable handling
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  console.error('STRIPE_SECRET_KEY not configured. Subscription functionality disabled.');
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: "2025-08-27.basil", // Use a valid Stripe API version
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Global HEAD request handler - MUST be first for Vite HMR
  app.use((req, res, next) => {
    if (req.method === 'HEAD') {
      return res.sendStatus(200);
    }
    next();
  });

  app.get('/manifest.json', (req, res) => {
    res.setHeader('Content-Type', 'application/manifest+json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.sendFile(path.join(process.cwd(), 'client', 'public', 'manifest.json'));
  });

  // Health check endpoint
  app.get("/api", (req, res) => {
    res.json({ status: "ok", message: "SmartBudget API is running" });
  });

  // App version endpoint - for client version checking
  app.get("/api/version", (req, res) => {
    res.json({ version: APP_VERSION });
  });

  // Feedback endpoint
  app.post("/api/feedback", async (req, res) => {
    const { type, message } = req.body;
    if (!message || !type) {
      return res.status(400).json({ error: "Missing fields" });
    }
    const user = (req as any).user;
    const userEmail = user?.email || "anonymous";
    const userName = user?.name || user?.username || "לא ידוע";
    const typeLabel = type === "bug" ? "תקלה" : "הצעה לשיפור";

    console.log(`[FEEDBACK] type=${type} from=${userEmail}: ${message}`);

    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const fromEmail = (process.env.FROM_EMAIL || 'noreply@smartbudgetglobal.com').trim();
      await resend.emails.send({
        from: fromEmail,
        to: "finolga10@gmail.com",
        subject: `SmartBudget - משוב חדש: ${typeLabel}`,
        html: `
          <div style="font-family: Arial, sans-serif; direction: rtl; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #4F46E5;">משוב חדש מ-SmartBudget</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px; font-weight: bold; width: 120px;">סוג:</td>
                <td style="padding: 8px;">${typeLabel}</td>
              </tr>
              <tr style="background: #f9f9f9;">
                <td style="padding: 8px; font-weight: bold;">משתמש:</td>
                <td style="padding: 8px;">${userName}</td>
              </tr>
              <tr>
                <td style="padding: 8px; font-weight: bold;">מייל:</td>
                <td style="padding: 8px;"><a href="mailto:${userEmail}">${userEmail}</a></td>
              </tr>
              <tr style="background: #f9f9f9;">
                <td style="padding: 8px; font-weight: bold; vertical-align: top;">הודעה:</td>
                <td style="padding: 8px; white-space: pre-wrap;">${message}</td>
              </tr>
            </table>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error("[FEEDBACK] Failed to send email:", emailErr);
    }

    res.json({ success: true });
  });

  // Setup authentication
  setupAuth(app);

  // Send invoices by email
  app.post("/api/invoices/send-email", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ error: "Authentication required" });
    }
    const user = req.user;

    const { year, toEmail } = req.body;
    if (!year || !toEmail) return res.status(400).json({ error: "Missing year or email" });

    try {
      const transactions = await storage.getTransactions(user.id);
      const withAttachments = transactions.filter(tx => {
        if (!tx.attachments || tx.attachments.length === 0) return false;
        return new Date(tx.date).getUTCFullYear().toString() === String(year);
      });

      if (withAttachments.length === 0) {
        return res.status(400).json({ error: "No invoices found for this year" });
      }

      // Build ZIP in memory
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();

      for (const tx of withAttachments) {
        const month = new Date(tx.date).toLocaleString('en-US', { month: '2-digit', timeZone: 'UTC' });
        const monthName = new Date(tx.date).toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
        const folderName = `${month}_${monthName}`;
        const folder = zip.folder(folderName)!;

        for (const raw of (tx.attachments || [])) {
          try {
            const att = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (!att?.data) continue;
            const base64 = att.data.includes(',') ? att.data.split(',')[1] : att.data;
            const date = new Date(tx.date).toISOString().slice(0, 10);
            const safeName = `${date}_${(tx.description || 'invoice').replace(/[^a-zA-Z0-9\u0590-\u05FF]/g, '_')}_${att.name || 'file'}`;
            folder.file(safeName, base64, { base64: true });
          } catch {}
        }
      }

      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
      const zipBase64 = zipBuffer.toString('base64');

      const resend = new Resend(process.env.RESEND_API_KEY);
      const fromEmail = (process.env.FROM_EMAIL || 'noreply@smartbudgetglobal.com').trim();
      const userName = (user as any).username || (user as any).name || 'משתמש';

      console.log(`[INVOICES EMAIL] Sending from=${fromEmail} to=${toEmail} year=${year} attachments=${withAttachments.length}`);

      const sendResult = await resend.emails.send({
        from: fromEmail,
        to: toEmail,
        subject: `SmartBudget - חשבוניות ${year}`,
        html: `
          <div style="font-family: Arial, sans-serif; direction: rtl; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #4F46E5;">SmartBudget - חשבוניות ${year}</h2>
            <p>שלום ${userName},</p>
            <p>מצורפות כל החשבוניות שלך לשנת ${year} בקובץ ZIP מסודר לפי חודשים.</p>
            <p style="color: #666; font-size: 14px;">סה"כ עסקאות עם קבצים מצורפים: ${withAttachments.length}</p>
            <hr/>
            <p style="color: #999; font-size: 12px;">נשלח ע"י SmartBudget</p>
          </div>
        `,
        attachments: [
          {
            filename: `SmartBudget_Invoices_${year}.zip`,
            content: zipBase64,
          }
        ]
      });

      console.log(`[INVOICES EMAIL] Resend result:`, JSON.stringify(sendResult));

      if (sendResult.error) {
        console.error(`[INVOICES EMAIL] Resend error:`, sendResult.error);
        return res.status(500).json({ error: `Resend error: ${sendResult.error.message || JSON.stringify(sendResult.error)}` });
      }

      res.json({ success: true, count: withAttachments.length });
    } catch (err: any) {
      console.error("[INVOICES EMAIL] Error:", err);
      res.status(500).json({ error: err.message || "Failed to send email" });
    }
  });

  // Transactions
  app.get("/api/transactions", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const transactions = await storage.getTransactions(req.user.id);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction({
        ...validatedData,
        userId: req.user.id
      });
      res.json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid transaction data", errors: error.errors });
      } else if ((error as Error).message === 'LIMIT_REACHED') {
        res.status(403).json({ 
          message: "Usage limit reached", 
          code: "LIMIT_REACHED",
          upgrade: true 
        });
      } else {
        res.status(500).json({ message: "Failed to create transaction" });
      }
    }
  });

  // Create recurring transaction with pre-generated transactions
  app.post("/api/transactions/create-recurring", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { frequency, isFixed, ...transactionData } = req.body;
      
      // Validate frequency
      const validFrequencies = ['weekly', 'monthly', 'yearly'];
      if (!validFrequencies.includes(frequency)) {
        return res.status(400).json({ 
          message: "Invalid frequency. Must be one of: weekly, monthly, yearly" 
        });
      }
      
      // Validate transaction data
      const validatedTransactionData = insertTransactionSchema.parse(transactionData);
      
      // Create the recurring transaction
      // Convert boolean to integer (1 = true, 0 = false)
      const isFixedInt = isFixed !== undefined ? (isFixed ? 1 : 0) : 1;
      
      const recurringTransaction = await storage.createRecurringTransaction({
        description: validatedTransactionData.description,
        amount: validatedTransactionData.amount,
        category: validatedTransactionData.category,
        type: validatedTransactionData.type,
        frequency: frequency,
        isFixed: isFixedInt,
        userId: req.user.id,
        nextDue: validatedTransactionData.date,
      });

      // Calculate 12 transactions based on frequency
      const transactions = [];
      let currentDate = new Date(validatedTransactionData.date);
      
      for (let i = 0; i < 12; i++) {
        // Create transaction for this period - convert to proper format
        const transaction = await storage.createTransaction({
          description: validatedTransactionData.description,
          amount: validatedTransactionData.amount.toString(),
          category: validatedTransactionData.category,
          type: validatedTransactionData.type,
          date: currentDate,
          attachments: validatedTransactionData.attachments,
          userId: req.user.id,
          recurringTransactionId: recurringTransaction.id,
        });
        transactions.push(transaction);
        
        // Calculate next date based on frequency
        const nextDate = new Date(currentDate);
        if (frequency === 'weekly') {
          nextDate.setDate(nextDate.getDate() + 7);
        } else if (frequency === 'monthly') {
          nextDate.setMonth(nextDate.getMonth() + 1);
        } else if (frequency === 'yearly') {
          nextDate.setFullYear(nextDate.getFullYear() + 1);
        }
        currentDate = nextDate;
      }

      res.json({ 
        recurringTransaction, 
        transactions,
        message: `Created recurring transaction and ${transactions.length} transactions` 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid transaction data", errors: error.errors });
      } else if ((error as Error).message === 'LIMIT_REACHED') {
        res.status(403).json({ 
          message: "Usage limit reached", 
          code: "LIMIT_REACHED",
          upgrade: true 
        });
      } else {
        console.error('Error creating recurring transaction:', error);
        res.status(500).json({ message: "Failed to create recurring transaction" });
      }
    }
  });

  app.put("/api/transactions/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      const validatedData = insertTransactionSchema.partial().parse(req.body);
      
      // Check ownership before updating
      const existingTransaction = await storage.getTransaction(id);
      if (!existingTransaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      
      if (existingTransaction.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only update your own transactions" });
      }
      
      const transaction = await storage.updateTransaction(id, validatedData);
      res.json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid transaction data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update transaction" });
      }
    }
  });

  app.delete("/api/transactions/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      
      // Check ownership before deleting
      const existingTransaction = await storage.getTransaction(id);
      if (!existingTransaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      
      if (existingTransaction.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only delete your own transactions" });
      }
      
      const deleted = await storage.deleteTransaction(id);
      res.json({ message: "Transaction deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete transaction" });
    }
  });

  // Recurring Transactions
  app.get("/api/recurring-transactions", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const recurringTransactions = await storage.getRecurringTransactions(req.user.id);
      res.json(recurringTransactions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recurring transactions" });
    }
  });

  app.post("/api/recurring-transactions", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const validatedData = insertRecurringTransactionSchema.parse(req.body);
      const recurringTransaction = await storage.createRecurringTransaction({
        ...validatedData,
        userId: req.user.id
      });
      res.json(recurringTransaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid recurring transaction data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create recurring transaction" });
      }
    }
  });

  app.patch("/api/recurring-transactions/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      const validatedData = insertRecurringTransactionSchema.partial().parse(req.body);
      
      // Check ownership before updating
      const existing = await storage.getRecurringTransaction(id);
      if (!existing) {
        return res.status(404).json({ message: "Recurring transaction not found" });
      }
      
      if (existing.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only update your own recurring transactions" });
      }
      
      const updated = await storage.updateRecurringTransaction(id, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid recurring transaction data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update recurring transaction" });
      }
    }
  });

  app.delete("/api/recurring-transactions/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      
      // Check ownership before deleting
      const existing = await storage.getRecurringTransaction(id);
      if (!existing) {
        return res.status(404).json({ message: "Recurring transaction not found" });
      }
      
      if (existing.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only delete your own recurring transactions" });
      }
      
      await storage.deleteRecurringTransaction(id);
      res.json({ message: "Recurring transaction deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete recurring transaction" });
    }
  });

  // Process recurring transactions - called automatically or manually
  app.post("/api/recurring-transactions/process", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      await storage.processRecurringTransactions();
      res.json({ message: "Recurring transactions processed successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to process recurring transactions" });
    }
  });

  // Create transaction from single recurring transaction
  app.post("/api/recurring-transactions/:id/create-transaction", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      
      // Check ownership before creating
      const existing = await storage.getRecurringTransaction(id);
      if (!existing) {
        return res.status(404).json({ message: "Recurring transaction not found" });
      }
      
      if (existing.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only create transactions from your own recurring transactions" });
      }
      
      const transaction = await storage.createTransactionFromRecurring(id);
      res.json(transaction);
    } catch (error) {
      res.status(500).json({ message: "Failed to create transaction from recurring transaction" });
    }
  });

  // Saved Calculations
  app.get("/api/saved-calculations", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const calculations = await storage.getSavedCalculations(req.user.id);
      res.json(calculations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch saved calculations" });
    }
  });

  app.post("/api/saved-calculations", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const validatedData = insertSavedCalculationSchema.parse(req.body);
      const calculation = await storage.createSavedCalculation({
        ...validatedData,
        userId: req.user.id,
      });
      res.json(calculation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to save calculation" });
    }
  });

  app.delete("/api/saved-calculations/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      
      // Check ownership before deleting - use userId parameter for security
      const existing = await storage.getSavedCalculation(id, req.user.id);
      if (!existing) {
        return res.status(404).json({ message: "Saved calculation not found" });
      }
      
      await storage.deleteSavedCalculation(id);
      res.json({ message: "Saved calculation deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete saved calculation" });
    }
  });

  // Categories
  app.get("/api/categories", async (_req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Sync missing categories - adds new categories that don't exist yet
  app.post("/api/sync-categories", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const newCategories = [
        // 🏠 בית ומשק בית
        { name: "חיות מחמד", type: "expense" as const, color: "#fb7185", categoryGroup: "🏠 בית ומשק בית" },
        
        // 🚗 תחבורה
        { name: "דלק וחניה", type: "expense" as const, color: "#fb923c", categoryGroup: "🚗 תחבורה" },
        { name: "תחזוקת רכב", type: "expense" as const, color: "#94a3b8", categoryGroup: "🚗 תחבורה" },
        
        // 🍽️ מזון ומסעדות
        { name: "בית קפה ומסעדות", type: "expense" as const, color: "#fbbf24", categoryGroup: "🍽️ מזון ומסעדות" },
        
        // 👗 קניות והופעה
        { name: "טיפוח ויופי", type: "expense" as const, color: "#a78bfa", categoryGroup: "👗 קניות והופעה" },
        
        // 🏥 בריאות
        { name: "ויטמינים ותוספי תזונה", type: "expense" as const, color: "#22c55e", categoryGroup: "🏥 בריאות" },
        
        // 🎉 בילויים ופנאי
        { name: "ספורט וכושר", type: "expense" as const, color: "#34d399", categoryGroup: "🎉 בילויים ופנאי" },
        { name: "תחביבים", type: "expense" as const, color: "#60a5fa", categoryGroup: "🎉 בילויים ופנאי" },
        { name: "מתנות לאחרים", type: "expense" as const, color: "#f472b6", categoryGroup: "🎉 בילויים ופנאי" },
        { name: "טיולים ונופש", type: "expense" as const, color: "#38bdf8", categoryGroup: "🎉 בילויים ופנאי" },
        
        // 💰 פיננסים
        { name: "הלוואות והחזרים", type: "expense" as const, color: "#ef4444", categoryGroup: "💰 פיננסים" },
        { name: "תרומות וצדקה", type: "expense" as const, color: "#10b981", categoryGroup: "💰 פיננסים" },
        
        // 💼 עסק ומקצוע
        { name: "רכישת סחורה", type: "expense" as const, color: "#be185d", categoryGroup: "💼 עסק ומקצוע" },
        { name: "הוצאות שיווק ופרסום", type: "expense" as const, color: "#0369a1", categoryGroup: "💼 עסק ומקצוע" },
        { name: "הוצאות משרד", type: "expense" as const, color: "#059669", categoryGroup: "💼 עסק ומקצוע" },
        { name: "הוצאות תחבורה עסקית", type: "expense" as const, color: "#b45309", categoryGroup: "💼 עסק ומקצוע" },
        { name: "עמלות ועלויות", type: "expense" as const, color: "#7e22ce", categoryGroup: "💼 עסק ומקצוע" },
        
        // 💰 השקעות (הכנסות)
        { name: "הכנסות משכירות", type: "income" as const, color: "#059669", categoryGroup: "💰 השקעות" },
        { name: "הכנסות פסיביות", type: "income" as const, color: "#6366f1", categoryGroup: "💰 השקעות" },
        { name: "הכנסות קריפטו", type: "income" as const, color: "#f59e0b", categoryGroup: "💰 השקעות" },
        
        // 💼 עבודה ועסק (הכנסות)
        { name: "שירותי ליווי מקצועי", type: "income" as const, color: "#0891b2", categoryGroup: "💼 עבודה ועסק" },
        { name: "שכר הרצאות/הדרכות", type: "income" as const, color: "#8b5cf6", categoryGroup: "💼 עבודה ועסק" },
        { name: "מכירות מוצרים", type: "income" as const, color: "#059669", categoryGroup: "💼 עבודה ועסק" },
        { name: "מכירות באינטרנט", type: "income" as const, color: "#0ea5e9", categoryGroup: "💼 עבודה ועסק" },
        { name: "רווחי מסחר", type: "income" as const, color: "#7c2d12", categoryGroup: "💼 עבודה ועסק" },
        { name: "עמלות ומתווכות", type: "income" as const, color: "#be123c", categoryGroup: "💼 עבודה ועסק" },
        
        // 🎁 אחר (הכנסות)
        { name: "מכירת חפצים", type: "income" as const, color: "#0891b2", categoryGroup: "🎁 אחר" },
        { name: "מענק ממשלתי", type: "income" as const, color: "#84cc16", categoryGroup: "🎁 אחר" },
        { name: "פיצויים ביטוח", type: "income" as const, color: "#22c55e", categoryGroup: "🎁 אחר" },
        { name: "החזרי מס", type: "income" as const, color: "#10b981", categoryGroup: "🎁 אחר" },
        { name: "הכנסות מהימורים/לוטו", type: "income" as const, color: "#ef4444", categoryGroup: "🎁 אחר" },
        { name: "הכנסות אחרות", type: "income" as const, color: "#65a30d", categoryGroup: "🎁 אחר" }
      ];

      const existingCategories = await storage.getCategories();
      const existingNames = new Set(existingCategories.map(c => c.name));
      
      let addedCount = 0;
      for (const category of newCategories) {
        if (!existingNames.has(category.name)) {
          await storage.createCategory(category);
          addedCount++;
        }
      }

      res.json({ 
        message: `Successfully synced categories. Added ${addedCount} new categories.`,
        addedCount,
        totalCategories: existingCategories.length + addedCount
      });
    } catch (error) {
      console.error("Error syncing categories:", error);
      res.status(500).json({ message: "Failed to sync categories" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const validatedData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(validatedData);
      res.json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid category data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create category" });
      }
    }
  });

  // Savings Goals
  app.get("/api/savings-goals", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const goals = await storage.getSavingsGoals(req.user.id);
      res.json(goals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch savings goals" });
    }
  });

  app.post("/api/savings-goals", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const validatedData = insertSavingsGoalSchema.parse(req.body);
      const goal = await storage.createSavingsGoal({
        ...validatedData,
        userId: req.user.id
      });
      res.json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid savings goal data", errors: error.errors });
      } else if ((error as Error).message === 'LIMIT_REACHED') {
        res.status(403).json({ 
          message: "Usage limit reached", 
          code: "LIMIT_REACHED",
          upgrade: true 
        });
      } else {
        res.status(500).json({ message: "Failed to create savings goal" });
      }
    }
  });

  app.put("/api/savings-goals/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      const validatedData = insertSavingsGoalSchema.partial().parse(req.body);
      
      // Check ownership before updating
      const existingGoal = await storage.getSavingsGoal(id);
      if (!existingGoal) {
        return res.status(404).json({ message: "Savings goal not found" });
      }
      
      if (existingGoal.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only update your own savings goals" });
      }
      
      const goal = await storage.updateSavingsGoal(id, validatedData);
      res.json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid savings goal data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update savings goal" });
      }
    }
  });

  app.delete("/api/savings-goals/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      
      // Check ownership before deleting
      const existingGoal = await storage.getSavingsGoal(id);
      if (!existingGoal) {
        return res.status(404).json({ message: "Savings goal not found" });
      }
      
      if (existingGoal.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only delete your own savings goals" });
      }
      
      const deleted = await storage.deleteSavingsGoal(id);
      res.json({ message: "Savings goal deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete savings goal" });
    }
  });

  // Goals
  app.get("/api/goals", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const goals = await storage.getGoals(req.user.id);
      res.json(goals);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const validatedData = insertGoalSchema.parse(req.body);
      const goal = await storage.createGoal({
        ...validatedData,
        userId: req.user.id
      });
      res.json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.log('Validation errors:', JSON.stringify(error.errors, null, 2));
        res.status(400).json({ message: "Invalid goal data", errors: error.errors });
      } else if ((error as Error).message === 'LIMIT_REACHED') {
        res.status(403).json({ 
          message: "Usage limit reached", 
          code: "LIMIT_REACHED",
          upgrade: true 
        });
      } else {
        console.log('Goal creation error:', error);
        res.status(500).json({ message: "Failed to create goal" });
      }
    }
  });

  app.put("/api/goals/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      const validatedData = insertGoalSchema.partial().parse(req.body);
      
      // Check ownership before updating
      const existingGoal = await storage.getGoal(id);
      if (!existingGoal) {
        return res.status(404).json({ message: "Goal not found" });
      }
      
      if (existingGoal.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only update your own goals" });
      }
      
      const goal = await storage.updateGoal(id, validatedData);
      res.json(goal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid goal data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update goal" });
      }
    }
  });

  app.delete("/api/goals/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      
      // Check ownership before deleting
      const existingGoal = await storage.getGoal(id);
      if (!existingGoal) {
        return res.status(404).json({ message: "Goal not found" });
      }
      
      if (existingGoal.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only delete your own goals" });
      }
      
      const deleted = await storage.deleteGoal(id);
      res.json({ message: "Goal deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete goal" });
    }
  });

  // Wish List endpoints
  app.get("/api/wishlist", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const wishList = await storage.getWishList(req.user.id);
      res.json(wishList);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch wish list" });
    }
  });

  app.post("/api/wishlist", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const validatedData = insertWishListSchema.parse(req.body);
      const item = await storage.createWishListItem({
        ...validatedData,
        userId: req.user.id
      });
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid wish list item data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create wish list item" });
      }
    }
  });

  app.put("/api/wishlist/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      const validatedData = insertWishListSchema.partial().parse(req.body);
      
      // Check ownership before updating
      const existingItem = await storage.getWishListItem(id);
      if (!existingItem) {
        return res.status(404).json({ message: "Wish list item not found" });
      }
      
      if (existingItem.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only update your own wish list items" });
      }
      
      const item = await storage.updateWishListItem(id, validatedData);
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid wish list item data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update wish list item" });
      }
    }
  });

  app.delete("/api/wishlist/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      
      // Check ownership before deleting
      const existingItem = await storage.getWishListItem(id);
      if (!existingItem) {
        return res.status(404).json({ message: "Wish list item not found" });
      }
      
      if (existingItem.userId !== req.user.id) {
        return res.status(403).json({ message: "Access denied: You can only delete your own wish list items" });
      }
      
      const deleted = await storage.deleteWishListItem(id);
      res.json({ message: "Wish list item deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete wish list item" });
    }
  });

  // Calculator endpoint
  app.post("/api/calculator/track-usage", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      // Check if user can use calculator
      const canUse = await storage.checkCalculatorLimit(req.user.id);
      if (!canUse) {
        return res.status(403).json({ 
          message: "Usage limit reached", 
          code: "LIMIT_REACHED",
          upgrade: true 
        });
      }

      // Increment calculator usage
      await storage.incrementCalculatorUsage(req.user.id);
      
      res.json({ success: true, message: "Calculator usage tracked" });
    } catch (error) {
      res.status(500).json({ message: "Failed to track calculator usage" });
    }
  });

  // Summary/Dashboard endpoint
  app.get("/api/dashboard/summary", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const transactions = await storage.getTransactions(req.user.id);
      const savingsGoals = await storage.getSavingsGoals(req.user.id);
      
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const monthlyTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getMonth() === currentMonth && 
               transactionDate.getFullYear() === currentYear;
      });
      
      const monthlyIncome = monthlyTransactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const monthlyExpenses = monthlyTransactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      // Total Balance = Current Month Income - Current Month Expenses
      const totalBalance = monthlyIncome - monthlyExpenses;
      
      const totalSavings = savingsGoals
        .reduce((sum, goal) => sum + parseFloat(goal.currentAmount), 0);
      
      // Category breakdown for expenses
      const expensesByCategory = monthlyTransactions
        .filter(t => t.type === "expense")
        .reduce((acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
          return acc;
        }, {} as Record<string, number>);
      
      res.json({
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        totalSavings,
        expensesByCategory,
        recentTransactions: monthlyTransactions.slice(0, 5),
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard summary" });
    }
  });

  // Investments
  app.get("/api/investments", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const investments = await storage.getInvestments(req.user.id);
      res.json(investments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch investments" });
    }
  });

  app.post("/api/investments", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      console.log("Received investment data:", req.body);
      const validatedData = insertInvestmentSchema.parse({
        ...req.body,
        investmentDate: new Date()
      });
      const investment = await storage.createInvestment({
        ...validatedData,
        userId: req.user.id
      });
      res.json(investment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Investment validation error:", error.errors);
        res.status(400).json({ message: "Invalid investment data", errors: error.errors });
      } else {
        console.error("Investment creation error:", error);
        res.status(500).json({ message: "Failed to create investment" });
      }
    }
  });

  app.put("/api/investments/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      const validatedData = insertInvestmentSchema.partial().parse(req.body);
      
      // Check ownership before updating
      const existingInvestment = await storage.getInvestment(id);
      if (!existingInvestment) {
        return res.status(404).json({ message: "Investment not found" });
      }
      
      // Note: Investment table doesn't have userId, this may need to be implemented based on business logic
      // For now, we'll allow all authenticated users to update investments
      
      const investment = await storage.updateInvestment(id, validatedData);
      res.json(investment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid investment data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update investment" });
      }
    }
  });

  app.delete("/api/investments/:id", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { id } = req.params;
      
      // Check ownership before deleting
      const existingInvestment = await storage.getInvestment(id);
      if (!existingInvestment) {
        return res.status(404).json({ message: "Investment not found" });
      }
      
      // Note: Investment table doesn't have userId, this may need to be implemented based on business logic
      // For now, we'll allow all authenticated users to delete investments
      
      const deleted = await storage.deleteInvestment(id);
      res.json({ message: "Investment deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete investment" });
    }
  });

  // Object Storage endpoints
  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  app.post("/api/objects/normalize", async (req, res) => {
    if (!req.body.imageUrl) {
      return res.status(400).json({ error: "imageUrl is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(
        req.body.imageUrl,
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error normalizing image path:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Coupon validation endpoint
  app.post("/api/validate-coupon", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { code } = req.body;
      
      if (!code || typeof code !== 'string') {
        return res.status(400).json({ message: "Coupon code is required" });
      }

      // Define available coupons
      const coupons: Record<string, any> = {
        'FREEMONTH': {
          code: 'FREEMONTH',
          type: 'free_month',
          description: 'First month free!',
          active: true,
          applicable_to: ['monthly']
        },
        'FAMILY': {
          code: 'FAMILY',
          type: 'free_year',
          description: '🎁 Free year for family!',
          active: true,
          applicable_to: ['yearly']
        },
        'WELCOME20': {
          code: 'WELCOME20',
          type: 'percentage',
          discount: 20,
          description: '20% discount for new members',
          active: true,
          applicable_to: ['monthly', 'yearly']
        },
        'SAVE10': {
          code: 'SAVE10',
          type: 'fixed',
          discount: 10,
          description: '$10 off any plan',
          active: true,
          applicable_to: ['monthly', 'yearly']
        }
      };

      const coupon = coupons[code.toUpperCase()];
      
      if (!coupon || !coupon.active) {
        return res.status(400).json({ message: "Invalid or expired coupon code" });
      }

      res.json(coupon);
    } catch (error: any) {
      console.error("Error validating coupon:", error);
      res.status(500).json({ message: "Error validating coupon: " + error.message });
    }
  });

  // Stripe subscription routes - using Checkout Sessions for recurring billing
  app.post("/api/create-subscription", async (req, res) => {
    // Authentication check
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!stripe) {
      return res.status(503).json({ message: "Payment service unavailable" });
    }

    try {
      // Input validation
      const { planId, interval, couponCode } = req.body;
      
      if (!planId || !interval || !['monthly', 'yearly'].includes(interval)) {
        return res.status(400).json({ message: "Invalid subscription plan" });
      }

      const user = req.user as any;
      const { SERVER_PRICING, VALID_COUPONS } = await import('./data/pricing');
      
      // Define base prices from centralized config
      const basePrices = {
        monthly: { amount: Math.round(SERVER_PRICING.MONTHLY_PRICE * 100) },
        yearly: { amount: Math.round(SERVER_PRICING.YEARLY_PRICE * 100) }
      };
      
      const selectedPrice = basePrices[interval as keyof typeof basePrices];
      if (!selectedPrice) {
        return res.status(400).json({ message: "Invalid subscription interval" });
      }

      // Create or retrieve Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          name: user.username,
          metadata: {
            userId: user.id
          }
        });
        customerId = customer.id;
        await storage.updateStripeCustomerId(user.id, customerId);
      }

      // Calculate trial period or discount from coupon
      let trialPeriodDays = 0;
      let couponId: string | undefined;
      
      if (couponCode) {
        const coupon = VALID_COUPONS[couponCode.toUpperCase() as keyof typeof VALID_COUPONS];
        
        if (coupon && coupon.eligiblePlans.includes(interval)) {
          if (coupon.type === 'free_month' && interval === 'monthly') {
            trialPeriodDays = 30; // First month free as trial
          } else if (coupon.type === 'free_year' && interval === 'yearly') {
            trialPeriodDays = 365; // First year free as trial
          } else if (coupon.type === 'percentage' && 'discount' in coupon) {
            // Create a Stripe coupon for percentage discount
            const stripeCoupon = await stripe.coupons.create({
              percent_off: coupon.discount,
              duration: 'once',
              name: couponCode.toUpperCase()
            });
            couponId = stripeCoupon.id;
          } else if (coupon.type === 'fixed' && 'discount' in coupon) {
            // Create a Stripe coupon for fixed amount discount
            const stripeCoupon = await stripe.coupons.create({
              amount_off: coupon.discount * 100,
              currency: 'usd',
              duration: 'once',
              name: couponCode.toUpperCase()
            });
            couponId = stripeCoupon.id;
          }
        }
      }

      // Create Stripe Checkout Session for subscription
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: interval === 'monthly' ? 'SmartBudget Monthly' : 'SmartBudget Yearly',
              description: interval === 'monthly' 
                ? 'Full access to all financial tools - billed monthly'
                : 'Full access to all financial tools - billed yearly (best value!)',
            },
            unit_amount: selectedPrice.amount,
            recurring: {
              interval: interval === 'monthly' ? 'month' : 'year',
            },
          },
          quantity: 1,
        }],
        subscription_data: {
          trial_period_days: trialPeriodDays > 0 ? trialPeriodDays : undefined,
          metadata: {
            userId: user.id,
            planId,
            interval,
            couponCode: couponCode || 'none'
          }
        },
        discounts: couponId ? [{ coupon: couponId }] : undefined,
        success_url: `${req.headers.origin || `${req.protocol}://${req.headers.host}`}/subscription?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.headers.origin || `${req.protocol}://${req.headers.host}`}/subscription?canceled=true`,
        metadata: {
          userId: user.id,
          planId,
          interval
        }
      });

      res.json({ 
        checkoutUrl: session.url,
        sessionId: session.id,
        amount: selectedPrice.amount,
        planId,
        interval,
        couponApplied: couponCode || null
      });
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res
        .status(500)
        .json({ message: "Error creating subscription: " + error.message });
    }
  });

  // Verify Checkout Session and update subscription status
  app.post("/api/verify-checkout", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { sessionId } = req.body;
      const user = req.user as any;

      if (!stripe) {
        return res.status(503).json({ message: "Payment service unavailable" });
      }

      // Retrieve the checkout session
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['subscription']
      });

      if (session.payment_status === 'paid' || session.status === 'complete') {
        const subscription = session.subscription as Stripe.Subscription;
        
        // Update user subscription status in database
        await storage.updateUserStripeInfo(user.id, {
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: subscription?.id || session.id,
          subscriptionStatus: 'active'
        });

        // Get updated user data from database
        const updatedUser = await storage.getUser(user.id);

        if (updatedUser && req.user) {
          Object.assign(req.user, {
            subscriptionStatus: updatedUser.subscriptionStatus,
            stripeCustomerId: updatedUser.stripeCustomerId,
            stripeSubscriptionId: updatedUser.stripeSubscriptionId,
            trialStartDate: updatedUser.trialStartDate || null,
            trialEndDate: updatedUser.trialEndDate || null,
          });
        }
        
        res.json({ 
          success: true, 
          message: "Subscription activated successfully",
          subscriptionId: subscription?.id,
          interval: session.metadata?.interval,
          user: {
            id: updatedUser?.id,
            username: updatedUser?.username,
            email: updatedUser?.email,
            subscriptionStatus: updatedUser?.subscriptionStatus,
            trialStartDate: updatedUser?.trialStartDate || null,
            trialEndDate: updatedUser?.trialEndDate || null,
          }
        });
      } else {
        res.status(400).json({ 
          success: false, 
          message: "Payment not completed" 
        });
      }
    } catch (error: any) {
      res.status(500).json({ 
        message: "Error processing payment: " + error.message 
      });
    }
  });

  // Get subscription status
  app.get("/api/subscription/status", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      const user = req.user as any;
      res.json({ 
        subscriptionStatus: user.subscriptionStatus || "inactive",
        stripeCustomerId: user.stripeCustomerId,
        stripeSubscriptionId: user.stripeSubscriptionId
      });
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error fetching subscription status: " + error.message });
    }
  });

  // Cancel subscription
  app.post("/api/cancel-subscription", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const user = req.user as any;
      
      // If user has Stripe subscription, cancel it
      if (stripe && user.stripeSubscriptionId) {
        try {
          await stripe.subscriptions.cancel(user.stripeSubscriptionId);
        } catch (stripeError) {
          console.error("Error canceling Stripe subscription:", stripeError);
        }
      }

      res.json({ 
        message: "Subscription canceled successfully",
        subscriptionStatus: 'canceled'
      });
    } catch (error: any) {
      console.error("Error canceling subscription:", error);
      res.status(500).json({ message: "Error canceling subscription: " + error.message });
    }
  });

  // Admin: Get users list (authenticated + admin only)
  app.get("/api/admin/users", async (req, res) => {
    console.log("[Admin Users] Auth check:", req.isAuthenticated(), "User:", (req.user as any)?.username, "isAdmin:", (req.user as any)?.isAdmin);
    
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const currentUser = req.user as any;
    if (!currentUser?.isAdmin) {
      console.log("[Admin Users] Access denied for user:", currentUser?.username, "isAdmin:", currentUser?.isAdmin);
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const users = await storage.getAllUsers();
      console.log("[Admin Users] Returning", users.length, "users");
      res.json(users);
    } catch (error: any) {
      console.error("[Admin Users] Error:", error.message);
      res
        .status(500)
        .json({ message: "Error fetching users: " + error.message });
    }
  });

  // Admin: Delete user (authenticated + admin only)
  app.delete("/api/admin/users/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const currentUser = req.user as any;
    if (!currentUser?.isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const { id } = req.params;
      const success = await storage.deleteUser(id);
      if (success) {
        res.json({ message: "User deleted successfully" });
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error deleting user: " + error.message });
    }
  });

  // Admin: Reset user password (authenticated + admin only)
  app.post("/api/admin/users/:id/reset-password", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const currentUser = req.user as any;
    if (!currentUser?.isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const { id } = req.params;
      
      // Generate a random temporary password
      const tempPassword = `Temp${Math.random().toString(36).substring(2, 8)}!${Math.floor(Math.random() * 100)}`;
      
      // Hash the password
      const hashedPassword = await hashPassword(tempPassword);
      
      // Update user password
      const user = await storage.updateUserPassword(id, hashedPassword);
      
      if (user) {
        res.json({ 
          message: "Password reset successfully", 
          tempPassword,
          username: user.username 
        });
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error resetting password: " + error.message });
    }
  });

  // Public analytics endpoint (no auth required - for external monitoring)
  app.get("/api/analytics/users-summary", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      
      const summary = {
        totalUsers: users.length,
        activeSubscribers: users.filter(u => u.subscriptionStatus === 'active').length,
        inactiveUsers: users.filter(u => u.subscriptionStatus === 'inactive').length,
        canceledUsers: users.filter(u => u.subscriptionStatus === 'canceled').length,
        pastDueUsers: users.filter(u => u.subscriptionStatus === 'past_due').length,
        conversionRate: users.length > 0 ? Math.round((users.filter(u => u.subscriptionStatus === 'active').length / users.length) * 100) : 0,
        lastUpdated: new Date().toISOString(),
        recentUsers: users.slice(-5).map(u => ({
          id: u.id,
          username: u.username,
          subscriptionStatus: u.subscriptionStatus,
          hasStripe: !!u.stripeCustomerId
        }))
      };
      
      res.json(summary);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching analytics: " + error.message });
    }
  });

  // Usage limits endpoint for authenticated users
  app.get("/api/usage-limits", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if user is premium or on trial
      const now = new Date();
      const isOnTrial = user.trialEndDate && new Date(user.trialEndDate) > now;
      const isPremium = user.subscriptionStatus === 'active' || isOnTrial;
      
      res.json({
        isPremium,
        isOnTrial,
        trialEndDate: user.trialEndDate,
        usage: {
          transactions: user.transactionCount || 0,
          savingsGoals: user.savingsGoalCount || 0,
          goals: user.goalCount || 0,
          calculator: user.calculatorUsageCount || 0,
        },
        limits: {
          transactions: isPremium ? -1 : 10, // -1 = unlimited
          savingsGoals: isPremium ? -1 : 2,
          goals: isPremium ? -1 : 5,
          calculator: isPremium ? -1 : 3,
        },
        canCreate: {
          transactions: await storage.checkTransactionLimit(req.user.id),
          savingsGoals: await storage.checkSavingsGoalLimit(req.user.id),
          goals: await storage.checkGoalLimit(req.user.id),
          calculator: await storage.checkCalculatorLimit(req.user.id),
        }
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching usage limits: " + error.message });
    }
  });

  // Change password (authenticated users)
  app.post("/api/change-password", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current password and new password are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ message: "New password must be at least 8 characters" });
      }

      // Get user from database
      const user = await storage.getUser(req.user.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Verify current password
      const isValid = await comparePasswords(currentPassword, user.password);
      if (!isValid) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      // Hash new password and update
      const hashedPassword = await hashPassword(newPassword);
      await storage.updateUserPassword(user.id, hashedPassword);

      res.json({ message: "Password changed successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error changing password: " + error.message });
    }
  });

  // Calculator usage tracking
  app.post("/api/calculator/track-usage", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const canUse = await storage.checkCalculatorLimit(req.user.id);
      if (!canUse) {
        return res.status(403).json({ 
          message: "Calculator usage limit reached", 
          code: "LIMIT_REACHED",
          upgrade: true 
        });
      }

      await storage.incrementCalculatorUsage(req.user.id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: "Error tracking calculator usage: " + error.message });
    }
  });

  // Repair user counters (data integrity)
  app.post("/api/admin/repair-counters", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.id) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { userId } = req.body;
      // If userId provided, repair only that user, otherwise repair current user
      await storage.repairUserCounters(userId || req.user.id);
      res.json({ success: true, message: "Counters repaired successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error repairing counters: " + error.message });
    }
  });


  // Update subscription status (webhook simulation for demo)
  app.post("/api/subscription/update-status", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }

    try {
      const { status } = req.body;
      const user = req.user as any;
      
      await storage.updateUserStripeInfo(user.id, {
        stripeCustomerId: user.stripeCustomerId || `cus_demo_${user.id}`,
        stripeSubscriptionId: user.stripeSubscriptionId || `sub_demo_${user.id}`,
        subscriptionStatus: status
      });
      
      res.json({ success: true });
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error updating subscription: " + error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
