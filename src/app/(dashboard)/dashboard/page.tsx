import { db } from "@/db";
import { attendance, productionBatches, salesOrders, employees, customers, items, salesOrderLines, formulas } from "@/db/schema";
import { eq, and, sql, desc, gte } from "drizzle-orm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getStockLevels } from "@/lib/stock";
import { getCurrentDate } from "@/lib/utils";
import { Users, Factory, TrendingDown, DollarSign, Package, Clock, CheckCircle2, AlertCircle, TrendingUp } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getDashboardStats() {
  const today = getCurrentDate();

  // Count employees present today
  const presentToday = await db
    .select({ count: sql<number>`count(*)` })
    .from(attendance)
    .where(and(eq(attendance.date, today), eq(attendance.status, "present")));

  // Count batches today
  const batchesToday = await db
    .select({ count: sql<number>`count(*)` })
    .from(productionBatches)
    .where(eq(productionBatches.date, today));

  // Count sales orders today
  const salesToday = await db
    .select({ count: sql<number>`count(*)` })
    .from(salesOrders)
    .where(eq(salesOrders.date, today));

  // Get total employees
  const totalEmployees = await db
    .select({ count: sql<number>`count(*)` })
    .from(employees)
    .where(eq(employees.status, "active"));

  // Get low stock items
  const stock = await getStockLevels();
  const lowStock = stock.filter((item) => item.isLow);

  // Get pending orders (not delivered)
  const pendingOrders = await db
    .select({
      id: salesOrders.id,
      date: salesOrders.date,
      status: salesOrders.status,
      customerName: customers.name,
    })
    .from(salesOrders)
    .innerJoin(customers, eq(salesOrders.customerId, customers.id))
    .where(eq(salesOrders.status, "pending"))
    .orderBy(desc(salesOrders.createdAt))
    .limit(5);

  // Get recent batches
  const recentBatches = await db
    .select({
      id: productionBatches.id,
      batchNumber: productionBatches.batchNumber,
      date: productionBatches.date,
      status: productionBatches.status,
      formulaName: formulas.name,
    })
    .from(productionBatches)
    .innerJoin(formulas, eq(productionBatches.formulaId, formulas.id))
    .orderBy(desc(productionBatches.createdAt))
    .limit(5);

  // Count in-progress batches
  const inProgressBatches = await db
    .select({ count: sql<number>`count(*)` })
    .from(productionBatches)
    .where(eq(productionBatches.status, "in_progress"));

  // Count pending sales orders
  const pendingOrdersCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(salesOrders)
    .where(eq(salesOrders.status, "pending"));

  return {
    employeesPresent: presentToday[0]?.count || 0,
    totalEmployees: totalEmployees[0]?.count || 0,
    batchesToday: batchesToday[0]?.count || 0,
    salesToday: salesToday[0]?.count || 0,
    lowStock,
    pendingOrders,
    recentBatches,
    inProgressBatches: inProgressBatches[0]?.count || 0,
    pendingOrdersCount: pendingOrdersCount[0]?.count || 0,
  };
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6 w-full max-w-full">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm md:text-base text-gray-600">Overview of today's operations</p>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 w-full">
        <Card className="border-blue-200 shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-blue-50 to-white">
            <CardTitle className="text-sm font-medium text-blue-900">Attendance Today</CardTitle>
            <Users className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-2xl md:text-3xl font-bold text-blue-600">
              {stats.employeesPresent}/{stats.totalEmployees}
            </div>
            <p className="text-xs text-gray-600 mt-1">employees present</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-blue-50 to-white">
            <CardTitle className="text-sm font-medium text-blue-900">Production Batches</CardTitle>
            <Factory className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-2xl md:text-3xl font-bold text-blue-600">{stats.batchesToday}</div>
            <p className="text-xs text-gray-600 mt-1">batches today</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-blue-50 to-white">
            <CardTitle className="text-sm font-medium text-blue-900">Sales Orders</CardTitle>
            <DollarSign className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-2xl md:text-3xl font-bold text-blue-600">{stats.salesToday}</div>
            <p className="text-xs text-gray-600 mt-1">orders today</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200 shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-gradient-to-r from-blue-50 to-white">
            <CardTitle className="text-sm font-medium text-blue-900">Low Stock Alerts</CardTitle>
            <TrendingDown className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent className="pt-4">
            <div className="text-2xl md:text-3xl font-bold text-blue-600">{stats.lowStock.length}</div>
            <p className="text-xs text-gray-600 mt-1">items need reorder</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 w-full">
        {/* Pending Orders */}
        {stats.pendingOrdersCount > 0 && (
          <Card className="border-blue-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gray-900 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-orange-600" />
                    Pending Orders
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    {stats.pendingOrdersCount} order{stats.pendingOrdersCount !== 1 ? 's' : ''} awaiting delivery
                  </CardDescription>
                </div>
                <Link href="/sales" className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                  View All →
                </Link>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                {stats.pendingOrders.map((order) => (
                  <div key={order.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-blue-100 pb-3 last:border-0 gap-2">
                    <div>
                      <p className="font-medium text-gray-900">{order.customerName}</p>
                      <p className="text-sm text-gray-600">
                        Order Date: {new Date(order.date).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="secondary" className="w-fit">
                      {order.status}
                    </Badge>
                  </div>
                ))}
                {stats.pendingOrders.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No pending orders</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* In Progress Batches */}
        {stats.inProgressBatches > 0 && (
          <Card className="border-blue-200 shadow-md">
            <CardHeader className="bg-gradient-to-r from-yellow-50 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gray-900 flex items-center gap-2">
                    <Factory className="h-5 w-5 text-yellow-600" />
                    In Progress Batches
                  </CardTitle>
                  <CardDescription className="text-gray-600">
                    {stats.inProgressBatches} batch{stats.inProgressBatches !== 1 ? 'es' : ''} currently being produced
                  </CardDescription>
                </div>
                <Link href="/production" className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                  View All →
                </Link>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                {stats.recentBatches
                  .filter((batch) => batch.status === "in_progress")
                  .map((batch) => (
                    <div key={batch.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-blue-100 pb-3 last:border-0 gap-2">
                      <div>
                        <p className="font-medium text-gray-900">{batch.batchNumber}</p>
                        <p className="text-sm text-gray-600">{batch.formulaName}</p>
                      </div>
                      <Badge className="w-fit bg-yellow-500 hover:bg-yellow-600">
                        In Progress
                      </Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Production Activity */}
      <Card className="border-blue-200 shadow-md">
        <CardHeader className="bg-gradient-to-r from-green-50 to-white">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-gray-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                Recent Production Activity
              </CardTitle>
              <CardDescription className="text-gray-600">Latest production batches</CardDescription>
            </div>
            <Link href="/production" className="text-xs text-blue-600 hover:text-blue-800 font-medium">
              View All →
            </Link>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-3">
            {stats.recentBatches.map((batch) => (
              <div key={batch.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-blue-100 pb-3 last:border-0 gap-2">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{batch.batchNumber}</p>
                  <p className="text-sm text-gray-600">{batch.formulaName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(batch.date).toLocaleDateString()}
                  </p>
                </div>
                <Badge
                  variant={
                    batch.status === "completed" ? "default" :
                    batch.status === "in_progress" ? "secondary" :
                    "outline"
                  }
                  className={
                    batch.status === "completed" ? "bg-green-500 hover:bg-green-600" :
                    batch.status === "in_progress" ? "bg-yellow-500 hover:bg-yellow-600" :
                    ""
                  }
                >
                  {batch.status === "in_progress" ? "In Progress" : batch.status}
                </Badge>
              </div>
            ))}
            {stats.recentBatches.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">No recent batches</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Low Stock Items */}
      {stats.lowStock.length > 0 && (
        <Card className="border-blue-200 shadow-md">
          <CardHeader className="bg-gradient-to-r from-red-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-gray-900 flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  Low Stock Items
                </CardTitle>
                <CardDescription className="text-gray-600">Items below reorder level</CardDescription>
              </div>
              <Link href="/inventory" className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                View All →
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-3">
              {stats.lowStock.map((item) => (
                <div key={item.itemId} className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-blue-100 pb-3 last:border-0 gap-2">
                  <div>
                    <p className="font-medium text-gray-900">{item.itemName}</p>
                    <p className="text-sm text-gray-600">
                      Type: {item.itemType.replace("_", " ")}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-medium text-gray-900">
                      {item.totalQuantity} {item.unit}
                    </p>
                    <Badge variant="destructive" className="mt-1">
                      Reorder at: {item.reorderLevel}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
