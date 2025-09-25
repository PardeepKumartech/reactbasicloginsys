import { NextResponse } from "next/server";

export async function GET() {
  const transactions = [
    { id: 1, date: "2025-09-20", amount: 120.5, status: "Completed" },
    { id: 2, date: "2025-09-21", amount: 89.99, status: "Pending" },
    { id: 3, date: "2025-09-22", amount: 250.0, status: "Failed" },
    { id: 4, date: "2025-09-23", amount: 45.75, status: "Completed" },
  ];

  return NextResponse.json(transactions);
}