# Overview

SmartBudget is a full-stack personal finance management application designed to help users track income, expenses, savings goals, and financial targets. It provides a comprehensive and user-friendly solution for personal financial management with a focus on clean architecture, robust features, and a modern, responsive interface. Key capabilities include multi-language support (Hebrew, English, Russian), real-time financial analytics, automated recurring transaction management, and a visual Vision Board for goals. The project aims to provide intelligent financial insights and management for its users.

# User Preferences

Preferred communication style: Simple, everyday language.
UI Preferences: All dialog/modal windows should have white background (bg-white dark:bg-gray-900), never transparent.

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
- **Authentication**: Secure user login and registration with enhanced error messages, password strength validation, and a complete password reset flow.
- **Payment System**: Integration with Stripe for subscription management, coupon application, and automatic 7-day free trial for all new users.
- **Recurring Transactions**: Implemented a complete system for managing recurring income and expenses, including:
  - Inline recurring transaction creation directly from main transaction form via "Make this recurring" checkbox
  - Automatic generation of 12 future transactions when creating recurring transactions (weekly/monthly/yearly frequencies)
  - CRUD operations for managing recurring transactions
  - Visual reminders for variable-amount transactions
  - Linking between recurring definitions and generated transactions via recurringTransactionId field
- **SEO Optimization**: sitemap.xml, robots.txt, and enhanced meta tags for improved search visibility.
- **Version Control**: Automatic client-side version checking for seamless updates.
- **Transaction Features**: 
  - Monthly filtering with accurate UTC-based date handling (prevents timezone-related bugs)
  - Month filter affects Total Income, Total Expenses, and Net Balance display - all calculated from same filtered transactions for consistency
  - Default month filter set to current month on Income & Expenses page
  - CSV export of filtered transactions
  - Yearly income/expense charts
  - Description suggestions
  - Recurring transactions management via dedicated dialog (accessible via "Manage Recurring" button)
- **Vision Board Feature**:
  - Visual goal display with images, links, and progress tracking
  - Print and download as PDF functionality
  - Displays both financial goals and wishes in card format
  - Accessible from Goals page via "View Vision Board" button
  - Full image and link support for wishlist items
- **Wishlist Management**:
  - Complete CRUD operations for wishes (create, read, update, delete)
  - Edit functionality with image upload support via ObjectUploader
  - Inline image and link editing in dedicated edit dialog
  - Full multi-language support (Hebrew, English, Russian) for all edit features
  - Proper dialog state management to prevent UI bugs
- **Calculator Page**: 
  - Investment calculator with compound interest calculations
  - Supports multiple compounding frequencies (monthly, quarterly, annual)
  - Real-time calculation updates as inputs change
  - Yearly breakdown with visual charts
  - Export calculation results
- **Accessibility**: Radix UI for accessible components.
- **Branding**: Custom favicon and updated app icon with "Smart" Budget intelligence theme.
- **PWA (Progressive Web App)**: Full PWA support with manifest.json, service worker, and installable app icons. Users can add SmartBudget to their home screen on mobile devices for an app-like experience.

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

## Validation & Forms
- **Zod**: Runtime type validation.
- **React Hook Form**: Form management library.

## Internationalization
- **i18next**: Internationalization framework.
- **react-i18next**: React bindings for i18next.

## Payment Processing
- **Stripe**: Payment gateway for subscriptions and coupons.

## Email Service
- **Resend**: Transactional email service for features like password resets.

## Date Handling
- **date-fns**: Date utility library.