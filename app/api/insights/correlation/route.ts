import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "public", "correlation_factors.json");
    const json = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return NextResponse.json(json);
  } catch (error: any) {
    console.error("Error loading correlation insights:", error);
    return NextResponse.json({ error: "Failed to load correlation insights" }, { status: 500 });
  }
}
