import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { productionBatches, formulas } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const batches = await db
      .select({
        id: productionBatches.id,
        batchNumber: productionBatches.batchNumber,
        formulaId: productionBatches.formulaId,
        formulaName: formulas.name,
        date: productionBatches.date,
        shift: productionBatches.shift,
        status: productionBatches.status,
        notes: productionBatches.notes,
        actualQtyKg: productionBatches.actualQtyKg,
      })
      .from(productionBatches)
      .leftJoin(formulas, eq(productionBatches.formulaId, formulas.id))
      .orderBy(desc(productionBatches.date));

    return NextResponse.json(batches);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch batches" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { formulaId, date, shift, notes } = body;

    // Generate batch number (simple format: BATCH-YYYYMMDD-XXX)
    const dateStr = date.replace(/-/g, "");
    const count = await db
      .select()
      .from(productionBatches)
      .where(eq(productionBatches.date, date));

    const batchNumber = `BATCH-${dateStr}-${String(count.length + 1).padStart(
      3,
      "0"
    )}`;

    const [newBatch] = await db
      .insert(productionBatches)
      .values({
        batchNumber,
        formulaId,
        date,
        shift,
        status: "pending",
        notes: notes || null,
        actualQtyKg: null,
      })
      .returning();

    return NextResponse.json(newBatch);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create batch" },
      { status: 500 }
    );
  }
}
