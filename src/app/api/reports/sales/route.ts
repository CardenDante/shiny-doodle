import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { salesOrders, salesOrderLines, customers, items } from "@/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const status = searchParams.get("status");
    const customerId = searchParams.get("customerId");

    let conditions = [];

    if (startDate) {
      conditions.push(gte(salesOrders.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(salesOrders.date, endDate));
    }
    if (status) {
      conditions.push(eq(salesOrders.status, status));
    }
    if (customerId) {
      conditions.push(eq(salesOrders.customerId, parseInt(customerId)));
    }

    // Get sales orders with customer details
    const orders = await db
      .select({
        id: salesOrders.id,
        date: salesOrders.date,
        status: salesOrders.status,
        customerId: salesOrders.customerId,
        customerName: customers.name,
        customerPhone: customers.phone,
      })
      .from(salesOrders)
      .leftJoin(customers, eq(salesOrders.customerId, customers.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(salesOrders.date);

    // Get order lines for matching orders
    const orderIds = orders.map((o) => o.id);
    const lines = orderIds.length > 0
      ? await db
          .select({
            orderId: salesOrderLines.orderId,
            itemName: items.name,
            quantity: salesOrderLines.quantity,
            unitPrice: salesOrderLines.unitPrice,
            total: sql<number>`${salesOrderLines.quantity} * ${salesOrderLines.unitPrice}`,
          })
          .from(salesOrderLines)
          .leftJoin(items, eq(salesOrderLines.itemId, items.id))
          .where(sql`${salesOrderLines.orderId} IN (${sql.join(orderIds.map(id => sql`${id}`), sql`, `)})`)
      : [];

    // Group lines by order
    const ordersWithLines = orders.map((order) => ({
      ...order,
      lines: lines.filter((line) => line.orderId === order.id),
      total: lines
        .filter((line) => line.orderId === order.id)
        .reduce((sum, line) => sum + Number(line.total), 0),
    }));

    // Get summary statistics
    const summary = await db
      .select({
        totalOrders: sql<number>`count(distinct ${salesOrders.id})`,
        totalRevenue: sql<number>`sum(${salesOrderLines.quantity} * ${salesOrderLines.unitPrice})`,
        pendingOrders: sql<number>`sum(case when ${salesOrders.status} = 'pending' then 1 else 0 end)`,
        confirmedOrders: sql<number>`sum(case when ${salesOrders.status} = 'confirmed' then 1 else 0 end)`,
        deliveredOrders: sql<number>`sum(case when ${salesOrders.status} = 'delivered' then 1 else 0 end)`,
      })
      .from(salesOrders)
      .leftJoin(salesOrderLines, eq(salesOrders.id, salesOrderLines.orderId))
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    // Get top products
    const topProducts = await db
      .select({
        itemName: items.name,
        totalQuantity: sql<number>`sum(${salesOrderLines.quantity})`,
        totalRevenue: sql<number>`sum(${salesOrderLines.quantity} * ${salesOrderLines.unitPrice})`,
      })
      .from(salesOrderLines)
      .leftJoin(items, eq(salesOrderLines.itemId, items.id))
      .leftJoin(salesOrders, eq(salesOrderLines.orderId, salesOrders.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(items.name)
      .orderBy(sql`sum(${salesOrderLines.quantity} * ${salesOrderLines.unitPrice}) desc`)
      .limit(10);

    return NextResponse.json({
      orders: ordersWithLines,
      summary: summary[0] || {
        totalOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        confirmedOrders: 0,
        deliveredOrders: 0,
      },
      topProducts,
    });
  } catch (error) {
    console.error("Error fetching sales report:", error);
    return NextResponse.json(
      { error: "Failed to fetch sales report" },
      { status: 500 }
    );
  }
}
