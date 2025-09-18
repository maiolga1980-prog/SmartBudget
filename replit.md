# Overview

SmartBudget is a full-stack personal finance management application built with React and Express. The application provides comprehensive tools for tracking income, expenses, savings goals, and financial targets. It features a modern, responsive interface with multi-language support (Hebrew, English, Russian) and real-time financial analytics.

The application follows a clean architecture pattern with separate client and server directories, shared schema validation, and a component-based UI using shadcn/ui components with Tailwind CSS styling.

# Recent Changes

**September 18, 2025**: Removed coupon functionality per user request
- Eliminated all coupon-related API endpoints (/api/validate-coupon)
- Removed coupon logic from subscription creation process
- Cleaned up coupon UI components and state from frontend
- Simplified pricing display to show direct plan prices
- Application reverted to version without coupon system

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