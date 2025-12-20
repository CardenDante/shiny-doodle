import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { attendance, employees } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get("date");

    let query = db
      .select({
        id: attendance.id,
        employeeId: attendance.employeeId,
        employeeName: employees.name,
        date: attendance.date,
        shift: attendance.shift,
        status: attendance.status,
        clockIn: attendance.clockIn,
        clockOut: attendance.clockOut,
      })
      .from(attendance)
      .leftJoin(employees, eq(attendance.employeeId, employees.id));

    if (date) {
      query = query.where(eq(attendance.date, date)) as typeof query;
    }

    const records = await query;
    return NextResponse.json(records);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { employeeId, date, shift, status, clockIn, clockOut } = body;

    const [newRecord] = await db
      .insert(attendance)
      .values({
        employeeId,
        date,
        shift,
        status,
        clockIn: clockIn || null,
        clockOut: clockOut || null,
      })
      .returning();

    return NextResponse.json(newRecord);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create attendance" }, { status: 500 });
  }
}
