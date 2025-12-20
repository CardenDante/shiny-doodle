import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  productionBatches,
  formulas,
  items,
  batchInputs,
  batchOutputs,
} from "@/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const status = searchParams.get("status");
    const formulaId = searchParams.get("formulaId");

    let conditions = [];

    if (startDate) {
      conditions.push(gte(productionBatches.date, startDate));
    }
    if (endDate) {
      conditions.push(lte(productionBatches.date, endDate));
    }
    if (status) {
      conditions.push(eq(productionBatches.status, status));
    }
    if (formulaId) {
      conditions.push(eq(productionBatches.formulaId, parseInt(formulaId)));
    }

    // Get production batches with formula details
    const batches = await db
      .select({
        id: productionBatches.id,
        batchNumber: productionBatches.batchNumber,
        date: productionBatches.date,
        shift: productionBatches.shift,
        status: productionBatches.status,
        actualQtyKg: productionBatches.actualQtyKg,
        notes: productionBatches.notes,
        formulaName: formulas.name,
        formulaCode: formulas.code,
        targetBatchSizeKg: formulas.targetBatchSizeKg,
      })
      .from(productionBatches)
      .leftJoin(formulas, eq(productionBatches.formulaId, formulas.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(productionBatches.date);

    // Get batch inputs and outputs for matching batches
    const batchIds = batches.map((b) => b.id);

    const inputs = batchIds.length > 0
      ? await db
          .select({
            batchId: batchInputs.batchId,
            itemName: items.name,
            quantity: batchInputs.quantity,
          })
          .from(batchInputs)
          .leftJoin(items, eq(batchInputs.itemId, items.id))
          .where(sql`${batchInputs.batchId} IN (${sql.join(batchIds.map(id => sql`${id}`), sql`, `)})`)
      : [];

    const outputs = batchIds.length > 0
      ? await db
          .select({
            batchId: batchOutputs.batchId,
            itemName: items.name,
            quantity: batchOutputs.quantity,
          })
          .from(batchOutputs)
          .leftJoin(items, eq(batchOutputs.itemId, items.id))
          .where(sql`${batchOutputs.batchId} IN (${sql.join(batchIds.map(id => sql`${id}`), sql`, `)})`)
      : [];

    // Group inputs and outputs by batch
    const batchesWithDetails = batches.map((batch) => ({
      ...batch,
      inputs: inputs.filter((input) => input.batchId === batch.id),
      outputs: outputs.filter((output) => output.batchId === batch.id),
    }));

    // Get summary statistics
    const summary = await db
      .select({
        totalBatches: sql<number>`count(*)`,
        completedBatches: sql<number>`sum(case when ${productionBatches.status} = 'completed' then 1 else 0 end)`,
        inProgressBatches: sql<number>`sum(case when ${productionBatches.status} = 'in_progress' then 1 else 0 end)`,
        pendingBatches: sql<number>`sum(case when ${productionBatches.status} = 'pending' then 1 else 0 end)`,
        totalProducedKg: sql<number>`sum(case when ${productionBatches.actualQtyKg} is not null then ${productionBatches.actualQtyKg} else 0 end)`,
      })
      .from(productionBatches)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    // Get production by formula
    const formulaSummary = await db
      .select({
        formulaName: formulas.name,
        formulaCode: formulas.code,
        totalBatches: sql<number>`count(*)`,
        totalProducedKg: sql<number>`sum(case when ${productionBatches.actualQtyKg} is not null then ${productionBatches.actualQtyKg} else 0 end)`,
      })
      .from(productionBatches)
      .leftJoin(formulas, eq(productionBatches.formulaId, formulas.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .groupBy(formulas.name, formulas.code)
      .orderBy(sql`sum(case when ${productionBatches.actualQtyKg} is not null then ${productionBatches.actualQtyKg} else 0 end) desc`);

    return NextResponse.json({
      batches: batchesWithDetails,
      summary: summary[0] || {
        totalBatches: 0,
        completedBatches: 0,
        inProgressBatches: 0,
        pendingBatches: 0,
        totalProducedKg: 0,
      },
      formulaSummary,
    });
  } catch (error) {
    console.error("Error fetching production report:", error);
    return NextResponse.json(
      { error: "Failed to fetch production report" },
      { status: 500 }
    );
  }
}
