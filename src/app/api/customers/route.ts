import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers } from "@/db/schema";

export async function GET() {
  try {
    const allCustomers = await db.select().from(customers);
    return NextResponse.json(allCustomers);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone } = body;

    const [newCustomer] = await db
      .insert(customers)
      .values({ name, phone: phone || null })
      .returning();

    return NextResponse.json(newCustomer);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create customer" },
      { status: 500 }
    );
  }
}
