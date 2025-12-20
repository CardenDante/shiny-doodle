import { db } from "@/db";
import { inventoryMovements, items } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function getStockLevels() {
  const stock = await db
    .select({
      itemId: inventoryMovements.itemId,
      itemName: items.name,
      itemType: items.type,
      unit: items.unit,
      reorderLevel: items.reorderLevel,
      totalQuantity: sql<number>`SUM(
        CASE
          WHEN ${inventoryMovements.type} = 'IN' THEN ${inventoryMovements.quantity}
          WHEN ${inventoryMovements.type} = 'OUT' THEN -${inventoryMovements.quantity}
          ELSE ${inventoryMovements.quantity}
        END
      )`.as("total_quantity"),
    })
    .from(inventoryMovements)
    .innerJoin(items, eq(inventoryMovements.itemId, items.id))
    .groupBy(inventoryMovements.itemId, items.name, items.type, items.unit, items.reorderLevel);

  return stock.map((s) => ({
    ...s,
    totalQuantity: s.totalQuantity || 0,
    isLow: (s.totalQuantity || 0) <= s.reorderLevel,
  }));
}

export async function getStockByItemId(itemId: number) {
  const result = await db
    .select({
      totalQuantity: sql<number>`SUM(
        CASE
          WHEN ${inventoryMovements.type} = 'IN' THEN ${inventoryMovements.quantity}
          WHEN ${inventoryMovements.type} = 'OUT' THEN -${inventoryMovements.quantity}
          ELSE ${inventoryMovements.quantity}
        END
      )`,
    })
    .from(inventoryMovements)
    .where(eq(inventoryMovements.itemId, itemId));

  return result[0]?.totalQuantity || 0;
}
