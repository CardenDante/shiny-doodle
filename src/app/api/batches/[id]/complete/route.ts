import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  productionBatches,
  formulaIngredients,
  batchInputs,
  batchOutputs,
  inventoryMovements,
  formulas,
} from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { actualQtyKg } = body;
    const batchId = parseInt(id);

    // Complete batch in a transaction
    const result = await db.transaction(async (tx) => {
      // 1. Get batch and formula details
      const [batch] = await tx
        .select()
        .from(productionBatches)
        .where(eq(productionBatches.id, batchId));

      if (!batch) {
        throw new Error("Batch not found");
      }

      const [formula] = await tx
        .select()
        .from(formulas)
        .where(eq(formulas.id, batch.formulaId));

      // 2. Get formula ingredients
      const ingredients = await tx
        .select()
        .from(formulaIngredients)
        .where(eq(formulaIngredients.formulaId, batch.formulaId));

      // 3. Update batch status
      await tx
        .update(productionBatches)
        .set({
          status: "completed",
          actualQtyKg,
        })
        .where(eq(productionBatches.id, batchId));

      // 4. Create batch inputs (raw materials used)
      for (const ingredient of ingredients) {
        await tx.insert(batchInputs).values({
          batchId,
          itemId: ingredient.rawItemId,
          quantity: ingredient.qtyPerBatchKg,
        });

        // Create inventory movement OUT for raw material
        await tx.insert(inventoryMovements).values({
          itemId: ingredient.rawItemId,
          type: "OUT",
          quantity: ingredient.qtyPerBatchKg,
          reason: `Used in batch ${batch.batchNumber}`,
          referenceType: "batch",
          referenceId: batchId,
        });
      }

      // 5. Create batch output (finished good produced)
      await tx.insert(batchOutputs).values({
        batchId,
        itemId: formula.targetItemId,
        quantity: actualQtyKg,
      });

      // Create inventory movement IN for finished good
      await tx.insert(inventoryMovements).values({
        itemId: formula.targetItemId,
        type: "IN",
        quantity: actualQtyKg,
        reason: `Produced from batch ${batch.batchNumber}`,
        referenceType: "batch",
        referenceId: batchId,
      });

      return { success: true };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Batch completion error:", error);
    return NextResponse.json(
      { error: "Failed to complete batch" },
      { status: 500 }
    );
  }
}
