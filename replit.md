# Overview

SmartBudget is a full-stack personal finance management application built with React and Express. The application provides comprehensive tools for tracking income, expenses, savings goals, and financial targets. It features a modern, responsive interface with multi-language support (Hebrew, English, Russian) and real-time financial analytics.

The application follows a clean architecture pattern with separate client and server directories, shared schema validation, and a component-based UI using shadcn/ui components with Tailwind CSS styling.

# Recent Changes

**October 11, 2025**: Fixed subscription modal translation keys for mobile display
- **Translation Keys Fix**: Fixed missing translation keys in subscription/upgrade modal
  - Added all missing keys to subscription section: enter_coupon_code, have_coupon_code, promo_hint_title, promo_hint_desc, use_code, order_summary, yearly_savings, checking_coupon, apply_coupon, coupon_applied
  - Added feature description keys: first_month_free_badge, feature_unlimited_limits, feature_all_powerful, feature_dedicated_support
  - All keys properly translated in Hebrew, English, and Russian
  - Fixed mobile display showing raw translation keys (subscription.xxx) instead of translated text
  - Coupon input, promo hints, and order summary now display correctly in all languages

**October 8, 2025**: Added monthly filtering, CSV export, yearly chart, and UI improvements
- **Monthly Filter**: Added month selector dropdown to filter transactions by specific month
  - Select from "All Months" or specific month/year combinations
  - Uses date-fns with proper locale support (Hebrew, English, Russian)
  - Filter applies to both transaction list and export functionality
- **CSV Export**: Added export button to download monthly transaction data
  - Exports filtered transactions based on selected month
  - CSV format includes: Date, Type, Category, Description, Amount
  - Filename format: `SmartBudget_[month].csv` or `SmartBudget_all.csv`
  - All text properly translated based on user's language
- **Yearly Chart**: Added bar chart visualization for annual income/expense overview **on Dashboard page**
  - Shows monthly income and expenses as grouped bars
  - Uses Recharts library with responsive container
  - Automatically aggregates data by month across all transactions
  - Chart displays in user's selected language with month names properly translated
  - **Relocated from Transactions page to Dashboard for better visibility**
- **Dropdown Menu Fix**: Fixed text overflow in floating action button dropdown
  - Increased menu width from 64 to 80 (w-80)
  - Added whitespace-nowrap to prevent text wrapping
  - Added shrink-0 to icon containers
- **Translation Keys**: Added keys for select_month, all_months, export_data, yearly_overview, monthly_trend, and month names

**October 4, 2025**: Added user management system + Improved auth error messages
- **User Management in Admin Panel**: Added ability to delete users from `/admin` page
  - Delete button appears next to each user in the admin panel
  - Confirmation dialog before deletion to prevent accidents
  - Deletes all user data (transactions, goals, savings, investments, wishlist)
  - Works in both Development and Production environments
  - Useful for fixing registration issues and managing test accounts
- **Enhanced Auth Error Messages**: All authentication errors now provide clear, actionable guidance
  - **Account exists error**: "החשבון כבר קיים במערכת! לחצי על 'התחברות' למעלה והזיני את הסיסמה שלך. לא זוכרת את הסיסמה? פני אלינו לעזרה"
  - **Invalid credentials**: "שם משתמש או סיסמה שגויים. אם לא זוכרת את הסיסמה, פני אלינו לאיפוס"
  - All messages fully translated to Hebrew, English, and Russian
  - Clear instructions for users who forgot their password
  - All auth errors display on white background with red text for better visibility

**October 4, 2025**: Fixed dark mode text visibility + Toast notifications + Coupon input + $ symbol
- **Toast Notification Fix**: Changed error toast to white background with red text (instead of dark red background)
  - Error messages now display on white background with red text for better visibility
  - Toast close button properly styled with red color
  - Works correctly in both light and dark modes
- **Dark Mode Text Fix**: Fixed text color in dropdowns and calendar to be visible in dark mode
  - Priority selector now shows white text on dark background
  - Category input properly styled
  - Calendar component (date picker) displays white text for month/year and dates
  - All SelectContent components properly styled with bg-white dark:bg-gray-900 and text-foreground
- **Coupon Input Field**: Added text input for entering coupon codes in Premium Gate modal
  - Input field with Tag icon positioned before action buttons
  - Placeholder text: "Enter coupon code" (translated to all 3 languages)
  - Automatic uppercase conversion of entered codes
- **Price Display**: Added $ symbol before all prices in Premium Gate
  - Monthly plan: $13.9 per month
  - Yearly plan: $99 per year
  - Shows strikethrough original prices with $ symbol

**October 3, 2025**: Password visibility toggle + Logout button + Admin route
- **Password Visibility Toggle**: Added eye icon to all password fields in auth page
  - Toggle between showing/hiding password text
  - Works in login, registration, and confirm password fields
  - Supports RTL layout (Hebrew) - button positioned correctly
- **Logout Button**: Added logout button in header
  - Icon-based button positioned next to language switcher and gender selector
  - Only visible when user is logged in
  - Responsive design for mobile and desktop
- **Admin Route**: Added `/admin` route to view registered users
  - Shows total users, active subscribers, and new users today
  - Displays user details including subscription status and creation date
  - Protected route requiring authentication

**October 3, 2025**: Auto-logout on republish + various fixes
- **Auto-logout on republish**: Added automatic version checking system
  - Server generates unique version on every start/republish
  - Client checks version every 2 minutes
  - Automatic logout and page reload when new version detected
  - Ensures all users are on latest version after republish
- **Edit dialog fix**: Fixed edit button in transaction action dialog to properly close dialog and open edit form
- **Category translation fix**: Dashboard now properly translates category names based on selected language
- **Alert dialog styling**: Changed dialog background to white (non-transparent) for better visibility

**October 3, 2025**: Transaction description suggestions feature
- **Description Suggestions**: Replaced subcategory field with smart description suggestions
  - Removed subcategory column from transactions schema
  - Description field now shows suggested options based on selected category
  - Suggestions displayed as clickable badges below description input
  - Users can click suggestions to auto-fill description or type custom text
  - Multi-language support: all suggestions translated to Hebrew, English, and Russian
  - Date formatting adapts to user's language (he-IL, en-US, ru-RU)
- **Mobile-First Responsive Design**: Completely optimized all pages for mobile devices
  - Sidebar hidden on mobile (<768px), replaced with bottom navigation tabs
  - Responsive typography: headers scale from text-2xl (mobile) to text-3xl (desktop)
  - Card grids adapt: single column on mobile, multi-column on larger screens
  - Touch-friendly spacing and padding throughout (p-3 sm:p-4 lg:p-8 pattern)
  - Icon sizes responsive: w-5 h-5 sm:w-6 sm:h-6 for proper mobile visibility
- **Toast Notification Fix**: Changed z-index from z-[100] to z-[9999] so success messages appear clearly above header and navigation on mobile
- Fixed language mixing issue on Goals page - added missing translation keys (section_wishes, section_financial, goal_wishes, add_wish_button) for Hebrew, English, and Russian
- Enhanced transaction creation UX: clicking the + button now shows a type selector dialog with clear "Add Income" (green) and "Add Expense" (red) buttons before opening the form
- Improved user flow - no need to select transaction type after opening the form, selection happens upfront
- Auto-scroll functionality to transaction form when clicking "Add Income/Expense/Transaction" buttons
- Removed "Target Amount" field from savings form - simplified savings creation to focus on current value tracking
- Transaction form improvements: Category field now appears first, Save button positioned closer to fields

**September 24, 2025**: Major pricing and terminology updates
- Updated pricing structure: Monthly $13.9, Yearly $99 (consistent across all languages)
- Calculated annual savings: $67.8 yearly ($13.9 × 12 - $99)
- Added FREEMONTH coupon for first month free (then $13.9/month)
- Selective currency symbol display: $ appears ONLY in subscription pricing, removed from all other financial displays
- Replaced all instances of "ייעוץ" (advice/consultation) with "ליווי מקצועי" (professional guidance)
- Updated expert contact messages and email subjects 
- Modified UI components with category names
- Changed income category "שירותים ייעוץ" to "שירותי ליווי מקצועי"
- Fixed Stripe payment integration with proper rounding for cent conversion

**September 19, 2025**: Re-implemented comprehensive coupon system
- Added `/api/validate-coupon` endpoint with support for multiple coupon types
- Implemented three coupon types: free_month, percentage discount, and fixed amount discount
- Enhanced upgrade modal with coupon input UI and real-time validation
- Added visual feedback for applied coupons with savings display
- Integrated coupon discounts into Stripe payment processing
- Pre-configured coupons: FREEMONTH (first month free), WELCOME20 (20% off), SAVE10 ($10 off)
- Fixed language adaptation - all upgrade modal text now properly adapts to user's language setting
- Updated pricing display to show original price with strikethrough when coupons are applied

**September 18, 2025**: Previously removed coupon functionality (now restored)

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development and building
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system and CSS variables for theming
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Internationalization**: react-i18next with support for Hebrew (RTL), English, and Russian
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Validation**: Zod schemas shared between client and server
- **Development**: Hot reload with Vite middleware in development mode
- **Storage**: In-memory storage implementation with interface for easy database migration

## Data Models
The application manages four core entities:
- **Transactions**: Income and expense tracking with categories and timestamps
- **Categories**: Customizable transaction categorization with type and color coding
- **Savings Goals**: Target-based savings tracking with progress monitoring
- **Goals**: General financial objectives with priority levels and deadlines

## Component Architecture
- **Layout**: Responsive sidebar navigation with mobile tab fallback
- **Cards**: Reusable card components for financial data display
- **Forms**: Dynamic form components with validation and error handling
- **Charts**: Financial visualization components (referenced but not fully implemented)

## Development Features
- **Hot Reload**: Vite development server with Express middleware
- **TypeScript**: Full type safety across client, server, and shared code
- **Path Aliases**: Simplified imports with @ aliases for client code
- **Error Handling**: Custom error overlay and comprehensive error boundaries

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL database (@neondatabase/serverless)
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect
- **Connection**: Environment-based DATABASE_URL configuration

## UI Framework
- **Radix UI**: Comprehensive component primitives for accessibility
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent iconography
- **Embla Carousel**: Carousel components for UI interactions

## Development Tools
- **Vite**: Fast build tool and development server
- **esbuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **TypeScript**: Static type checking across the entire stack

## Validation & Forms
- **Zod**: Runtime type validation shared between client and server
- **React Hook Form**: Performant form library with validation integration
- **Drizzle-Zod**: Auto-generated Zod schemas from database schema

## Internationalization
- **i18next**: Internationalization framework
- **react-i18next**: React bindings for i18next
- **RTL Support**: Right-to-left language support for Hebrew

## State Management
- **TanStack Query**: Server state management with caching and synchronization
- **React Context**: Local state management for UI components

The application is designed to be easily deployable on Replit with automatic environment variable detection and can scale from development to production seamlessly.