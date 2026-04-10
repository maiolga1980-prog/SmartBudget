import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, uuid, boolean, serial, numeric, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(),
  type: text("type", { enum: ["income", "expense"] }).notNull(),
  date: timestamp("date").notNull().defaultNow(),
  attachments: text("attachments").array(),
  recurringTransactionId: varchar("recurring_transaction_id"),
});

export const savingsGoals = pgTable("savings_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  targetAmount: decimal("target_amount", { precision: 10, scale: 2 }).notNull(),
  currentAmount: decimal("current_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  targetDate: timestamp("target_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const goals = pgTable("goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type", { enum: ["financial", "wish"] }).notNull().default("financial"),
  targetAmount: decimal("target_amount", { precision: 10, scale: 2 }),
  currentAmount: decimal("current_amount", { precision: 10, scale: 2 }).default("0"),
  priority: text("priority", { enum: ["high", "medium", "low"] }).notNull().default("medium"),
  targetDate: timestamp("target_date"),
  category: text("category").notNull(),
  imageUrl: text("image_url"),
  linkUrl: text("link_url"),
  linkTitle: text("link_title"),
  completed: text("completed", { enum: ["true", "false"] }).notNull().default("false"),
  showInVisionBoard: text("show_in_vision_board", { enum: ["true", "false"] }).notNull().default("true"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type", { enum: ["income", "expense"] }).notNull(),
  color: text("color").notNull().default("#3b82f6"),
  categoryGroup: text("category_group"),
});

export const investments = pgTable("investments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  accountType: text("account_type", { enum: ["short_term", "long_term"] }).notNull(),
  initialAmount: decimal("initial_amount", { precision: 10, scale: 2 }).notNull(),
  currentAmount: decimal("current_amount", { precision: 10, scale: 2 }).notNull(),
  targetAmount: decimal("target_amount", { precision: 10, scale: 2 }),
  annualReturn: decimal("annual_return", { precision: 5, scale: 2 }).notNull(), // percentage
  investmentDate: timestamp("investment_date").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const wishList = pgTable("wish_list", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  linkUrl: text("link_url"),
  linkTitle: text("link_title"),
  completed: text("completed", { enum: ["true", "false"] }).notNull().default("false"),
  showInVisionBoard: text("show_in_vision_board", { enum: ["true", "false"] }).notNull().default("true"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const recurringTransactions = pgTable("recurring_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(),
  type: text("type", { enum: ["income", "expense"] }).notNull(),
  frequency: text("frequency", { enum: ["weekly", "monthly", "yearly"] }).notNull(),
  isFixed: integer("is_fixed").notNull().default(1), // 1 = fixed amount, 0 = variable
  isActive: integer("is_active").notNull().default(1), // 1 = active, 0 = inactive
  lastCreated: timestamp("last_created"),
  nextDue: timestamp("next_due").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  userId: true,
  date: true,
}).extend({
  date: z.preprocess(
    (val) => {
      if (!val) return new Date();
      if (typeof val === 'string') return new Date(val);
      if (val instanceof Date) return val;
      return new Date();
    },
    z.date()
  ),
  recurringTransactionId: z.string().optional(),
});

export const insertSavingsGoalSchema = createInsertSchema(savingsGoals).omit({
  id: true,
  createdAt: true,
});

export const insertGoalSchema = createInsertSchema(goals).omit({
  id: true,
  userId: true,
  createdAt: true,
  targetDate: true,
}).extend({
  targetAmount: z.string().optional().transform((val) => val || undefined),
  currentAmount: z.string().optional().transform((val) => val || "0"),
  targetDate: z.preprocess(
    (val) => {
      if (!val) return undefined;
      if (typeof val === 'string') return new Date(val);
      if (val instanceof Date) return val;
      return undefined;
    },
    z.date().optional()
  ),
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertInvestmentSchema = createInsertSchema(investments).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const insertWishListSchema = createInsertSchema(wishList).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export const insertRecurringTransactionSchema = createInsertSchema(recurringTransactions).omit({
  id: true,
  userId: true,
  createdAt: true,
  lastCreated: true,
}).extend({
  nextDue: z.preprocess(
    (val) => {
      if (!val) return new Date();
      if (typeof val === 'string') return new Date(val);
      if (val instanceof Date) return val;
      return new Date();
    },
    z.date()
  ),
});

// Types
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type SavingsGoal = typeof savingsGoals.$inferSelect;
export type InsertSavingsGoal = z.infer<typeof insertSavingsGoalSchema>;

export type Goal = typeof goals.$inferSelect;
export type InsertGoal = z.infer<typeof insertGoalSchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Investment = typeof investments.$inferSelect;
export type InsertInvestment = z.infer<typeof insertInvestmentSchema>;

export type WishListItem = typeof wishList.$inferSelect;
export type InsertWishListItem = z.infer<typeof insertWishListSchema>;

export type RecurringTransaction = typeof recurringTransactions.$inferSelect;
export type InsertRecurringTransaction = z.infer<typeof insertRecurringTransactionSchema>;

// Keep existing users schema with usage tracking
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email"),
  isAdmin: integer("is_admin").default(0).notNull(), // 0 = regular user, 1 = admin
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status", { 
    enum: ["active", "inactive", "canceled", "past_due"] 
  }).default("inactive"),
  // Trial period tracking
  trialStartDate: timestamp("trial_start_date"),
  trialEndDate: timestamp("trial_end_date"),
  // Usage tracking for freemium limits
  transactionCount: integer("transaction_count").default(0),
  savingsGoalCount: integer("savings_goal_count").default(0),
  goalCount: integer("goal_count").default(0), 
  calculatorUsageCount: integer("calculator_usage_count").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const savedCalculations = pgTable("saved_calculations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  initialInvestment: decimal("initial_investment", { precision: 10, scale: 2 }).notNull(),
  monthlyInvestment: decimal("monthly_investment", { precision: 10, scale: 2 }).notNull(),
  annualReturn: decimal("annual_return", { precision: 5, scale: 2 }).notNull(),
  periodYears: integer("period_years").notNull(),
  compoundFrequency: text("compound_frequency", { enum: ["monthly", "quarterly", "annual"] }).notNull(),
  finalValue: decimal("final_value", { precision: 12, scale: 2 }).notNull(),
  totalContributions: decimal("total_contributions", { precision: 12, scale: 2 }).notNull(),
  interestEarned: decimal("interest_earned", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  email: true,
}).extend({
  username: z.string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character (!@#$%^&*)"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;

export const insertSavedCalculationSchema = createInsertSchema(savedCalculations).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type SavedCalculation = typeof savedCalculations.$inferSelect;
export type InsertSavedCalculation = z.infer<typeof insertSavedCalculationSchema>;

// Public user type without password for API responses
export const publicUserSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.string().nullable(),
  isAdmin: z.number().nullable().optional(),
  subscriptionStatus: z.enum(["active", "inactive", "canceled", "past_due"]).nullable(),
  trialStartDate: z.date().nullable().optional(),
  trialEndDate: z.date().nullable().optional(),
  createdAt: z.date().optional(),
});
export type PublicUser = z.infer<typeof publicUserSchema>;

// InvoiceItem type (not a table)
export type InvoiceItem = {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
};

// clients table
export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  address: text("address"),
  company: text("company"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertClientSchema = createInsertSchema(clients).omit({ id: true, createdAt: true });
export type Client = typeof clients.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;

// invoices table
export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  clientId: integer("client_id").references(() => clients.id),
  invoiceNumber: text("invoice_number").notNull(),
  status: text("status").notNull().default("draft"), // draft | sent | paid | overdue
  issueDate: timestamp("issue_date").notNull(),
  dueDate: timestamp("due_date"),
  items: json("items").$type<InvoiceItem[]>().notNull().default([]),
  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull().default("0"),
  taxRate: numeric("tax_rate", { precision: 5, scale: 2 }).default("0"),
  taxAmount: numeric("tax_amount", { precision: 10, scale: 2 }).default("0"),
  discountAmount: numeric("discount_amount", { precision: 10, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull().default("0"),
  notes: text("notes"),
  currency: text("currency").notNull().default("USD"),
  // Client snapshot (so invoice stays accurate even if client is later edited/deleted)
  clientName: text("client_name"),
  clientEmail: text("client_email"),
  clientAddress: text("client_address"),
  clientCompany: text("client_company"),
  sentAt: timestamp("sent_at"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({ id: true, createdAt: true, updatedAt: true });
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
