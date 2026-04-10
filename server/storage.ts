import {
  type User,
  type InsertUser,
  type Transaction,
  type InsertTransaction,
  type SavingsGoal,
  type InsertSavingsGoal,
  type Goal,
  type InsertGoal,
  type Category,
  type InsertCategory,
  type Investment,
  type InsertInvestment,
  type WishListItem,
  type InsertWishListItem,
  type PasswordResetToken,
  type InsertPasswordResetToken,
  type RecurringTransaction,
  type InsertRecurringTransaction,
  type SavedCalculation,
  type InsertSavedCalculation,
  type Client,
  type InsertClient,
  type Invoice,
  type InsertInvoice,
  users,
  transactions,
  savingsGoals,
  goals,
  categories,
  investments,
  wishList,
  passwordResetTokens,
  recurringTransactions,
  savedCalculations,
  clients,
  invoices,
} from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import createMemoryStore from "memorystore";
import { db } from "./db";
import { eq, desc, sql, and, or } from "drizzle-orm";

export interface IStorage {
  sessionStore: session.Store;
  
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  deleteUser(userId: string): Promise<boolean>;
  updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User | undefined>;
  updateUserStripeInfo(userId: string, stripeInfo: { stripeCustomerId: string; stripeSubscriptionId: string; subscriptionStatus?: string }): Promise<User | undefined>;
  
  // Usage limits
  checkTransactionLimit(userId: string): Promise<boolean>;
  checkSavingsGoalLimit(userId: string): Promise<boolean>;
  checkGoalLimit(userId: string): Promise<boolean>;
  checkCalculatorLimit(userId: string): Promise<boolean>;
  incrementCalculatorUsage(userId: string): Promise<void>;

  // Transactions
  getTransactions(userId: string): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction & { userId: string }): Promise<Transaction>;
  updateTransaction(id: string, transaction: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;

  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Savings Goals
  getSavingsGoals(userId: string): Promise<SavingsGoal[]>;
  getSavingsGoal(id: string): Promise<SavingsGoal | undefined>;
  createSavingsGoal(goal: InsertSavingsGoal & { userId: string }): Promise<SavingsGoal>;
  updateSavingsGoal(id: string, goal: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined>;
  deleteSavingsGoal(id: string): Promise<boolean>;

  // Goals
  getGoals(userId: string): Promise<Goal[]>;
  getGoal(id: string): Promise<Goal | undefined>;
  createGoal(goal: InsertGoal & { userId: string }): Promise<Goal>;
  updateGoal(id: string, goal: Partial<InsertGoal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;

  // Investments
  getInvestments(userId: string): Promise<Investment[]>;
  getInvestment(id: string): Promise<Investment | undefined>;
  createInvestment(investment: InsertInvestment & { userId: string }): Promise<Investment>;
  updateInvestment(id: string, investment: Partial<InsertInvestment>): Promise<Investment | undefined>;
  deleteInvestment(id: string): Promise<boolean>;

  // Wish List
  getWishList(userId: string): Promise<WishListItem[]>;
  getWishListItem(id: string): Promise<WishListItem | undefined>;
  createWishListItem(item: InsertWishListItem & { userId: string }): Promise<WishListItem>;
  updateWishListItem(id: string, item: Partial<InsertWishListItem>): Promise<WishListItem | undefined>;
  deleteWishListItem(id: string): Promise<boolean>;

  // Password Reset
  createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  deletePasswordResetToken(token: string): Promise<boolean>;
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<User | undefined>;

  // Recurring Transactions
  getRecurringTransactions(userId: string): Promise<RecurringTransaction[]>;
  getRecurringTransaction(id: string): Promise<RecurringTransaction | undefined>;
  createRecurringTransaction(transaction: InsertRecurringTransaction & { userId: string }): Promise<RecurringTransaction>;
  updateRecurringTransaction(id: string, transaction: Partial<InsertRecurringTransaction>): Promise<RecurringTransaction | undefined>;
  deleteRecurringTransaction(id: string): Promise<boolean>;
  processRecurringTransactions(): Promise<void>;
  createTransactionFromRecurring(recurringId: string): Promise<Transaction>;

  // Saved Calculations
  getSavedCalculations(userId: string): Promise<SavedCalculation[]>;
  getSavedCalculation(id: string, userId?: string): Promise<SavedCalculation | undefined>;
  createSavedCalculation(calculation: InsertSavedCalculation & { userId: string }): Promise<SavedCalculation>;
  deleteSavedCalculation(id: string): Promise<boolean>;

  // Clients
  getClients(userId: string): Promise<Client[]>;
  getClient(id: number, userId: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: number, userId: string, updates: Partial<InsertClient>): Promise<Client>;
  deleteClient(id: number, userId: string): Promise<void>;

  // Invoices
  getInvoices(userId: string): Promise<Invoice[]>;
  getInvoice(id: number, userId: string): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: number, userId: string, updates: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: number, userId: string): Promise<void>;
  getNextInvoiceNumber(userId: string): Promise<string>;
}

const PgSession = connectPgSimple(session);
const MemoryStore = createMemoryStore(session);

// Database storage implementation
export class DatabaseStorage implements IStorage {
  public sessionStore: session.Store;

  constructor() {
    // Use MemoryStore temporarily for development
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const now = new Date();
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 7); // 7 days trial

    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        email: insertUser.email || null,
        stripeCustomerId: null,
        stripeSubscriptionId: null,
        subscriptionStatus: "inactive",
        trialStartDate: now,
        trialEndDate: trialEnd,
      })
      .returning();
    return user;
  }

  async deleteUser(userId: string): Promise<boolean> {
    await db.delete(transactions).where(eq(transactions.userId, userId));
    await db.delete(savingsGoals).where(eq(savingsGoals.userId, userId));
    await db.delete(goals).where(eq(goals.userId, userId));
    await db.delete(investments).where(eq(investments.userId, userId));
    await db.delete(wishList).where(eq(wishList.userId, userId));
    const result = await db.delete(users).where(eq(users.id, userId));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ stripeCustomerId })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  async updateUserStripeInfo(userId: string, stripeInfo: { stripeCustomerId: string; stripeSubscriptionId: string; subscriptionStatus?: string }): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: stripeInfo.stripeCustomerId,
        stripeSubscriptionId: stripeInfo.stripeSubscriptionId,
        subscriptionStatus: stripeInfo.subscriptionStatus as any || undefined
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  // Transactions
  async getTransactions(userId: string): Promise<Transaction[]> {
    return db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.date));
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async createTransaction(insertTransaction: InsertTransaction & { userId: string }): Promise<Transaction> {
    // Check limits for non-premium users
    const canCreate = await this.checkTransactionLimit(insertTransaction.userId);
    if (!canCreate) {
      throw new Error('LIMIT_REACHED');
    }

    const [transaction] = await db
      .insert(transactions)
      .values({
        ...insertTransaction,
        date: insertTransaction.date || new Date(),
        attachments: insertTransaction.attachments || null,
      })
      .returning();
    
    // Increment counter
    await db
      .update(users)
      .set({ 
        transactionCount: sql`${users.transactionCount} + 1`
      })
      .where(eq(users.id, insertTransaction.userId));
    
    return transaction;
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const [transaction] = await db
      .update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();
    return transaction || undefined;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    // Get transaction to find userId before deleting
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    if (!transaction) return false;
    
    // Delete transaction
    const result = await db.delete(transactions).where(eq(transactions.id, id));
    const deleted = (result.rowCount ?? 0) > 0;
    
    // Decrement counter only if deletion was successful
    if (deleted) {
      await db
        .update(users)
        .set({ 
          transactionCount: sql`GREATEST(${users.transactionCount} - 1, 0)`
        })
        .where(eq(users.id, transaction.userId));
    }
    
    return deleted;
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    const existingCategories = await db.select().from(categories);
    
    // If no categories exist, initialize with defaults
    if (existingCategories.length === 0) {
      await this.initializeDefaultCategories();
      return db.select().from(categories);
    }
    
    // Check for missing categories and add them
    await this.ensureMissingCategories(existingCategories);
    
    // Return fresh list after ensuring all categories exist
    return db.select().from(categories);
  }

  // Ensure missing categories are added (for production database updates)
  private async ensureMissingCategories(existingCategories: Category[]) {
    const existingNames = new Set(existingCategories.map(c => c.name));
    const defaultCategories = this.getDefaultCategories();
    
    const missingCategories = defaultCategories.filter(
      cat => !existingNames.has(cat.name)
    );
    
    if (missingCategories.length > 0) {
      console.log(`Adding ${missingCategories.length} missing categories:`, missingCategories.map(c => c.name));
      await db.insert(categories).values(missingCategories);
    }
  }

  // Get default categories list
  private getDefaultCategories() {
    return [
      // הוצאות משפחתיות בסיסיות
      { name: "מזון ומשקאות", type: "expense" as const, color: "#ef4444", categoryGroup: "🍽️ מזון ומסעדות" },
      { name: "תחבורה", type: "expense" as const, color: "#f97316", categoryGroup: "🚗 תחבורה" },
      { name: "בידור ופנאי", type: "expense" as const, color: "#eab308", categoryGroup: "🎉 בילויים ופנאי" },
      { name: "בריאות ותרופות", type: "expense" as const, color: "#22c55e", categoryGroup: "🏥 בריאות" },
      { name: "קניות ביגוד", type: "expense" as const, color: "#8b5cf6", categoryGroup: "👗 קניות והופעה" },
      { name: "חשבונות (חשמל, מים, גז)", type: "expense" as const, color: "#06b6d4", categoryGroup: "🏠 בית ומשק בית" },
      { name: "חינוך וילדים", type: "expense" as const, color: "#f59e0b", categoryGroup: "🏠 בית ומשק בית" },
      { name: "ביטוחים", type: "expense" as const, color: "#6b7280", categoryGroup: "🏠 בית ומשק בית" },
      { name: "משכנתא/שכירות", type: "expense" as const, color: "#dc2626", categoryGroup: "🏠 בית ומשק בית" },
      { name: "תקשורת (טלפון, אינטרנט)", type: "expense" as const, color: "#7c3aed", categoryGroup: "🏠 בית ומשק בית" },
      
      // הוצאות חיים נוספות
      { name: "חיות מחמד", type: "expense" as const, color: "#fb7185", categoryGroup: "🏠 בית ומשק בית" },
      { name: "שיפוצים", type: "expense" as const, color: "#f97316", categoryGroup: "🏠 בית ומשק בית" },
      { name: "ריהוט", type: "expense" as const, color: "#8b5cf6", categoryGroup: "🏠 בית ומשק בית" },
      { name: "בית קפה ומסעדות", type: "expense" as const, color: "#fbbf24", categoryGroup: "🍽️ מזון ומסעדות" },
      { name: "טיפוח ויופי", type: "expense" as const, color: "#a78bfa", categoryGroup: "👗 קניות והופעה" },
      { name: "ספורט וכושר", type: "expense" as const, color: "#34d399", categoryGroup: "🎉 בילויים ופנאי" },
      { name: "תחביבים", type: "expense" as const, color: "#60a5fa", categoryGroup: "🎉 בילויים ופנאי" },
      { name: "מתנות לאחרים", type: "expense" as const, color: "#f472b6", categoryGroup: "🎉 בילויים ופנאי" },
      { name: "ימי הולדת ואירועים משפחתיים", type: "expense" as const, color: "#ec4899", categoryGroup: "🎉 בילויים ופנאי" },
      { name: "טיולים ונופש", type: "expense" as const, color: "#38bdf8", categoryGroup: "🎉 בילויים ופנאי" },
      { name: "דלק וחניה", type: "expense" as const, color: "#fb923c", categoryGroup: "🚗 תחבורה" },
      { name: "תחזוקת רכב", type: "expense" as const, color: "#94a3b8", categoryGroup: "🚗 תחבורה" },
      { name: "הלוואות והחזרים", type: "expense" as const, color: "#ef4444", categoryGroup: "💰 פיננסים" },
      { name: "תרומות וצדקה", type: "expense" as const, color: "#10b981", categoryGroup: "💰 פיננסים" },
      { name: "ויטמינים ותוספי תזונה", type: "expense" as const, color: "#22c55e", categoryGroup: "🏥 בריאות" },
      
      // הוצאות סחירה ועסק
      { name: "רכישת סחורה", type: "expense" as const, color: "#be185d", categoryGroup: "💼 עסק ומקצוע" },
      { name: "הוצאות שיווק ופרסום", type: "expense" as const, color: "#0369a1", categoryGroup: "💼 עסק ומקצוע" },
      { name: "הוצאות משרד", type: "expense" as const, color: "#059669", categoryGroup: "💼 עסק ומקצוע" },
      { name: "הוצאות תחבורה עסקית", type: "expense" as const, color: "#b45309", categoryGroup: "💼 עסק ומקצוע" },
      { name: "עמלות ועלויות", type: "expense" as const, color: "#7e22ce", categoryGroup: "💼 עסק ומקצוע" },

      // הכנסות בסיסיות
      { name: "משכורת", type: "income" as const, color: "#22c55e", categoryGroup: "💼 עבודה ועסק" },
      { name: "פרילנס/עבודה עצמאית", type: "income" as const, color: "#3b82f6", categoryGroup: "💼 עבודה ועסק" },
      { name: "השקעות ודיבידנדים", type: "income" as const, color: "#8b5cf6", categoryGroup: "💰 השקעות" },
      { name: "קצבאות וביטוח לאומי", type: "income" as const, color: "#f59e0b", categoryGroup: "🎁 אחר" },
      { name: "מתנות ומענקים", type: "income" as const, color: "#ec4899", categoryGroup: "🎁 אחר" },
      { name: "הכנסות משכירות", type: "income" as const, color: "#06b6d4", categoryGroup: "💰 השקעות" },
      { name: "מכירת חפצים", type: "income" as const, color: "#84cc16", categoryGroup: "🎁 אחר" },
      { name: "מענק ממשלתי", type: "income" as const, color: "#eab308", categoryGroup: "🎁 אחר" },
      { name: "פיצויים ביטוח", type: "income" as const, color: "#f97316", categoryGroup: "🎁 אחר" },
      { name: "החזרי מס", type: "income" as const, color: "#10b981", categoryGroup: "🎁 אחר" },
      { name: "הכנסות פסיביות", type: "income" as const, color: "#6366f1", categoryGroup: "💰 השקעות" },
      { name: "שכר הרצאות/הדרכות", type: "income" as const, color: "#a855f7", categoryGroup: "💼 עבודה ועסק" },
      { name: "מכירות באינטרנט", type: "income" as const, color: "#14b8a6", categoryGroup: "💼 עבודה ועסק" },
      { name: "הכנסות קריפטו", type: "income" as const, color: "#f59e0b", categoryGroup: "💰 השקעות" },
      { name: "הכנסות מהימורים/לוטו", type: "income" as const, color: "#ef4444", categoryGroup: "🎁 אחר" },
      { name: "מכירות מוצרים", type: "income" as const, color: "#06b6d4", categoryGroup: "💼 עבודה ועסק" },
      { name: "שירותי ליווי מקצועי", type: "income" as const, color: "#8b5cf6", categoryGroup: "💼 עבודה ועסק" },
      { name: "רווחי מסחר", type: "income" as const, color: "#10b981", categoryGroup: "💰 השקעות" },
      { name: "עמלות ומתווכות", type: "income" as const, color: "#f97316", categoryGroup: "💼 עבודה ועסק" },
      { name: "הכנסות אחרות", type: "income" as const, color: "#6b7280", categoryGroup: "🎁 אחר" }
    ];
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values({
        ...insertCategory,
        color: insertCategory.color || "#3b82f6"
      })
      .returning();
    return category;
  }

  // Savings Goals
  async getSavingsGoals(userId: string): Promise<SavingsGoal[]> {
    return db.select().from(savingsGoals).where(eq(savingsGoals.userId, userId)).orderBy(desc(savingsGoals.createdAt));
  }

  async getSavingsGoal(id: string): Promise<SavingsGoal | undefined> {
    const [goal] = await db.select().from(savingsGoals).where(eq(savingsGoals.id, id));
    return goal || undefined;
  }

  async createSavingsGoal(insertGoal: InsertSavingsGoal & { userId: string }): Promise<SavingsGoal> {
    // Check limits for non-premium users
    const canCreate = await this.checkSavingsGoalLimit(insertGoal.userId);
    if (!canCreate) {
      throw new Error('LIMIT_REACHED');
    }

    const [goal] = await db
      .insert(savingsGoals)
      .values({
        ...insertGoal,
        description: insertGoal.description || null,
        currentAmount: insertGoal.currentAmount || "0",
        targetDate: insertGoal.targetDate || null,
      })
      .returning();
    
    // Increment counter
    await db
      .update(users)
      .set({ 
        savingsGoalCount: sql`${users.savingsGoalCount} + 1`
      })
      .where(eq(users.id, insertGoal.userId));
    
    return goal;
  }

  async updateSavingsGoal(id: string, updates: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined> {
    const [goal] = await db
      .update(savingsGoals)
      .set(updates)
      .where(eq(savingsGoals.id, id))
      .returning();
    return goal || undefined;
  }

  async deleteSavingsGoal(id: string): Promise<boolean> {
    // Get savings goal to find userId before deleting
    const [goal] = await db.select().from(savingsGoals).where(eq(savingsGoals.id, id));
    if (!goal) return false;
    
    // Delete savings goal
    const result = await db.delete(savingsGoals).where(eq(savingsGoals.id, id));
    const deleted = (result.rowCount ?? 0) > 0;
    
    // Decrement counter only if deletion was successful
    if (deleted) {
      await db
        .update(users)
        .set({ 
          savingsGoalCount: sql`GREATEST(${users.savingsGoalCount} - 1, 0)`
        })
        .where(eq(users.id, goal.userId));
    }
    
    return deleted;
  }

  // Goals
  async getGoals(userId: string): Promise<Goal[]> {
    return db.select().from(goals).where(eq(goals.userId, userId)).orderBy(desc(goals.createdAt));
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    return goal || undefined;
  }

  async createGoal(insertGoal: InsertGoal & { userId: string }): Promise<Goal> {
    // Check limits for non-premium users
    const canCreate = await this.checkGoalLimit(insertGoal.userId);
    if (!canCreate) {
      throw new Error('LIMIT_REACHED');
    }

    const [goal] = await db
      .insert(goals)
      .values({
        ...insertGoal,
        description: insertGoal.description || null,
        currentAmount: insertGoal.currentAmount || "0",
        priority: insertGoal.priority || "medium",
        targetDate: insertGoal.targetDate || null,
        imageUrl: insertGoal.imageUrl || null,
        linkUrl: insertGoal.linkUrl || null,
        linkTitle: insertGoal.linkTitle || null,
      })
      .returning();
    
    // Increment counter
    await db
      .update(users)
      .set({ 
        goalCount: sql`${users.goalCount} + 1`
      })
      .where(eq(users.id, insertGoal.userId));
    
    return goal;
  }

  async updateGoal(id: string, updates: Partial<InsertGoal>): Promise<Goal | undefined> {
    const [goal] = await db
      .update(goals)
      .set(updates)
      .where(eq(goals.id, id))
      .returning();
    return goal || undefined;
  }

  async deleteGoal(id: string): Promise<boolean> {
    // Get goal to find userId before deleting
    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    if (!goal) return false;
    
    // Delete goal
    const result = await db.delete(goals).where(eq(goals.id, id));
    const deleted = (result.rowCount ?? 0) > 0;
    
    // Decrement counter only if deletion was successful
    if (deleted) {
      await db
        .update(users)
        .set({ 
          goalCount: sql`GREATEST(${users.goalCount} - 1, 0)`
        })
        .where(eq(users.id, goal.userId));
    }
    
    return deleted;
  }

  // Investments
  async getInvestments(userId: string): Promise<Investment[]> {
    return db.select().from(investments).where(eq(investments.userId, userId)).orderBy(desc(investments.createdAt));
  }

  async getInvestment(id: string): Promise<Investment | undefined> {
    const [investment] = await db.select().from(investments).where(eq(investments.id, id));
    return investment || undefined;
  }

  async createInvestment(insertInvestment: InsertInvestment & { userId: string }): Promise<Investment> {
    const [investment] = await db
      .insert(investments)
      .values({
        ...insertInvestment,
        description: insertInvestment.description || null,
        targetAmount: insertInvestment.targetAmount || null,
      })
      .returning();
    return investment;
  }

  async updateInvestment(id: string, updates: Partial<InsertInvestment>): Promise<Investment | undefined> {
    const [investment] = await db
      .update(investments)
      .set(updates)
      .where(eq(investments.id, id))
      .returning();
    return investment || undefined;
  }

  async deleteInvestment(id: string): Promise<boolean> {
    const result = await db.delete(investments).where(eq(investments.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Wish List
  async getWishList(userId: string): Promise<WishListItem[]> {
    return db.select().from(wishList).where(eq(wishList.userId, userId)).orderBy(desc(wishList.createdAt));
  }

  async getWishListItem(id: string): Promise<WishListItem | undefined> {
    const [item] = await db.select().from(wishList).where(eq(wishList.id, id));
    return item || undefined;
  }

  async createWishListItem(insertItem: InsertWishListItem & { userId: string }): Promise<WishListItem> {
    const [item] = await db
      .insert(wishList)
      .values({
        ...insertItem,
        description: insertItem.description || null,
      })
      .returning();
    
    return item;
  }

  async updateWishListItem(id: string, updates: Partial<InsertWishListItem>): Promise<WishListItem | undefined> {
    const [item] = await db
      .update(wishList)
      .set(updates)
      .where(eq(wishList.id, id))
      .returning();
    return item || undefined;
  }

  async deleteWishListItem(id: string): Promise<boolean> {
    const result = await db.delete(wishList).where(eq(wishList.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Initialize default categories for new database
  private async initializeDefaultCategories() {
    const defaultCategories = this.getDefaultCategories();
    await db.insert(categories).values(defaultCategories);
  }


  // Usage limit checks
  async checkTransactionLimit(userId: string): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) return false;
    
    // Check if user is premium or on trial
    const now = new Date();
    const isOnTrial = user.trialEndDate && new Date(user.trialEndDate) > now;
    const isPremium = user.subscriptionStatus === 'active' || isOnTrial;
    
    // Premium users and trial users have no limits
    if (isPremium) return true;
    
    // Free users limited to 10 transactions
    return (user.transactionCount || 0) < 10;
  }

  async checkSavingsGoalLimit(userId: string): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) return false;
    
    // Check if user is premium or on trial
    const now = new Date();
    const isOnTrial = user.trialEndDate && new Date(user.trialEndDate) > now;
    const isPremium = user.subscriptionStatus === 'active' || isOnTrial;
    
    // Premium users and trial users have no limits
    if (isPremium) return true;
    
    // Free users limited to 2 savings goals
    return (user.savingsGoalCount || 0) < 2;
  }

  async checkGoalLimit(userId: string): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) return false;
    
    // Check if user is premium or on trial
    const now = new Date();
    const isOnTrial = user.trialEndDate && new Date(user.trialEndDate) > now;
    const isPremium = user.subscriptionStatus === 'active' || isOnTrial;
    
    // Premium users and trial users have no limits
    if (isPremium) return true;
    
    // Free users limited to 5 goals
    return (user.goalCount || 0) < 5;
  }

  async checkCalculatorLimit(userId: string): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) return false;
    
    // Check if user is premium or on trial
    const now = new Date();
    const isOnTrial = user.trialEndDate && new Date(user.trialEndDate) > now;
    const isPremium = user.subscriptionStatus === 'active' || isOnTrial;
    
    // Premium users and trial users have no limits
    if (isPremium) return true;
    
    // Free users limited to 3 calculator uses
    return (user.calculatorUsageCount || 0) < 3;
  }

  // Data integrity repair function
  async repairUserCounters(userId?: string): Promise<void> {
    const userList = userId 
      ? [await db.select().from(users).where(eq(users.id, userId)).then(r => r[0])]
      : await db.select().from(users);
    
    for (const user of userList) {
      if (!user) continue;
      
      // Count actual records for this user
      const transactionCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(transactions)
        .where(eq(transactions.userId, user.id))
        .then(r => Number(r[0]?.count || 0));
      
      const savingsGoalCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(savingsGoals)
        .where(eq(savingsGoals.userId, user.id))
        .then(r => Number(r[0]?.count || 0));
      
      const goalCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(goals)
        .where(eq(goals.userId, user.id))
        .then(r => Number(r[0]?.count || 0));
      
      // Update user with actual counts
      await db
        .update(users)
        .set({
          transactionCount,
          savingsGoalCount,
          goalCount,
        })
        .where(eq(users.id, user.id));
    }
  }

  async incrementCalculatorUsage(userId: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        calculatorUsageCount: sql`${users.calculatorUsageCount} + 1`
      })
      .where(eq(users.id, userId));
  }

  // Password Reset
  async createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const [resetToken] = await db
      .insert(passwordResetTokens)
      .values(token)
      .returning();
    return resetToken;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const [resetToken] = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token));
    return resetToken || undefined;
  }

  async deletePasswordResetToken(token: string): Promise<boolean> {
    const result = await db
      .delete(passwordResetTokens)
      .where(eq(passwordResetTokens.token, token))
      .returning();
    return result.length > 0;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    // Search in both email and username fields since username now stores email
    const [user] = await db
      .select()
      .from(users)
      .where(or(eq(users.email, email), eq(users.username, email)));
    return user || undefined;
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  // Recurring Transactions
  async getRecurringTransactions(userId: string): Promise<RecurringTransaction[]> {
    return db
      .select()
      .from(recurringTransactions)
      .where(eq(recurringTransactions.userId, userId))
      .orderBy(desc(recurringTransactions.createdAt));
  }

  async getRecurringTransaction(id: string): Promise<RecurringTransaction | undefined> {
    const [transaction] = await db
      .select()
      .from(recurringTransactions)
      .where(eq(recurringTransactions.id, id));
    return transaction || undefined;
  }

  async createRecurringTransaction(transaction: InsertRecurringTransaction & { userId: string }): Promise<RecurringTransaction> {
    const [newTransaction] = await db
      .insert(recurringTransactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async updateRecurringTransaction(id: string, updates: Partial<InsertRecurringTransaction>): Promise<RecurringTransaction | undefined> {
    const [transaction] = await db
      .update(recurringTransactions)
      .set(updates)
      .where(eq(recurringTransactions.id, id))
      .returning();
    return transaction || undefined;
  }

  async deleteRecurringTransaction(id: string): Promise<boolean> {
    const result = await db
      .delete(recurringTransactions)
      .where(eq(recurringTransactions.id, id))
      .returning();
    return result.length > 0;
  }

  async processRecurringTransactions(): Promise<void> {
    const now = new Date();
    
    // Get all active recurring transactions that are due
    const allRecurringTransactions = await db
      .select()
      .from(recurringTransactions)
      .where(eq(recurringTransactions.isActive, 1));

    for (const recurring of allRecurringTransactions) {
      // Check if this recurring transaction is due
      if (recurring.nextDue && new Date(recurring.nextDue) <= now) {
        // For fixed amounts, create the transaction automatically
        if (recurring.isFixed === 1) {
          await db.insert(transactions).values({
            userId: recurring.userId,
            description: recurring.description,
            amount: recurring.amount,
            category: recurring.category,
            type: recurring.type,
            date: now,
          });
        }
        
        // Calculate next due date based on frequency
        let nextDue = new Date(recurring.nextDue);
        switch (recurring.frequency) {
          case 'weekly':
            nextDue.setDate(nextDue.getDate() + 7);
            break;
          case 'monthly':
            nextDue.setMonth(nextDue.getMonth() + 1);
            break;
          case 'yearly':
            nextDue.setFullYear(nextDue.getFullYear() + 1);
            break;
        }
        
        // Update the recurring transaction
        await db
          .update(recurringTransactions)
          .set({ 
            lastCreated: now,
            nextDue: nextDue
          })
          .where(eq(recurringTransactions.id, recurring.id));
      }
    }
  }

  async createTransactionFromRecurring(recurringId: string): Promise<Transaction> {
    const now = new Date();
    
    // Get the recurring transaction
    const [recurring] = await db
      .select()
      .from(recurringTransactions)
      .where(eq(recurringTransactions.id, recurringId));
    
    if (!recurring) {
      throw new Error("Recurring transaction not found");
    }
    
    // Use the nextDue date (beginning of month) for the transaction
    // This ensures recurring transactions are recorded in the correct month
    const transactionDate = recurring.nextDue ? new Date(recurring.nextDue) : new Date();
    // Set to first day of the month to ensure consistency
    transactionDate.setDate(1);
    transactionDate.setHours(0, 0, 0, 0);
    
    // Create the transaction (use actual amount for fixed, 0 for variable)
    const [newTransaction] = await db
      .insert(transactions)
      .values({
        userId: recurring.userId,
        description: recurring.description,
        amount: recurring.isFixed === 1 ? recurring.amount : 0,
        category: recurring.category,
        type: recurring.type,
        date: transactionDate,
      })
      .returning();
    
    // Calculate next due date based on frequency
    let nextDue = recurring.nextDue ? new Date(recurring.nextDue) : new Date();
    switch (recurring.frequency) {
      case 'weekly':
        nextDue.setDate(nextDue.getDate() + 7);
        break;
      case 'monthly':
        nextDue.setMonth(nextDue.getMonth() + 1);
        break;
      case 'yearly':
        nextDue.setFullYear(nextDue.getFullYear() + 1);
        break;
    }
    
    // Update the recurring transaction
    await db
      .update(recurringTransactions)
      .set({ 
        lastCreated: now,
        nextDue: nextDue
      })
      .where(eq(recurringTransactions.id, recurring.id));
    
    return newTransaction;
  }

  async getSavedCalculations(userId: string): Promise<SavedCalculation[]> {
    return db
      .select()
      .from(savedCalculations)
      .where(eq(savedCalculations.userId, userId))
      .orderBy(desc(savedCalculations.createdAt));
  }

  async getSavedCalculation(id: string, userId?: string): Promise<SavedCalculation | undefined> {
    const whereClause = userId 
      ? and(eq(savedCalculations.id, id), eq(savedCalculations.userId, userId))
      : eq(savedCalculations.id, id);
    
    const [calculation] = await db
      .select()
      .from(savedCalculations)
      .where(whereClause);
    
    return calculation;
  }

  async createSavedCalculation(calculation: InsertSavedCalculation & { userId: string }): Promise<SavedCalculation> {
    const [newCalculation] = await db
      .insert(savedCalculations)
      .values(calculation)
      .returning();
    return newCalculation;
  }

  async deleteSavedCalculation(id: string): Promise<boolean> {
    const result = await db
      .delete(savedCalculations)
      .where(eq(savedCalculations.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // --- CLIENTS ---
  async getClients(userId: string): Promise<Client[]> {
    return db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt));
  }

  async getClient(id: number, userId: string): Promise<Client | undefined> {
    const [c] = await db.select().from(clients).where(and(eq(clients.id, id), eq(clients.userId, userId)));
    return c;
  }

  async createClient(client: InsertClient): Promise<Client> {
    const [c] = await db.insert(clients).values(client).returning();
    return c;
  }

  async updateClient(id: number, userId: string, updates: Partial<InsertClient>): Promise<Client> {
    const [c] = await db.update(clients).set(updates).where(and(eq(clients.id, id), eq(clients.userId, userId))).returning();
    return c;
  }

  async deleteClient(id: number, userId: string): Promise<void> {
    await db.delete(clients).where(and(eq(clients.id, id), eq(clients.userId, userId)));
  }

  // --- INVOICES ---
  async getInvoices(userId: string): Promise<Invoice[]> {
    return db.select().from(invoices).where(eq(invoices.userId, userId)).orderBy(desc(invoices.createdAt));
  }

  async getInvoice(id: number, userId: string): Promise<Invoice | undefined> {
    const [inv] = await db.select().from(invoices).where(and(eq(invoices.id, id), eq(invoices.userId, userId)));
    return inv;
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const [inv] = await db.insert(invoices).values({ ...invoice, updatedAt: new Date() }).returning();
    return inv;
  }

  async updateInvoice(id: number, userId: string, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const [inv] = await db.update(invoices).set({ ...updates, updatedAt: new Date() }).where(and(eq(invoices.id, id), eq(invoices.userId, userId))).returning();
    return inv;
  }

  async deleteInvoice(id: number, userId: string): Promise<void> {
    await db.delete(invoices).where(and(eq(invoices.id, id), eq(invoices.userId, userId)));
  }

  async getNextInvoiceNumber(userId: string): Promise<string> {
    const userInvoices = await db.select().from(invoices).where(eq(invoices.userId, userId));
    const count = userInvoices.length + 1;
    return `INV-${String(count).padStart(4, "0")}`;
  }
}

export class MemStorage implements IStorage {
  public sessionStore: session.Store;
  private users: Map<string, User>;
  private transactions: Map<string, Transaction>;
  private savingsGoals: Map<string, SavingsGoal>;
  private goals: Map<string, Goal>;
  private categories: Map<string, Category>;
  private investments: Map<string, Investment>;
  private wishListItems: Map<string, WishListItem>;
  private recurringTransactionsMap: Map<string, RecurringTransaction>;
  private savedCalculationsMap: Map<string, SavedCalculation>;

  constructor() {
    // Use MemoryStore temporarily for development
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    });
    this.users = new Map();
    this.transactions = new Map();
    this.savingsGoals = new Map();
    this.goals = new Map();
    this.categories = new Map();
    this.investments = new Map();
    this.wishListItems = new Map();
    this.recurringTransactionsMap = new Map();
    this.savedCalculationsMap = new Map();

    // Initialize with default categories
    this.initializeDefaultCategories();
  }

  private initializeDefaultCategories() {
    const defaultCategories: InsertCategory[] = [
      // הוצאות משפחתיות בסיסיות
      { name: "מזון ומשקאות", type: "expense", color: "#ef4444" },
      { name: "תחבורה", type: "expense", color: "#f97316" },
      { name: "בידור ופנאי", type: "expense", color: "#eab308" },
      { name: "בריאות ותרופות", type: "expense", color: "#22c55e" },
      { name: "קניות ביגוד", type: "expense", color: "#8b5cf6" },
      { name: "חשבונות (חשמל, מים, גז)", type: "expense", color: "#06b6d4" },
      { name: "חינוך וילדים", type: "expense", color: "#f59e0b" },
      { name: "ביטוחים", type: "expense", color: "#6b7280" },
      { name: "משכנתא/שכירות", type: "expense", color: "#dc2626" },
      { name: "תקשורת (טלפון, אינטרנט)", type: "expense", color: "#7c3aed" },
      
      // הוצאות חיים נוספות
      { name: "חיות מחמד", type: "expense", color: "#fb7185" },
      { name: "בית קפה ומסעדות", type: "expense", color: "#fbbf24" },
      { name: "טיפוח ויופי", type: "expense", color: "#a78bfa" },
      { name: "ספורט וכושר", type: "expense", color: "#34d399" },
      { name: "תחביבים", type: "expense", color: "#60a5fa" },
      { name: "מתנות לאחרים", type: "expense", color: "#f472b6" },
      { name: "טיולים ונופש", type: "expense", color: "#38bdf8" },
      { name: "דלק וחניה", type: "expense", color: "#fb923c" },
      { name: "תחזוקת רכב", type: "expense", color: "#94a3b8" },
      { name: "הלוואות והחזרים", type: "expense", color: "#ef4444" },
      { name: "תרומות וצדקה", type: "expense", color: "#10b981" },
      { name: "ויטמינים ותוספי תזונה", type: "expense", color: "#22c55e" },
      
      // הוצאות סחירה ועסק
      { name: "רכישת סחורה", type: "expense", color: "#be185d" },
      { name: "הוצאות שיווק ופרסום", type: "expense", color: "#0369a1" },
      { name: "הוצאות משרד", type: "expense", color: "#059669" },
      { name: "הוצאות תחבורה עסקית", type: "expense", color: "#b45309" },
      { name: "עמלות ועלויות", type: "expense", color: "#7e22ce" },
      
      // הכנסות משפחתיות בסיסיות
      { name: "משכורת", type: "income", color: "#10b981" },
      { name: "פרילנס/עבודה עצמאית", type: "income", color: "#3b82f6" },
      { name: "השקעות ודיבידנדים", type: "income", color: "#6366f1" },
      { name: "קצבאות וביטוח לאומי", type: "income", color: "#84cc16" },
      { name: "מתנות ומענקים", type: "income", color: "#f59e0b" },
      
      // הכנסות נוספות
      { name: "הכנסות משכירות", type: "income", color: "#059669" },
      { name: "מכירת חפצים", type: "income", color: "#0891b2" },
      { name: "מענק ממשלתי", type: "income", color: "#84cc16" },
      { name: "פיצויים ביטוח", type: "income", color: "#22c55e" },
      { name: "החזרי מס", type: "income", color: "#10b981" },
      { name: "הכנסות פסיביות", type: "income", color: "#6366f1" },
      { name: "שכר הרצאות/הדרכות", type: "income", color: "#8b5cf6" },
      { name: "מכירות באינטרנט", type: "income", color: "#0ea5e9" },
      { name: "הכנסות קריפטו", type: "income", color: "#f59e0b" },
      { name: "הכנסות מהימורים/לוטו", type: "income", color: "#ef4444" },
      
      // הכנסות מסחירה ועסק
      { name: "מכירות מוצרים", type: "income", color: "#059669" },
      { name: "שירותי ליווי מקצועי", type: "income", color: "#0891b2" },
      { name: "רווחי מסחר", type: "income", color: "#7c2d12" },
      { name: "עמלות ומתווכות", type: "income", color: "#be123c" },
      { name: "הכנסות אחרות", type: "income", color: "#65a30d" },
    ];

    defaultCategories.forEach(category => {
      const id = randomUUID();
      this.categories.set(id, { 
        ...category, 
        id,
        color: category.color || "#3b82f6",
        categoryGroup: null
      });
    });
  }


  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date();
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 7); // 7 days trial

    const user: User = { 
      ...insertUser, 
      id,
      email: insertUser.email || null,
      isAdmin: 0,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      subscriptionStatus: "inactive",
      trialStartDate: now,
      trialEndDate: trialEnd,
      transactionCount: 0,
      savingsGoalCount: 0,
      goalCount: 0,
      calculatorUsageCount: 0,
      createdAt: now,
    };
    this.users.set(id, user);
    return user;
  }

  async deleteUser(userId: string): Promise<boolean> {
    for (const [id, transaction] of Array.from(this.transactions.entries())) {
      if (transaction.userId === userId) {
        this.transactions.delete(id);
      }
    }
    for (const [id, goal] of Array.from(this.savingsGoals.entries())) {
      if (goal.userId === userId) {
        this.savingsGoals.delete(id);
      }
    }
    for (const [id, goal] of Array.from(this.goals.entries())) {
      if (goal.userId === userId) {
        this.goals.delete(id);
      }
    }
    for (const [id, investment] of Array.from(this.investments.entries())) {
      if (investment.userId === userId) {
        this.investments.delete(id);
      }
    }
    for (const [id, item] of Array.from(this.wishListItems.entries())) {
      if (item.userId === userId) {
        this.wishListItems.delete(id);
      }
    }
    return this.users.delete(userId);
  }

  async updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User | undefined> {
    const existing = this.users.get(userId);
    if (!existing) return undefined;

    const updated = { ...existing, stripeCustomerId };
    this.users.set(userId, updated);
    return updated;
  }

  async updateUserStripeInfo(userId: string, stripeInfo: { stripeCustomerId: string; stripeSubscriptionId: string; subscriptionStatus?: string }): Promise<User | undefined> {
    const existing = this.users.get(userId);
    if (!existing) return undefined;

    const updated = { 
      ...existing, 
      stripeCustomerId: stripeInfo.stripeCustomerId,
      stripeSubscriptionId: stripeInfo.stripeSubscriptionId,
      subscriptionStatus: stripeInfo.subscriptionStatus as any || existing.subscriptionStatus
    };
    this.users.set(userId, updated);
    return updated;
  }

  // Transactions
  async getTransactions(userId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(t => t.userId === userId)
      .sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async createTransaction(insertTransaction: InsertTransaction & { userId: string }): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      date: insertTransaction.date || new Date(),
      attachments: insertTransaction.attachments || null,
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const existing = this.transactions.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates };
    this.transactions.set(id, updated);
    return updated;
  }

  async deleteTransaction(id: string): Promise<boolean> {
    return this.transactions.delete(id);
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { 
      ...insertCategory, 
      id,
      color: insertCategory.color || "#3b82f6",
      categoryGroup: insertCategory.categoryGroup || null
    };
    this.categories.set(id, category);
    return category;
  }

  // Savings Goals
  async getSavingsGoals(): Promise<SavingsGoal[]> {
    return Array.from(this.savingsGoals.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getSavingsGoal(id: string): Promise<SavingsGoal | undefined> {
    return this.savingsGoals.get(id);
  }

  async createSavingsGoal(insertGoal: InsertSavingsGoal): Promise<SavingsGoal> {
    const id = randomUUID();
    const goal: SavingsGoal = {
      ...insertGoal,
      id,
      createdAt: new Date(),
      description: insertGoal.description || null,
      currentAmount: insertGoal.currentAmount || "0",
      targetDate: insertGoal.targetDate || null,
    };
    this.savingsGoals.set(id, goal);
    return goal;
  }

  async updateSavingsGoal(id: string, updates: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined> {
    const existing = this.savingsGoals.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates };
    this.savingsGoals.set(id, updated);
    return updated;
  }

  async deleteSavingsGoal(id: string): Promise<boolean> {
    return this.savingsGoals.delete(id);
  }

  // Goals
  async getGoals(userId: string): Promise<Goal[]> {
    return Array.from(this.goals.values())
      .filter(g => g.userId === userId)
      .sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    return this.goals.get(id);
  }

  async createGoal(insertGoal: InsertGoal & { userId: string }): Promise<Goal> {
    const id = randomUUID();
    const goal: Goal = {
      ...insertGoal,
      id,
      createdAt: new Date(),
      type: insertGoal.type || "financial",
      description: insertGoal.description || null,
      targetAmount: insertGoal.targetAmount || null,
      currentAmount: insertGoal.currentAmount || "0",
      priority: insertGoal.priority || "medium",
      targetDate: insertGoal.targetDate || null,
      imageUrl: insertGoal.imageUrl || null,
      linkUrl: insertGoal.linkUrl || null,
      linkTitle: insertGoal.linkTitle || null,
      completed: insertGoal.completed || "false",
      showInVisionBoard: insertGoal.showInVisionBoard || "true",
    };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, updates: Partial<InsertGoal>): Promise<Goal | undefined> {
    const existing = this.goals.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates };
    this.goals.set(id, updated);
    return updated;
  }

  async deleteGoal(id: string): Promise<boolean> {
    return this.goals.delete(id);
  }

  // Investments
  async getInvestments(userId: string): Promise<Investment[]> {
    return Array.from(this.investments.values())
      .filter(investment => investment.userId === userId)
      .sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }

  async getInvestment(id: string): Promise<Investment | undefined> {
    return this.investments.get(id);
  }

  async createInvestment(insertInvestment: InsertInvestment & { userId: string }): Promise<Investment> {
    const id = randomUUID();
    const investment: Investment = {
      ...insertInvestment,
      id,
      createdAt: new Date(),
      description: insertInvestment.description || null,
      targetAmount: insertInvestment.targetAmount || null,
    };
    this.investments.set(id, investment);
    return investment;
  }

  async updateInvestment(id: string, updates: Partial<InsertInvestment>): Promise<Investment | undefined> {
    const existing = this.investments.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...updates };
    this.investments.set(id, updated);
    return updated;
  }

  async deleteInvestment(id: string): Promise<boolean> {
    return this.investments.delete(id);
  }

  // Wish List
  async getWishList(userId: string): Promise<WishListItem[]> {
    return Array.from(this.wishListItems.values())
      .filter(item => item.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getWishListItem(id: string): Promise<WishListItem | undefined> {
    return this.wishListItems.get(id);
  }

  async createWishListItem(insertItem: InsertWishListItem & { userId: string }): Promise<WishListItem> {
    const id = randomUUID();
    const item: WishListItem = {
      id,
      userId: insertItem.userId,
      title: insertItem.title,
      description: insertItem.description || null,
      completed: insertItem.completed || "false",
      showInVisionBoard: insertItem.showInVisionBoard || "true",
      createdAt: new Date(),
    };
    
    this.wishListItems.set(id, item);
    return item;
  }

  async updateWishListItem(id: string, updates: Partial<InsertWishListItem>): Promise<WishListItem | undefined> {
    const existing = this.wishListItems.get(id);
    if (!existing) return undefined;
    
    const updated: WishListItem = {
      ...existing,
      ...updates,
    };
    
    this.wishListItems.set(id, updated);
    return updated;
  }

  async deleteWishListItem(id: string): Promise<boolean> {
    return this.wishListItems.delete(id);
  }

  // Usage limit checks (Memory storage - always return true for development)
  async checkTransactionLimit(userId: string): Promise<boolean> {
    return true; // No limits in memory storage
  }

  async checkSavingsGoalLimit(userId: string): Promise<boolean> {
    return true; // No limits in memory storage
  }

  async checkGoalLimit(userId: string): Promise<boolean> {
    return true; // No limits in memory storage
  }

  async checkCalculatorLimit(userId: string): Promise<boolean> {
    return true; // No limits in memory storage
  }

  async incrementCalculatorUsage(userId: string): Promise<void> {
    // No-op in memory storage
  }

  // Password Reset (Memory storage - simplified implementation)
  private passwordResetTokens: Map<string, PasswordResetToken> = new Map();

  async createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const id = randomUUID();
    const resetToken: PasswordResetToken = {
      ...token,
      id,
      createdAt: new Date(),
    };
    this.passwordResetTokens.set(token.token, resetToken);
    return resetToken;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    return this.passwordResetTokens.get(token);
  }

  async deletePasswordResetToken(token: string): Promise<boolean> {
    return this.passwordResetTokens.delete(token);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    // Search in both email and username fields since username now stores email
    return Array.from(this.users.values()).find(user => user.email === email || user.username === email);
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    const updated: User = {
      ...user,
      password: hashedPassword,
    };
    this.users.set(userId, updated);
    return updated;
  }

  // Recurring Transactions
  async getRecurringTransactions(userId: string): Promise<RecurringTransaction[]> {
    return Array.from(this.recurringTransactionsMap.values())
      .filter(rt => rt.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getRecurringTransaction(id: string): Promise<RecurringTransaction | undefined> {
    return this.recurringTransactionsMap.get(id);
  }

  async createRecurringTransaction(transaction: InsertRecurringTransaction & { userId: string }): Promise<RecurringTransaction> {
    const id = randomUUID();
    const newTransaction: RecurringTransaction = {
      ...transaction,
      id,
      lastCreated: null,
      createdAt: new Date(),
    };
    this.recurringTransactionsMap.set(id, newTransaction);
    return newTransaction;
  }

  async updateRecurringTransaction(id: string, updates: Partial<InsertRecurringTransaction>): Promise<RecurringTransaction | undefined> {
    const existing = this.recurringTransactionsMap.get(id);
    if (!existing) return undefined;
    
    const updated: RecurringTransaction = {
      ...existing,
      ...updates,
    };
    this.recurringTransactionsMap.set(id, updated);
    return updated;
  }

  async deleteRecurringTransaction(id: string): Promise<boolean> {
    return this.recurringTransactionsMap.delete(id);
  }

  async processRecurringTransactions(): Promise<void> {
    const now = new Date();
    
    for (const [id, recurring] of this.recurringTransactionsMap.entries()) {
      if (recurring.isActive === 1 && recurring.nextDue && new Date(recurring.nextDue) <= now) {
        // For fixed amounts, create the transaction automatically
        if (recurring.isFixed === 1) {
          const transactionId = randomUUID();
          const newTransaction: Transaction = {
            id: transactionId,
            userId: recurring.userId,
            description: recurring.description,
            amount: recurring.amount,
            category: recurring.category,
            type: recurring.type,
            date: now,
            attachments: null,
          };
          this.transactions.set(transactionId, newTransaction);
        }
        
        // Calculate next due date
        let nextDue = new Date(recurring.nextDue);
        switch (recurring.frequency) {
          case 'weekly':
            nextDue.setDate(nextDue.getDate() + 7);
            break;
          case 'monthly':
            nextDue.setMonth(nextDue.getMonth() + 1);
            break;
          case 'yearly':
            nextDue.setFullYear(nextDue.getFullYear() + 1);
            break;
        }
        
        const updated: RecurringTransaction = {
          ...recurring,
          lastCreated: now,
          nextDue: nextDue,
        };
        this.recurringTransactionsMap.set(id, updated);
      }
    }
  }

  async createTransactionFromRecurring(recurringId: string): Promise<Transaction> {
    const now = new Date();
    
    // Get the recurring transaction
    const recurring = this.recurringTransactionsMap.get(recurringId);
    
    if (!recurring) {
      throw new Error("Recurring transaction not found");
    }
    
    // Use the nextDue date (beginning of month) for the transaction
    // This ensures recurring transactions are recorded in the correct month
    const transactionDate = recurring.nextDue ? new Date(recurring.nextDue) : new Date();
    // Set to first day of the month to ensure consistency
    transactionDate.setDate(1);
    transactionDate.setHours(0, 0, 0, 0);
    
    // Create the transaction (use actual amount for fixed, 0 for variable)
    const transactionId = randomUUID();
    const newTransaction: Transaction = {
      id: transactionId,
      userId: recurring.userId,
      description: recurring.description,
      amount: recurring.isFixed === 1 ? recurring.amount : 0,
      category: recurring.category,
      type: recurring.type,
      date: transactionDate,
      attachments: null,
    };
    this.transactions.set(transactionId, newTransaction);
    
    // Calculate next due date based on frequency
    let nextDue = recurring.nextDue ? new Date(recurring.nextDue) : new Date();
    switch (recurring.frequency) {
      case 'weekly':
        nextDue.setDate(nextDue.getDate() + 7);
        break;
      case 'monthly':
        nextDue.setMonth(nextDue.getMonth() + 1);
        break;
      case 'yearly':
        nextDue.setFullYear(nextDue.getFullYear() + 1);
        break;
    }
    
    // Update the recurring transaction
    const updated: RecurringTransaction = {
      ...recurring,
      lastCreated: now,
      nextDue: nextDue,
    };
    this.recurringTransactionsMap.set(recurringId, updated);
    
    return newTransaction;
  }

  async getSavedCalculations(userId: string): Promise<SavedCalculation[]> {
    return Array.from(this.savedCalculationsMap.values())
      .filter(calc => calc.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getSavedCalculation(id: string, userId?: string): Promise<SavedCalculation | undefined> {
    const calculation = this.savedCalculationsMap.get(id);
    if (userId && calculation && calculation.userId !== userId) {
      return undefined;
    }
    return calculation;
  }

  async createSavedCalculation(calculation: InsertSavedCalculation & { userId: string }): Promise<SavedCalculation> {
    const newCalculation: SavedCalculation = {
      id: randomUUID(),
      ...calculation,
      createdAt: new Date(),
    };
    this.savedCalculationsMap.set(newCalculation.id, newCalculation);
    return newCalculation;
  }

  async deleteSavedCalculation(id: string): Promise<boolean> {
    return this.savedCalculationsMap.delete(id);
  }

  // --- CLIENTS (MemStorage stubs — not used in production) ---
  async getClients(_userId: string): Promise<Client[]> { return []; }
  async getClient(_id: number, _userId: string): Promise<Client | undefined> { return undefined; }
  async createClient(_client: InsertClient): Promise<Client> { throw new Error("Not implemented in MemStorage"); }
  async updateClient(_id: number, _userId: string, _updates: Partial<InsertClient>): Promise<Client> { throw new Error("Not implemented in MemStorage"); }
  async deleteClient(_id: number, _userId: string): Promise<void> {}

  // --- INVOICES (MemStorage stubs — not used in production) ---
  async getInvoices(_userId: string): Promise<Invoice[]> { return []; }
  async getInvoice(_id: number, _userId: string): Promise<Invoice | undefined> { return undefined; }
  async createInvoice(_invoice: InsertInvoice): Promise<Invoice> { throw new Error("Not implemented in MemStorage"); }
  async updateInvoice(_id: number, _userId: string, _updates: Partial<InsertInvoice>): Promise<Invoice> { throw new Error("Not implemented in MemStorage"); }
  async deleteInvoice(_id: number, _userId: string): Promise<void> {}
  async getNextInvoiceNumber(_userId: string): Promise<string> { return "INV-0001"; }
}

// Switch to Database storage for persistent data
export const storage = new DatabaseStorage();

// Keep MemStorage for fallback if needed
export const memStorage = new MemStorage();
