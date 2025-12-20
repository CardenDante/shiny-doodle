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
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Overview of today's operations</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Today</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.employeesPresent}/{stats.totalEmployees}
            </div>
            <p className="text-xs text-muted-foreground">employees present</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Production Batches</CardTitle>
            <Factory className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.batchesToday}</div>
            <p className="text-xs text-muted-foreground">batches today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sales Orders</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.salesToday}</div>
            <p className="text-xs text-muted-foreground">orders today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lowStock.length}</div>
            <p className="text-xs text-muted-foreground">items need reorder</p>
          </CardContent>
        </Card>
      </div>

      {stats.lowStock.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Low Stock Items</CardTitle>
            <CardDescription>Items below reorder level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.lowStock.map((item) => (
                <div key={item.itemId} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium">{item.itemName}</p>
                    <p className="text-sm text-muted-foreground">
                      Type: {item.itemType.replace("_", " ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">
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
