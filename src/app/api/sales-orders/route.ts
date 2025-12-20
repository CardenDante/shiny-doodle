import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { salesOrders, salesOrderLines, customers } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";

export async function GET() {
  try {
    const orders = await db
      .select({
        id: salesOrders.id,
        customerId: salesOrders.customerId,
        customerName: customers.name,
        date: salesOrders.date,
        status: salesOrders.status,
      })
      .from(salesOrders)
      .leftJoin(customers, eq(salesOrders.customerId, customers.id))
      .orderBy(desc(salesOrders.date));

    // Calculate totals for each order
    const ordersWithTotals = await Promise.all(
      orders.map(async (order) => {
        const lines = await db
          .select({
            total: sql<number>`SUM(${salesOrderLines.quantity} * ${salesOrderLines.unitPrice})`,
          })
          .from(salesOrderLines)
          .where(eq(salesOrderLines.orderId, order.id));

        return {
          ...order,
          total: lines[0]?.total || 0,
        };
      })
    );

    return NextResponse.json(ordersWithTotals);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerId, date, lines } = body;

    // Create order and lines in a transaction
    const result = await db.transaction(async (tx) => {
      const [newOrder] = await tx
        .insert(salesOrders)
        .values({
          customerId,
          date,
          status: "pending",
        })
        .returning();

      if (lines && lines.length > 0) {
        await tx.insert(salesOrderLines).values(
          lines.map((line: any) => ({
            orderId: newOrder.id,
            itemId: line.itemId,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            batchId: null,
          }))
        );
      }

      return newOrder;
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
