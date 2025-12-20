import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { attendance } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { employeeId, date, shift, status, clockIn, clockOut } = body;

    const [updated] = await db
      .update(attendance)
      .set({
        employeeId,
        date,
        shift,
        status,
        clockIn: clockIn || null,
        clockOut: clockOut || null,
      })
      .where(eq(attendance.id, parseInt(id)))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update attendance" }, { status: 500 });
  }
}
