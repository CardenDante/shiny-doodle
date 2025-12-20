import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { formulas, formulaIngredients, items } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const allFormulas = await db
      .select({
        id: formulas.id,
        name: formulas.name,
        code: formulas.code,
        targetItemId: formulas.targetItemId,
        targetItemName: items.name,
        targetBatchSizeKg: formulas.targetBatchSizeKg,
      })
      .from(formulas)
      .leftJoin(items, eq(formulas.targetItemId, items.id));

    // Fetch ingredients for each formula
    const formulasWithIngredients = await Promise.all(
      allFormulas.map(async (formula) => {
        const ingredients = await db
          .select({
            id: formulaIngredients.id,
            rawItemId: formulaIngredients.rawItemId,
            rawItemName: items.name,
            qtyPerBatchKg: formulaIngredients.qtyPerBatchKg,
          })
          .from(formulaIngredients)
          .leftJoin(items, eq(formulaIngredients.rawItemId, items.id))
          .where(eq(formulaIngredients.formulaId, formula.id));

        return { ...formula, ingredients };
      })
    );

    return NextResponse.json(formulasWithIngredients);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch formulas" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, code, targetItemId, targetBatchSizeKg, ingredients } = body;

    // Create formula and ingredients in a transaction
    const result = await db.transaction(async (tx) => {
      const [newFormula] = await tx
        .insert(formulas)
        .values({
          name,
          code,
          targetItemId,
          targetBatchSizeKg,
        })
        .returning();

      if (ingredients && ingredients.length > 0) {
        await tx.insert(formulaIngredients).values(
          ingredients.map((ing: any) => ({
            formulaId: newFormula.id,
            rawItemId: ing.rawItemId,
            qtyPerBatchKg: ing.qtyPerBatchKg,
          }))
        );
      }

      return newFormula;
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create formula" },
      { status: 500 }
    );
  }
}
