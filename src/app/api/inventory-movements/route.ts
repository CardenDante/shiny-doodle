import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { inventoryMovements, items } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const movements = await db
      .select({
        id: inventoryMovements.id,
        itemId: inventoryMovements.itemId,
        itemName: items.name,
        type: inventoryMovements.type,
        quantity: inventoryMovements.quantity,
        reason: inventoryMovements.reason,
        createdAt: inventoryMovements.createdAt,
      })
      .from(inventoryMovements)
      .leftJoin(items, eq(inventoryMovements.itemId, items.id))
      .orderBy(desc(inventoryMovements.createdAt))
      .limit(100);

    return NextResponse.json(movements);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch movements" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { itemId, type, quantity, reason } = body;

    const [newMovement] = await db
      .insert(inventoryMovements)
      .values({
        itemId,
        type,
        quantity,
        reason: reason || null,
        referenceType: null,
        referenceId: null,
      })
      .returning();

    return NextResponse.json(newMovement);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create movement" },
      { status: 500 }
    );
  }
}
