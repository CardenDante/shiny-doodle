import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// Employees
export const employees = sqliteTable("employees", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull(),
  status: text("status").notNull().default("active"), // active, inactive
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Attendance
export const attendance = sqliteTable("attendance", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  employeeId: integer("employee_id").notNull().references(() => employees.id),
  date: text("date").notNull(), // YYYY-MM-DD
  shift: text("shift").notNull(), // morning, afternoon, night
  status: text("status").notNull(), // present, absent, late
  clockIn: text("clock_in"), // HH:MM
  clockOut: text("clock_out"), // HH:MM
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Work Reports
export const workReports = sqliteTable("work_reports", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  employeeId: integer("employee_id").notNull().references(() => employees.id),
  date: text("date").notNull(),
  shift: text("shift").notNull(),
  batchId: integer("batch_id").references(() => productionBatches.id),
  task: text("task").notNull(),
  quantityHandled: real("quantity_handled"),
  notes: text("notes"),
  approved: integer("approved").notNull().default(0), // 0 = false, 1 = true
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Items (raw materials, finished goods, packaging)
export const items = sqliteTable("items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type").notNull(), // raw_material, finished_good, packaging
  unit: text("unit").notNull(), // kg, pieces, bags, etc.
  reorderLevel: real("reorder_level").notNull().default(0),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Inventory Movements
export const inventoryMovements = sqliteTable("inventory_movements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  itemId: integer("item_id").notNull().references(() => items.id),
  type: text("type").notNull(), // IN, OUT, ADJUSTMENT
  quantity: real("quantity").notNull(),
  reason: text("reason"),
  referenceType: text("reference_type"), // batch, sale, adjustment
  referenceId: integer("reference_id"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Production Formulas
export const formulas = sqliteTable("formulas", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  targetItemId: integer("target_item_id").notNull().references(() => items.id),
  targetBatchSizeKg: real("target_batch_size_kg").notNull(),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Formula Ingredients
export const formulaIngredients = sqliteTable("formula_ingredients", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  formulaId: integer("formula_id").notNull().references(() => formulas.id, { onDelete: "cascade" }),
  rawItemId: integer("raw_item_id").notNull().references(() => items.id),
  qtyPerBatchKg: real("qty_per_batch_kg").notNull(),
});

// Production Batches
export const productionBatches = sqliteTable("production_batches", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  batchNumber: text("batch_number").notNull().unique(),
  formulaId: integer("formula_id").notNull().references(() => formulas.id),
  date: text("date").notNull(),
  shift: text("shift").notNull(),
  status: text("status").notNull().default("pending"), // pending, in_progress, completed
  notes: text("notes"),
  actualQtyKg: real("actual_qty_kg"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Batch Inputs (raw materials used)
export const batchInputs = sqliteTable("batch_inputs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  batchId: integer("batch_id").notNull().references(() => productionBatches.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull().references(() => items.id),
  quantity: real("quantity").notNull(),
});

// Batch Outputs (finished goods produced)
export const batchOutputs = sqliteTable("batch_outputs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  batchId: integer("batch_id").notNull().references(() => productionBatches.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull().references(() => items.id),
  quantity: real("quantity").notNull(),
});

// Customers
export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Sales Orders
export const salesOrders = sqliteTable("sales_orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customerId: integer("customer_id").notNull().references(() => customers.id),
  date: text("date").notNull(),
  status: text("status").notNull().default("pending"), // pending, confirmed, delivered
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Sales Order Lines
export const salesOrderLines = sqliteTable("sales_order_lines", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id").notNull().references(() => salesOrders.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull().references(() => items.id),
  quantity: real("quantity").notNull(),
  unitPrice: real("unit_price").notNull(),
  batchId: integer("batch_id").references(() => productionBatches.id),
});
