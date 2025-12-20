import { NextResponse } from "next/server";
import { getStockLevels } from "@/lib/stock";

export async function GET() {
  try {
    const stock = await getStockLevels();
    return NextResponse.json(stock);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch stock levels" },
      { status: 500 }
    );
  }
}
