import { config } from "dotenv";
config();

import { db } from "./index";
import * as schema from "./schema";

async function main() {
  console.log("Seeding database...");

  // Seed Employees
  const employeeIds = await db
    .insert(schema.employees)
    .values([
      { name: "Juan Dela Cruz", role: "Production Manager", status: "active" },
      { name: "Maria Santos", role: "Machine Operator", status: "active" },
      { name: "Pedro Reyes", role: "Warehouse Staff", status: "active" },
      { name: "Ana Garcia", role: "Quality Control", status: "active" },
    ])
    .returning({ id: schema.employees.id });

  console.log(`✓ Created ${employeeIds.length} employees`);

  // Seed Items
  const rawMaterials = await db
    .insert(schema.items)
    .values([
      { name: "Corn", type: "raw_material", unit: "kg", reorderLevel: 500 },
      { name: "Soybean Meal", type: "raw_material", unit: "kg", reorderLevel: 300 },
      { name: "Fish Meal", type: "raw_material", unit: "kg", reorderLevel: 200 },
      { name: "Vitamins Mix", type: "raw_material", unit: "kg", reorderLevel: 50 },
      { name: "Limestone", type: "raw_material", unit: "kg", reorderLevel: 100 },
    ])
    .returning({ id: schema.items.id });

  const finishedGoods = await db
    .insert(schema.items)
    .values([
      { name: "Broiler Starter Feed", type: "finished_good", unit: "kg", reorderLevel: 100 },
      { name: "Layer Pellets", type: "finished_good", unit: "kg", reorderLevel: 150 },
      { name: "Hog Grower Feed", type: "finished_good", unit: "kg", reorderLevel: 200 },
    ])
    .returning({ id: schema.items.id });

  const packaging = await db
    .insert(schema.items)
    .values([
      { name: "25kg Feed Bags", type: "packaging", unit: "pieces", reorderLevel: 500 },
    ])
    .returning({ id: schema.items.id });

  console.log(`✓ Created ${rawMaterials.length + finishedGoods.length + packaging.length} items`);

  // Seed initial inventory
  await db.insert(schema.inventoryMovements).values([
    { itemId: rawMaterials[0].id, type: "IN", quantity: 1000, reason: "Initial stock" },
    { itemId: rawMaterials[1].id, type: "IN", quantity: 600, reason: "Initial stock" },
    { itemId: rawMaterials[2].id, type: "IN", quantity: 400, reason: "Initial stock" },
    { itemId: rawMaterials[3].id, type: "IN", quantity: 100, reason: "Initial stock" },
    { itemId: rawMaterials[4].id, type: "IN", quantity: 300, reason: "Initial stock" },
    { itemId: packaging[0].id, type: "IN", quantity: 1000, reason: "Initial stock" },
  ]);

  console.log("✓ Created initial inventory movements");

  // Seed Formula
  const formula = await db
    .insert(schema.formulas)
    .values({
      name: "Broiler Starter Mix",
      code: "BSM-001",
      targetItemId: finishedGoods[0].id,
      targetBatchSizeKg: 100,
    })
    .returning({ id: schema.formulas.id });

  // Seed Formula Ingredients
  await db.insert(schema.formulaIngredients).values([
    { formulaId: formula[0].id, rawItemId: rawMaterials[0].id, qtyPerBatchKg: 50 }, // Corn
    { formulaId: formula[0].id, rawItemId: rawMaterials[1].id, qtyPerBatchKg: 30 }, // Soybean
    { formulaId: formula[0].id, rawItemId: rawMaterials[2].id, qtyPerBatchKg: 15 }, // Fish meal
    { formulaId: formula[0].id, rawItemId: rawMaterials[3].id, qtyPerBatchKg: 3 }, // Vitamins
    { formulaId: formula[0].id, rawItemId: rawMaterials[4].id, qtyPerBatchKg: 2 }, // Limestone
  ]);

  console.log("✓ Created formula with ingredients");

  // Seed Customers
  await db.insert(schema.customers).values([
    { name: "Green Valley Farms", phone: "+63 917 123 4567" },
    { name: "Sunrise Poultry", phone: "+63 918 234 5678" },
    { name: "Happy Hogs Farm", phone: "+63 919 345 6789" },
  ]);

  console.log("✓ Created customers");

  console.log("\n✅ Seeding completed successfully!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seeding failed!");
  console.error(err);
  process.exit(1);
});
