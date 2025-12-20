import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { inventoryMovements, items } from "@/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { getStockLevels } from "@/lib/stock";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const itemId = searchParams.get("itemId");
    const type = searchParams.get("type");

    let conditions = [];

    if (startDate) {
      conditions.push(gte(inventoryMovements.createdAt, startDate));
    }
    if (endDate) {
      conditions.push(lte(inventoryMovements.createdAt, endDate));
    }
    if (itemId) {
      conditions.push(eq(inventoryMovements.itemId, parseInt(itemId)));
    }
    if (type) {
      conditions.push(eq(inventoryMovements.type, type));
    }

    // Get inventory movements with item details
    const movements = await db
      .select({
        id: inventoryMovements.id,
        itemName: items.name,
        itemType: items.type,
        type: inventoryMovements.type,
        quantity: inventoryMovements.quantity,
        reason: inventoryMovements.reason,
        referenceType: inventoryMovements.referenceType,
        referenceId: inventoryMovements.referenceId,
        createdAt: inventoryMovements.createdAt,
      })
      .from(inventoryMovements)
      .leftJoin(items, eq(inventoryMovements.itemId, items.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(inventoryMovements.createdAt);

    // Get summary statistics
    const summary = await db
      .select({
        totalMovements: sql<number>`count(*)`,
        totalIn: sql<number>`sum(case when ${inventoryMovements.type} = 'IN' then ${inventoryMovements.quantity} else 0 end)`,
        totalOut: sql<number>`sum(case when ${inventoryMovements.type} = 'OUT' then ${inventoryMovements.quantity} else 0 end)`,
        totalAdjustments: sql<number>`sum(case when ${inventoryMovements.type} = 'ADJUSTMENT' then abs(${inventoryMovements.quantity}) else 0 end)`,
      })
      .from(inventoryMovements)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    // Get current stock levels
    const stockLevels = await getStockLevels();

    // Get movement summary by item
    const itemSummary = await db
      .select({
        itemName: items.name,
        itemType: items.type,
        unit: items.unit,
        totalIn: sql<number>`sum(case when ${inventoryMovements.type} = 'IN' then ${inventoryMovements.quantity} else 0 end)`,
        totalOut: sql<number>`sum(case when ${inventoryMovements.type} = 'OUT' then ${inventoryMovements.quantity} else 0 end)`,
        netMovement: sql<number>`sum(case when ${inventoryMovements.type} = 'IN' then ${inventoryMovements.quantity} when ${inventoryMovements.type} = 'OUT' then -${inventoryMovements.quantity} else ${inventoryMovements.quantity} end)`,
      })
      .from(inventoryMovements)
      .leftJoin(items, eq(inventoryMovements.itemId, items.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(items.name, items.type, items.unit);

    return NextResponse.json({
      movements,
      summary: summary[0] || {
        totalMovements: 0,
        totalIn: 0,
        totalOut: 0,
        totalAdjustments: 0,
      },
      stockLevels,
      itemSummary,
    });
  } catch (error) {
    console.error("Error fetching inventory report:", error);
    return NextResponse.json(
      { error: "Failed to fetch inventory report" },
      { status: 500 }
    );
  }
}
