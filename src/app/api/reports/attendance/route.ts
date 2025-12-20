import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { attendance, employees } from "@/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const employeeId = searchParams.get("employeeId");

    let conditions = [];

    if (startDate) {
      conditions.push(gte(attendance.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(attendance.date, endDate));
    }
    if (employeeId) {
      conditions.push(eq(attendance.employeeId, parseInt(employeeId)));
    }

    // Get attendance records with employee details
    const records = await db
      .select({
        id: attendance.id,
        date: attendance.date,
        shift: attendance.shift,
        status: attendance.status,
        clockIn: attendance.clockIn,
        clockOut: attendance.clockOut,
        employeeId: attendance.employeeId,
        employeeName: employees.name,
        employeeRole: employees.role,
      })
      .from(attendance)
      .leftJoin(employees, eq(attendance.employeeId, employees.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(attendance.date, attendance.employeeId);

    // Get summary statistics
    const summary = await db
      .select({
        totalRecords: sql<number>`count(*)`,
        present: sql<number>`sum(case when ${attendance.status} = 'present' then 1 else 0 end)`,
        absent: sql<number>`sum(case when ${attendance.status} = 'absent' then 1 else 0 end)`,
        late: sql<number>`sum(case when ${attendance.status} = 'late' then 1 else 0 end)`,
      })
      .from(attendance)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    // Get per-employee summary
    const employeeSummary = await db
      .select({
        employeeId: attendance.employeeId,
        employeeName: employees.name,
        totalDays: sql<number>`count(*)`,
        presentDays: sql<number>`sum(case when ${attendance.status} = 'present' then 1 else 0 end)`,
        absentDays: sql<number>`sum(case when ${attendance.status} = 'absent' then 1 else 0 end)`,
        lateDays: sql<number>`sum(case when ${attendance.status} = 'late' then 1 else 0 end)`,
      })
      .from(attendance)
      .leftJoin(employees, eq(attendance.employeeId, employees.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(attendance.employeeId, employees.name);

    return NextResponse.json({
      records,
      summary: summary[0] || { totalRecords: 0, present: 0, absent: 0, late: 0 },
      employeeSummary,
    });
  } catch (error) {
    console.error("Error fetching attendance report:", error);
    return NextResponse.json(
      { error: "Failed to fetch attendance report" },
      { status: 500 }
    );
  }
}
