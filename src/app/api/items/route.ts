import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { items } from "@/db/schema";

export async function GET() {
  try {
    const allItems = await db.select().from(items);
    return NextResponse.json(allItems);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch items" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, type, unit, reorderLevel } = body;

    const [newItem] = await db
      .insert(items)
      .values({ name, type, unit, reorderLevel })
      .returning();

    return NextResponse.json(newItem);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create item" }, { status: 500 });
  }
}
