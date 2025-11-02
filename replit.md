# Overview

SmartBudget is a full-stack personal finance management application built with React and Express, designed to help users track income, expenses, savings goals, and financial targets. It offers a modern, responsive interface with multi-language support (Hebrew, English, Russian) and real-time financial analytics. The project aims to provide a comprehensive and user-friendly solution for personal financial management with a focus on clean architecture and robust features.

# User Preferences

Preferred communication style: Simple, everyday language.
UI Preferences: All dialog/modal windows should have white background (bg-white dark:bg-gray-900), never transparent.

# Recent Changes

**November 2, 2025**: UI/UX improvements for recurring transactions
- **Checkbox-Based Transaction Creation**: Redesigned recurring transactions interface for better user control
  - **Individual Checkboxes**: Each pending recurring transaction now has a checkbox to create it individually
  - **Per-Transaction Control**: Users can choose which recurring transactions to create instead of all-or-nothing
  - **Smart Pending Detection**: Checkboxes appear only for transactions that are due (using UTC date comparison)
  - **Removed Alert Banner**: Replaced intrusive orange alert banner with subtle inline checkboxes
  - **New Backend Endpoint**: POST /api/recurring-transactions/:id/create-transaction for single transaction creation
  - **New React Hook**: useCreateTransactionFromRecurring for individual transaction creation
  - **White Background Fix**: Fixed all dialog/modal windows to use white background instead of transparent (per user preference)
  - **Component Updates**: Applied bg-white dark:bg-gray-900 to Dialog, Select dropdown, and Popover components
  - **Translation Support**: Added transaction_created, transaction_created_from_recurring, create_transaction_for_month in all three languages
  - **Better UX**: Users can select exactly which recurring transactions to process rather than being forced to process all

**October 31, 2025**: Recurring transactions system implementation
- **Recurring Transactions Feature**: Complete system for managing recurring income and expenses
  - Database table with frequency (weekly/monthly/yearly), fixed/variable amount support
  - Automatic transaction creation on 1st of each month via process endpoint
  - Fixed amount transactions: Auto-created with specified amount
  - Variable amount transactions: Created with $0 and marked for manual entry with reminders
  - Full CRUD operations (Create, Read, Update, Delete) for recurring transactions
  - Backend API routes: GET /api/recurring-transactions, POST, PATCH /:id, DELETE /:id
  - Process endpoint: POST /api/recurring-transactions/process
  - Integrated into Income & Expenses page (not a separate page)
  - Visual reminders/alerts for variable transactions needing manual amount entry
  - Custom React hooks for data fetching and mutations (useRecurringTransactions, useCreateRecurringTransaction, useUpdateRecurringTransaction, useDeleteRecurringTransaction, useProcessRecurringTransactions)
  - Dialog component for adding/editing recurring transactions
  - RecurringTransactionsList component displays active recurring transactions with next due dates
  - Full translation support in Hebrew, English, and Russian
  - Tracks lastCreated and nextDue dates for each recurring transaction
  - Active/inactive status management

**October 29, 2025**: Icon redesign, new coupon and automatic trial period
- **New Brain Icon Design**: Updated app icon with smart financial concept
  - Orange brain symbol representing "Smart" Budget intelligence
  - White dollar sign ($) inside left side of brain - financial focus
  - White letter B inside right side of brain - Budget branding
  - Transparent background for clean appearance
  - Clean, professional, minimalist design
  - Applied to all icon sizes (favicon, 192px, 512px, apple-touch-icon)
  - Updated in-app header logo from Wallet to Brain icon
  - Represents the smart financial intelligence core of SmartBudget
**October 29, 2025**: New coupon and automatic trial period
- **FAMILY Coupon**: Added new "FAMILY" coupon code providing 100% free year subscription
  - Code: FAMILY
  - Type: free_year (completely free yearly subscription)
  - Description: "🎁 שנה חינם למשפחה!" (Free year for family)
  - Only applicable to yearly plans
  - Designed for family members to receive free year access
  - Full integration with payment system and subscription logic
- **Automatic 7-Day Free Trial**: All new users receive automatic trial period
  - Trial starts immediately upon registration (trialStartDate)
  - Expires 7 days after registration (trialEndDate)
  - Configured at database level in storage.createUser
  - No manual activation required - completely automatic
  - Users maintain full access during trial period
  - After trial ends, users must upgrade to continue using premium features

**October 30-31, 2025**: Password reset system and email integration
- **Password Reset Feature**: Implemented complete password reset flow
  - Database table for secure reset tokens (1-hour expiration)
  - Forgot password page with email input
  - Reset password page with full security validation
  - "Forgot Password?" link on login page
  - Secure token generation using crypto.randomBytes
  - Email enumeration protection (always returns success message)
  - Fixed apiRequest calls to use correct (method, url, data) signature
  - Auto-trim FROM_EMAIL to prevent whitespace validation errors
- **Resend Email Integration**: Configured Resend for transactional emails
  - API keys stored securely in Replit Secrets (RESEND_API_KEY, FROM_EMAIL)
  - Beautiful HTML email template with SmartBudget branding
  - Clear reset instructions and 1-hour expiration warning
  - Professional email styling with orange brand colors
  - FROM_EMAIL: onboarding@resend.dev (Resend test domain)
  - **Development Environment Note**: Resend test account only sends to registered email (finolga10@gmail.com)
    - Reset links are included in API response for development/testing
    - Password reset functionality fully operational via direct links
  - **Production Environment**: Email delivery will work normally after domain verification
  - Successfully tested complete password reset flow end-to-end

**October 30, 2025**: SEO optimization for Google search visibility
- **Sitemap.xml**: Created comprehensive sitemap with all app pages
  - Includes all main routes: dashboard, transactions, categories, savings-goals, goals, settings
  - Proper priority and changefreq settings for search engine optimization
  - Located at /sitemap.xml for automatic discovery
- **Robots.txt**: Created robots.txt file to guide search engines
  - Allows all search engines to crawl the site
  - Blocks sensitive areas (api, admin)
  - References sitemap.xml location
- **Enhanced SEO Meta Tags**: Improved SEO tags for better search visibility
  - Added "Free 7-day trial" to title and descriptions
  - Expanded keywords list with relevant terms
  - Added canonical URL tag
  - Added robots meta tag (index, follow)
  - Updated Open Graph descriptions to include free trial
  - Changed Twitter card to summary_large_image for better social sharing
  - All meta descriptions now mention the free trial offer

**October 27, 2025**: Password security enhancement and branding
- **Password Security System**: Implemented comprehensive password strength validation
  - Real-time visual feedback with check/X icons showing requirement status
  - Requirements: min 8 chars, uppercase, lowercase, number, special character
  - Client-side validation with live UI updates as user types
  - Server-side validation with detailed error messages
  - Scrypt hashing with unique salt per password for maximum security
  - Full translation support in Hebrew, English, and Russian
  - Shield icon indicator on password field
- **Favicon & SEO Enhancement**: Added SmartBudget logo as site favicon
  - Custom logo favicon with solid orange background (no white edges)
  - Multi-size support for different devices (16x16, 32x32, 180x180)
  - Apple touch icon for iOS home screen
  - Complete SEO meta tags in English (title, description, keywords, author)
  - Open Graph tags for Facebook/LinkedIn sharing
  - Twitter Card tags for Twitter sharing
  - Enhanced site discoverability and professional appearance
- **Language Default Changed**: Set English as default language
  - Application now opens in English by default instead of Hebrew
  - Removed browser language auto-detection to ensure consistent experience
  - Users can still switch to Hebrew or Russian manually via language switcher
  - Language preference is saved in localStorage for subsequent visits
- **Share & Download Buttons**: Added native share and download functionality
  - Share button in header uses Web Share API for native mobile sharing
  - Download button triggers browser print/save-as-PDF functionality
  - Fallback to clipboard copy when native share is unavailable
  - Works independently of browser toolbar visibility
  - Full translation support in all three languages

**October 11, 2025**: Complete payment system integration and testing
- **Stripe Integration**: Successfully configured and tested Stripe payment system
  - Configured TEST API keys (STRIPE_SECRET_KEY, VITE_STRIPE_PUBLIC_KEY) via Replit Secrets
  - Fixed payment confirmation flow with `redirect: 'if_required'`
  - Created `/api/payment-success` endpoint to handle successful payments
  - Payment successfully updates user subscription status to 'active'
  - Automatic redirect to dashboard after successful payment
  - Tested end-to-end payment flow with Stripe test card (4242 4242 4242 4242)
  - Full subscription activation working correctly
- **Translation Keys Fix**: Fixed missing translation keys in subscription/upgrade modal
  - Added all missing keys to subscription section: enter_coupon_code, have_coupon_code, promo_hint_title, promo_hint_desc, use_code, order_summary, yearly_savings, checking_coupon, apply_coupon, coupon_applied
  - Added feature description keys: first_month_free_badge, feature_unlimited_limits, feature_all_powerful, feature_dedicated_support
  - All keys properly translated in Hebrew, English, and Russian
  - Fixed mobile display showing raw translation keys (subscription.xxx) instead of translated text
  - Coupon input, promo hints, and order summary now display correctly in all languages

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript and Vite
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Styling**: Tailwind CSS with custom design system
- **State Management**: TanStack Query for server state, React Context for local state
- **Routing**: Wouter
- **Internationalization**: react-i18next (Hebrew RTL, English, Russian)
- **Forms**: React Hook Form with Zod validation
- **Responsive Design**: Mobile-first approach with adaptive layouts and navigation.

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Database**: PostgreSQL with Drizzle ORM
- **Validation**: Zod schemas (shared client/server)
- **Development**: Hot reload with Vite middleware
- **Storage**: In-memory storage with interface for database migration

## Data Models
- **Transactions**: Income/expense tracking with categories.
- **Recurring Transactions**: Automated recurring income/expense management with frequency control, fixed/variable amounts, and automatic creation.
- **Categories**: Customizable transaction categories.
- **Savings Goals**: Target-based savings with progress monitoring.
- **Goals**: General financial objectives with priority and deadlines.

## System Design Choices
- **Clean Architecture**: Separation of concerns for maintainability.
- **Shared Schemas**: Zod for consistent validation across client and server.
- **Component-Based UI**: Reusable UI elements for consistency and speed.
- **Internationalization**: Comprehensive multi-language support including RTL.
- **Authentication**: Secure user login and registration with enhanced error messages.
- **Admin Panel**: Basic user management capabilities (e.g., user deletion).
- **Payment System**: Integration with Stripe for subscription management and coupon application
  - Four active coupons: FREEMONTH (free first month), FAMILY (free year), WELCOME20 (20% off), SAVE10 ($10 off)
  - Automatic 7-day free trial for all new users upon registration.
- **Version Control**: Automatic client-side version checking for seamless updates after deployment.
- **Transaction Features**: Monthly filtering, CSV export, yearly income/expense charts, description suggestions, recurring transactions with automatic processing.
- **Accessibility**: Radix UI for accessible components.

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL.
- **Drizzle ORM**: Type-safe ORM for PostgreSQL.

## UI & Styling
- **Radix UI**: Accessible UI component primitives.
- **Tailwind CSS**: Utility-first CSS framework.
- **Lucide React**: Icon library.
- **Embla Carousel**: Carousel components.
- **Recharts**: Charting library for data visualization.

## Development Tools
- **Vite**: Build tool and development server.
- **esbuild**: JavaScript bundler.
- **PostCSS**: CSS pre-processor.
- **TypeScript**: Static type checker.

## Validation & Forms
- **Zod**: Runtime type validation.
- **React Hook Form**: Form management library.
- **Drizzle-Zod**: Zod schema generation from Drizzle.

## Internationalization
- **i18next**: Internationalization framework.
- **react-i18next**: React bindings for i18next.

## Payment Processing
- **Stripe**: Payment gateway for subscriptions and coupons.

## Date Handling
- **date-fns**: Date utility library (for localization).