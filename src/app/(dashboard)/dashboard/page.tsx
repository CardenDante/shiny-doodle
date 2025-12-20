import { db } from "@/db";
import { attendance, productionBatches, salesOrders, employees } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getStockLevels } from "@/lib/stock";
import { getCurrentDate } from "@/lib/utils";
import { Users, ClipboardCheck, Factory, TrendingDown, DollarSign } from "lucide-react";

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

  return {
    employeesPresent: presentToday[0]?.count || 0,
    totalEmployees: totalEmployees[0]?.count || 0,
    batchesToday: batchesToday[0]?.count || 0,
    salesToday: salesToday[0]?.count || 0,
    lowStock,
  };
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm md:text-base text-gray-600">Overview of today's operations</p>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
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

      {stats.lowStock.length > 0 && (
        <Card className="border-blue-200 shadow-md">
          <CardHeader className="bg-gradient-to-r from-red-50 to-white">
            <CardTitle className="text-gray-900">Low Stock Items</CardTitle>
            <CardDescription className="text-gray-600">Items below reorder level</CardDescription>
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
