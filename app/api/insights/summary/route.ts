import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "public", "insight_summary.txt");
    const text = fs.readFileSync(filePath, "utf8");
    return new NextResponse(text, { status: 200 });
  } catch (error: any) {
    console.error("Error loading summary:", error);
    return NextResponse.json({ error: "Failed to load summary" }, { status: 500 });
  }
}
