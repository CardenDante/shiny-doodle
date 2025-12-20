import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { salesOrders, salesOrderLines, inventoryMovements } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = parseInt(id);

    // Deliver order in a transaction
    const result = await db.transaction(async (tx) => {
      // 1. Get order lines
      const lines = await tx
        .select()
        .from(salesOrderLines)
        .where(eq(salesOrderLines.orderId, orderId));

      // 2. Update order status
      await tx
        .update(salesOrders)
        .set({ status: "delivered" })
        .where(eq(salesOrders.id, orderId));

      // 3. Create inventory movements OUT for each line
      for (const line of lines) {
        await tx.insert(inventoryMovements).values({
          itemId: line.itemId,
          type: "OUT",
          quantity: line.quantity,
          reason: `Sold via order #${orderId}`,
          referenceType: "sale",
          referenceId: orderId,
        });
      }

      return { success: true };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Order delivery error:", error);
    return NextResponse.json(
      { error: "Failed to deliver order" },
      { status: 500 }
    );
  }
}
