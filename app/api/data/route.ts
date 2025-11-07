import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import Papa from "papaparse";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "public", "analysis_ready_dataset.csv");
    const csvFile = fs.readFileSync(filePath, "utf8");

    const parsed = Papa.parse(csvFile, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
    });

    return NextResponse.json(parsed.data);
  } catch (error: any) {
    console.error("Error reading CSV:", error);
    return NextResponse.json({ error: "Failed to load data" }, { status: 500 });
  }
}
