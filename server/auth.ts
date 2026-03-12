import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual, randomUUID } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser, PublicUser } from "@shared/schema";
import { Resend } from "resend";
import rateLimit from "express-rate-limit";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts, please try again in 15 minutes" },
});

declare global {
  namespace Express {
    interface User extends PublicUser {}
  }
}

const scryptAsync = promisify(scrypt);

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  // Check for SESSION_SECRET environment variable
  // Require SESSION_SECRET in production
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret) {
    console.warn("WARNING: SESSION_SECRET not set. Using fallback for development only.");
  }
  
  const sessionSettings: session.SessionOptions = {
    secret: sessionSecret || 'dev-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      secure: process.env.NODE_ENV === 'production', // HTTPS in production
      httpOnly: true,
      sameSite: 'lax', // CSRF protection
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      if (user) {
        // Return only public user data (no password)
        const publicUser: PublicUser = {
          id: user.id,
          username: user.username,
          email: user.email,
          isAdmin: user.isAdmin,
          subscriptionStatus: user.subscriptionStatus,
          trialStartDate: user.trialStartDate || null,
          trialEndDate: user.trialEndDate || null,
          createdAt: user.createdAt,
        };
        done(null, publicUser);
      } else {
        done(null, false);
      }
    } catch (error) {
      done(error);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      // Password strength validation
      if (password.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters long" });
      }
      if (!/[A-Z]/.test(password)) {
        return res.status(400).json({ error: "Password must contain at least one uppercase letter" });
      }
      if (!/[a-z]/.test(password)) {
        return res.status(400).json({ error: "Password must contain at least one lowercase letter" });
      }
      if (!/[0-9]/.test(password)) {
        return res.status(400).json({ error: "Password must contain at least one number" });
      }
      if (!/[^A-Za-z0-9]/.test(password)) {
        return res.status(400).json({ error: "Password must contain at least one special character (!@#$%^&*)" });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // 7-day free trial is automatically set up by storage.createUser
      const user = await storage.createUser({
        username,
        password: await hashPassword(password),
      });

      // Return only public user data (no password)
      const publicUser: PublicUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        isAdmin: user.isAdmin,
        subscriptionStatus: user.subscriptionStatus,
        trialStartDate: user.trialStartDate || null,
        trialEndDate: user.trialEndDate || null,
        createdAt: user.createdAt,
      };

      req.login(publicUser, (err) => {
        if (err) return next(err);
        res.status(201).json(publicUser);
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/login", loginLimiter, (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        console.error("Login error:", err);
        return res.status(500).json({ error: "Internal server error" });
      }
      
      if (!user) {
        return res.status(401).json({ error: "Invalid username or password" });
      }

      // Return only public user data (no password)
      const publicUser: PublicUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        isAdmin: user.isAdmin,
        subscriptionStatus: user.subscriptionStatus,
        trialStartDate: user.trialStartDate || null,
        trialEndDate: user.trialEndDate || null,
        createdAt: user.createdAt,
      };

      req.login(publicUser, (loginErr) => {
        if (loginErr) {
          console.error("Login session error:", loginErr);
          return res.status(500).json({ error: "Internal server error" });
        }
        res.status(200).json(publicUser);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.sendStatus(401);
    }
    res.json(req.user);
  });

  // Forgot Password - Send reset email
  app.post("/api/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      // Check if user exists with this email
      const user = await storage.getUserByEmail(email);
      
      // Always return success to prevent email enumeration
      if (!user) {
        return res.status(200).json({ 
          message: "If an account exists with this email, a password reset link has been sent." 
        });
      }

      // Generate reset token (random 32-byte hex string)
      const resetToken = randomBytes(32).toString('hex');
      
      // Token expires in 1 hour
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 1);

      // Store token in database
      await storage.createPasswordResetToken({
        userId: user.id,
        token: resetToken,
        expiresAt,
      });

      // Create reset link
      const baseUrl = process.env.REPLIT_DEV_DOMAIN || 'http://localhost:5000';
      const resetLink = `${baseUrl}/reset-password?token=${resetToken}`;

      // Send email with reset link using Resend
      console.log(`🔄 Attempting to send password reset email to: ${email}`);
      
      const fromEmail = (process.env.FROM_EMAIL || 'onboarding@resend.dev').trim();
      console.log(`📧 FROM_EMAIL (cleaned): ${fromEmail}`);
      console.log(`🔑 RESEND_API_KEY exists: ${!!process.env.RESEND_API_KEY}`);
      
      try {
        const emailResult = await resend.emails.send({
          from: fromEmail,
          to: email,
          subject: 'SmartBudget - Password Reset Request',
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <style>
                body {
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                  line-height: 1.6;
                  color: #333;
                  max-width: 600px;
                  margin: 0 auto;
                  padding: 20px;
                }
                .container {
                  background-color: #ffffff;
                  border-radius: 8px;
                  padding: 30px;
                  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                .header {
                  text-align: center;
                  margin-bottom: 30px;
                }
                .logo {
                  font-size: 32px;
                  color: #f97316;
                  font-weight: bold;
                }
                .button {
                  display: inline-block;
                  padding: 12px 30px;
                  background-color: #f97316;
                  color: #ffffff !important;
                  text-decoration: none;
                  border-radius: 6px;
                  font-weight: 600;
                  margin: 20px 0;
                }
                .footer {
                  margin-top: 30px;
                  padding-top: 20px;
                  border-top: 1px solid #e5e7eb;
                  font-size: 14px;
                  color: #6b7280;
                  text-align: center;
                }
                .warning {
                  background-color: #fef3c7;
                  border-left: 4px solid #f59e0b;
                  padding: 12px;
                  margin: 20px 0;
                  border-radius: 4px;
                }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <div class="logo">🧠 SmartBudget</div>
                </div>
                
                <h2>Password Reset Request</h2>
                <p>Hi there,</p>
                <p>We received a request to reset your SmartBudget password. Click the button below to create a new password:</p>
                
                <div style="text-align: center;">
                  <a href="${resetLink}" class="button">Reset Password</a>
                </div>
                
                <div class="warning">
                  <strong>⏱️ This link expires in 1 hour</strong>
                </div>
                
                <p>If the button doesn't work, copy and paste this link into your browser:</p>
                <p style="word-break: break-all; color: #3b82f6;">${resetLink}</p>
                
                <p><strong>Didn't request this?</strong> You can safely ignore this email. Your password won't change unless you click the link above.</p>
                
                <div class="footer">
                  <p>SmartBudget - Smart Personal Budget Management</p>
                  <p>This is an automated email, please don't reply to this message.</p>
                </div>
              </div>
            </body>
            </html>
          `,
        });
        
        console.log(`✅ Password reset email sent successfully!`);
        console.log(`📨 Email result:`, JSON.stringify(emailResult, null, 2));
      } catch (emailError) {
        console.error("Failed to send password reset email:", emailError);
        // Don't fail the request if email fails - log for development
        console.log(`🔐 Password Reset Link (email failed): ${resetLink}`);
      }

      res.status(200).json({ 
        message: "If an account exists with this email, a password reset link has been sent.",
        // Include reset link in response for development/testing only
        ...(process.env.NODE_ENV === 'development' && { resetLink }),
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Reset Password - Set new password with token
  app.post("/api/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        return res.status(400).json({ error: "Token and new password are required" });
      }

      // Password strength validation
      if (newPassword.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters long" });
      }
      if (!/[A-Z]/.test(newPassword)) {
        return res.status(400).json({ error: "Password must contain at least one uppercase letter" });
      }
      if (!/[a-z]/.test(newPassword)) {
        return res.status(400).json({ error: "Password must contain at least one lowercase letter" });
      }
      if (!/[0-9]/.test(newPassword)) {
        return res.status(400).json({ error: "Password must contain at least one number" });
      }
      if (!/[^A-Za-z0-9]/.test(newPassword)) {
        return res.status(400).json({ error: "Password must contain at least one special character (!@#$%^&*)" });
      }

      // Get token from database
      const resetToken = await storage.getPasswordResetToken(token);

      if (!resetToken) {
        return res.status(400).json({ error: "Invalid or expired reset token" });
      }

      // Check if token has expired
      if (new Date() > new Date(resetToken.expiresAt)) {
        await storage.deletePasswordResetToken(token);
        return res.status(400).json({ error: "Reset token has expired" });
      }

      // Hash new password
      const hashedPassword = await hashPassword(newPassword);

      // Update user password
      await storage.updateUserPassword(resetToken.userId, hashedPassword);

      // Delete used token
      await storage.deletePasswordResetToken(token);

      res.status(200).json({ message: "Password has been reset successfully" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}