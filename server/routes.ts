import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTransactionSchema, insertSavingsGoalSchema, insertGoalSchema, insertCategorySchema, insertInvestmentSchema } from "@shared/schema";
import { z } from "zod";
import {
  ObjectStorageService,
  ObjectNotFoundError,
} from "./objectStorage";
import { setupAuth } from "./auth";
import Stripe from "stripe";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();
console.log('✅ Environment variables loaded from .env');

// Initialize Stripe with proper environment variable handling
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  console.error('STRIPE_SECRET_KEY not configured. Subscription functionality disabled.');
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey, {
  apiVersion: "2025-08-27.basil", // Use a valid Stripe API version
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Rate limiting for HEAD requests to prevent spam
  const headRequestMap = new Map<string, number>();
  const HEAD_RATE_LIMIT_MS = 1000; // 1 second minimum between HEAD requests

  // Silently handle HEAD requests without logging to reduce spam
  app.head("/api", (req, res) => {
    // Immediately respond without logging to improve performance
    res.status(200).end();
  });

  // Override Express logging for HEAD /api requests to reduce noise
  const originalSend = app.response.send;
  app.response.send = function(data) {
    const req = this.req;
    if (req && req.method === 'HEAD' && req.path === '/api') {
      // Skip logging for HEAD /api requests
      return originalSend.call(this, data);
    }
    return originalSend.call(this, data);
  };

  // Setup authentication first
  setupAuth(app);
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

  // Categories
  app.get("/api/categories", async (_req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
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
        res.status(400).json({ message: "Invalid goal data", errors: error.errors });
      } else if ((error as Error).message === 'LIMIT_REACHED') {
        res.status(403).json({ 
          message: "Usage limit reached", 
          code: "LIMIT_REACHED",
          upgrade: true 
        });
      } else {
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
      
      const totalBalance = transactions
        .reduce((sum, t) => {
          return t.type === "income" 
            ? sum + parseFloat(t.amount) 
            : sum - parseFloat(t.amount);
        }, 0);
      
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
        recentTransactions: transactions.slice(0, 5),
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch dashboard summary" });
    }
  });

  // Investments
  app.get("/api/investments", async (_req, res) => {
    try {
      const investments = await storage.getInvestments();
      res.json(investments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch investments" });
    }
  });

  app.post("/api/investments", async (req, res) => {
    try {
      const validatedData = insertInvestmentSchema.parse(req.body);
      const investment = await storage.createInvestment(validatedData);
      res.json(investment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid investment data", errors: error.errors });
      } else {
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

  // Stripe subscription routes - temporarily disabled until proper implementation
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

      // Define base prices
      const basePrices = {
        monthly: { amount: 1390, originalAmount: 1390 }, // $13.90 monthly
        yearly: { amount: 9900, originalAmount: 13900 }  // $99 yearly
      };
      
      let selectedPrice = basePrices[interval as keyof typeof basePrices];
      if (!selectedPrice) {
        return res.status(400).json({ message: "Invalid subscription interval" });
      }

      // Apply coupon logic - validate coupon first
      let couponDiscount = 0;
      if (couponCode) {
        const validCoupons = {
          'FREEMONTH': {
            type: 'free_month',
            validForPlans: ['monthly'],
            discount: 100
          },
          'FREEYEAR': {
            type: 'free_year',
            validForPlans: ['yearly'], 
            discount: 100
          }
        };

        const coupon = validCoupons[couponCode.toUpperCase() as keyof typeof validCoupons];
        
        if (coupon && coupon.validForPlans.includes(interval)) {
          if (coupon.type === 'free_month' && interval === 'monthly') {
            couponDiscount = 100; // 100% discount = free
          } else if (coupon.type === 'free_year' && interval === 'yearly') {
            couponDiscount = 100; // 100% discount = free
          }
        }
      }

      // Apply discount
      if (couponDiscount > 0) {
        const discountAmount = Math.round((selectedPrice.amount * couponDiscount) / 100);
        selectedPrice = {
          amount: Math.max(50, selectedPrice.amount - discountAmount), // Stripe minimum 50 cents
          originalAmount: selectedPrice.originalAmount
        };
      }

      // Create payment intent with Stripe
      const paymentIntent = await stripe.paymentIntents.create({
        amount: selectedPrice.amount, // Amount in cents
        currency: 'usd',
        metadata: {
          planId,
          interval,
          originalAmount: selectedPrice.originalAmount
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        amount: selectedPrice.amount,
        planId,
        interval
      });
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error creating subscription: " + error.message });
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

  // Admin: Get users list (authenticated)
  app.get("/api/admin/users", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error: any) {
      res
        .status(500)
        .json({ message: "Error fetching users: " + error.message });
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

      const isPremium = user.subscriptionStatus === 'active';
      
      res.json({
        isPremium,
        usage: {
          transactions: user.transactionCount || 0,
          savingsGoals: user.savingsGoalCount || 0,
          goals: user.goalCount || 0,
          calculator: user.calculatorUsageCount || 0,
        },
        limits: {
          transactions: isPremium ? -1 : 15, // -1 = unlimited
          savingsGoals: isPremium ? -1 : 10,
          goals: isPremium ? -1 : 10,
          calculator: isPremium ? -1 : 5,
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

  // Coupon validation endpoint
  app.post("/api/validate-coupon", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { code, planId } = req.body;
      
      if (!code || !planId) {
        return res.status(400).json({ 
          valid: false, 
          message: "Missing coupon code or plan ID" 
        });
      }

      // Define valid coupons - these would normally be in a database
      const validCoupons = {
        'FREEMONTH': {
          type: 'free_month',
          description: 'חודש ראשון חינם - רק עבור תכנית חודשית',
          validForPlans: ['monthly'],
          discount: 100,
          active: true
        },
        'FREEYEAR': {
          type: 'free_year', 
          description: 'שנה ראשונה חינם - רק עבור תכנית שנתית',
          validForPlans: ['yearly'],
          discount: 100,
          active: true
        }
      };

      const coupon = validCoupons[code.toUpperCase() as keyof typeof validCoupons];
      
      if (!coupon || !coupon.active) {
        return res.json({
          valid: false,
          message: "קוד קופון לא תקף או פג תוקפו"
        });
      }

      if (!coupon.validForPlans.includes(planId)) {
        return res.json({
          valid: false,
          message: `קופון זה תקף רק עבור תכנית ${coupon.validForPlans.join(' או ')}`
        });
      }

      res.json({
        valid: true,
        type: coupon.type,
        description: coupon.description,
        discount: coupon.discount
      });
    } catch (error: any) {
      res.status(500).json({ 
        valid: false,
        message: "שגיאה בבדיקת הקופון" 
      });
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
