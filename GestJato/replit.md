# Overview

This is a mobile-first car wash management application (Lava Rápido) built for personal use by a single user. The application provides comprehensive business management features including service tracking, cash flow management, inventory control, customer management, and reporting capabilities. It's designed to be simple, fast, and intuitive for daily operations of a car wash business.

The application follows a modern full-stack architecture with React frontend, Express backend, PostgreSQL database via Neon, and Google Drive integration for photo storage and backups.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type safety
- Vite as build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management
- Tailwind CSS for styling with shadcn/ui component library
- Progressive Web App (PWA) capabilities with service worker

**Design Patterns:**
- Mobile-first responsive design optimized for touch interfaces
- Component-based architecture with reusable UI components
- Custom hooks for business logic separation (useClients, useServices, useInventory, useReports)
- Centralized API request handling through queryClient utilities
- Form validation using React Hook Form with Zod schemas

**Key Features:**
- Tab-based navigation (Services, Tools, Clients)
- Modal-based service creation workflow
- Real-time stats and reporting dashboard
- Collapsible sections for tools (Cashbox, Inventory, Reports, Management)

## Backend Architecture

**Technology Stack:**
- Node.js with Express framework
- TypeScript for type safety across the stack
- Drizzle ORM for database operations
- Neon serverless PostgreSQL database
- Multer for file upload handling

**Design Patterns:**
- RESTful API design with clear endpoint structure
- Centralized storage layer pattern (IStorage interface)
- Middleware for request logging and JSON parsing
- Separation of concerns: routes, storage, database connection

**API Structure:**
- `/api/clients` - Customer management endpoints
- `/api/service-types` - Service type configuration
- `/api/services` - Service records and daily operations
- `/api/inventory` - Stock management
- `/api/reports` - Analytics and reporting (daily stats, period reports)
- `/api/backup` - Data backup functionality

## Database Schema

**PostgreSQL via Neon with the following tables:**

1. **clients** - Customer records with name and group classification (Particular/Empresa/Frota)
2. **service_types** - Predefined service offerings with default pricing
3. **inventory_products** - Stock items with quantity tracking and minimum thresholds
4. **services** - Main transaction records including client, service type, payment method, duration, photos, and payment status
5. **service_product_usage** - Junction table tracking inventory consumption per service

**Key Design Decisions:**
- Serial IDs for all primary keys
- Decimal type for monetary values (precision 10, scale 2)
- JSON type for photo arrays stored as Google Drive URLs
- Timestamp fields for audit trail (createdAt, paidAt)
- Boolean flag for payment status tracking (isPaid)
- Duration stored in minutes for easy calculation

## External Dependencies

**Google Drive Integration:**
- Photo storage for before/after service images (up to 2 photos per service)
- Automated backup file creation and storage
- OAuth2 authentication via Replit Connectors
- Dynamic access token refresh mechanism
- Integration for both service photos and data backups

**Neon Database:**
- Serverless PostgreSQL database
- WebSocket connection pooling for optimal performance
- Connection via DATABASE_URL environment variable

**Third-Party UI Libraries:**
- Radix UI primitives for accessible component foundations
- shadcn/ui components styled with Tailwind CSS
- Lucide React for consistent iconography

**Development Tools:**
- Replit-specific plugins for development experience (cartographer, dev-banner, runtime-error-modal)
- Service Worker for offline PWA capabilities
- ESBuild for production bundling

**Payment & Reporting:**
- Support for multiple payment methods: cash (dinheiro), PIX, credit card (cartao), credit (fiado)
- Financial tracking separating cash-in-hand vs outstanding credit
- Period-based reporting with revenue analytics by client, group, and service type