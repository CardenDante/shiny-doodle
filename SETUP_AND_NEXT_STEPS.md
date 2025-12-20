# Animal Feed Production Admin System - Setup & Implementation Guide

## What's Been Created

### ✅ Completed

1. **Project Structure**: Next.js 15 with TypeScript, App Router
2. **Database Schema**: Complete Drizzle schema with all tables
3. **Database Client**: Turso connection with Drizzle ORM
4. **Migration System**: Setup with migrate script
5. **Seed Data**: Sample data for testing
6. **UI Components**: shadcn/ui components installed
7. **Auth Utilities**: Simple session-based authentication
8. **Stock Helpers**: Real-time stock calculation functions
9. **Environment Setup**: .env.example template

### 📋 Implementation Roadmap

To complete the system, you need to create the following pages and API routes. I'll provide a summary approach for each:

## Step 1: Create App Layout & Navigation

**File**: `src/app/layout.tsx`

```typescript
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
```

**File**: `src/components/sidebar.tsx` - Create a sidebar with nav links to:
- Dashboard
- Employees
- Attendance
- Inventory
- Production
- Sales

## Step 2: Authentication

**File**: `src/app/login/page.tsx`
- Simple form with email/password
- Call server action to validate against env vars
- Set session cookie on success
- Redirect to dashboard

**File**: `src/app/api/auth/login/route.ts` OR use Server Actions
- Validate credentials from env
- Use `createSession()` from `@/lib/auth`

**File**: `src/middleware.ts`
- Protect all routes except /login
- Check session with `getSession()`
- Redirect to /login if not authenticated

## Step 3: Dashboard Page

**File**: `src/app/dashboard/page.tsx`

Query and display:
- Total employees present today
- Batches produced today
- Low stock items (where stock <= reorder_level)
- Sales orders today

Use `getStockLevels()` from `@/lib/stock`

## Step 4: Employees Page

**File**: `src/app/employees/page.tsx`
- Table of employees
- Dialog for Add/Edit employee
- Server actions or API routes for CRUD

## Step 5: Attendance Page

**File**: `src/app/attendance/page.tsx`
- Date picker (default: today)
- Table showing attendance for selected date
- Dialog to add/edit attendance record

## Step 6: Inventory Pages

**File**: `src/app/inventory/page.tsx`

Use Tabs component with 3 tabs:

**Tab 1: Items**
- List all items
- Dialog for Add/Edit

**Tab 2: Movements**
- List movements with filters
- Dialog to add manual movement (ADJUSTMENT type)

**Tab 3: Stock Overview**
- Use `getStockLevels()` helper
- Show current stock, reorder level, status badge (Low/OK)

## Step 7: Production Pages

**File**: `src/app/production/page.tsx`

Use Tabs component with 2 tabs:

**Tab 1: Formulas**
- List formulas
- Dialog for Add/Edit formula
- Sub-table or expandable row showing ingredients

**Tab 2: Batches**
- List production batches
- Dialog for Add batch (select formula, date, shift)
- Dialog for Complete Batch:
  - Input actual quantity produced
  - Button "Complete" that calls server action
  - Server action creates batch_inputs, batch_outputs, and inventory_movements in a transaction

## Step 8: Sales Pages

**File**: `src/app/sales/page.tsx`

Use Tabs component with 2 tabs:

**Tab 1: Orders**
- List sales orders
- Dialog for Add/Edit order with order lines
- Button "Deliver" that creates inventory OUT movements

**Tab 2: Customers**
- List customers
- Dialog for Add/Edit

## Database Migration & Seed

```bash
# 1. Generate migrations
npm run db:generate

# 2. Apply migrations
npm run db:migrate

# 3. Seed data
npm run db:seed
```

## Key Implementation Notes

### Transactions

Use Drizzle transactions for:

**Complete Batch**:
```typescript
await db.transaction(async (tx) => {
  // 1. Update batch status
  // 2. Insert batch_inputs
  // 3. Insert batch_outputs
  // 4. Create inventory_movements OUT for each input
  // 5. Create inventory_movements IN for each output
});
```

**Deliver Sales Order**:
```typescript
await db.transaction(async (tx) => {
  // 1. Update order status to 'delivered'
  // 2. For each order line, create inventory_movement OUT
});
```

### Stock Calculation

Already implemented in `src/lib/stock.ts`:
- `getStockLevels()` - Get all items with current stock
- `getStockByItemId(id)` - Get stock for specific item

### Server Actions vs API Routes

You can use either approach:
- **Server Actions**: Simpler, define async functions in server components
- **API Routes**: Traditional REST endpoints in `app/api/`

Both work fine. Server Actions reduce boilerplate.

### Form Validation

Keep it simple:
- Use HTML5 required attributes
- Basic client-side validation
- Server-side validation in actions/routes

### Toast Notifications

Use the `useToast` hook from shadcn:

```typescript
const { toast } = useToast();

toast({
  title: "Success",
  description: "Item created successfully",
});

// Error
toast({
  title: "Error",
  description: "Failed to create item",
  variant: "destructive",
});
```

## Styling Guidelines

- Use blue primary color (already configured)
- Keep it minimal and clean
- Use Card components for sections
- Use Badge for status indicators
- Use Table for data lists
- Use Dialog for forms

## Next Steps

1. Start with layout and login page
2. Create dashboard
3. Add one module at a time (employees, then attendance, etc.)
4. Test each module before moving to next
5. Ensure transactions work for batch completion and sales delivery

## Quick Start Command Reference

```bash
npm install                 # Install dependencies
npm run db:generate        # Generate migrations
npm run db:migrate         # Run migrations
npm run db:seed            # Seed database
npm run dev                # Start dev server
```

## Environment Variables Reminder

Create `.env` file with:
- TURSO_DATABASE_URL
- TURSO_AUTH_TOKEN (DO NOT COMMIT)
- ADMIN_EMAIL
- ADMIN_PASSWORD

Good luck! The foundation is solid - now just build the UI pages following the patterns above.
