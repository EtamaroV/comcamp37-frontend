import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isMockMode } from "@/lib/mock-config";

let cachedSchools: string[] | null = null;

async function loadSchools(): Promise<string[]> {
    if (cachedSchools) return cachedSchools;
    const filePath = path.join(process.cwd(), "mock", "schools.json");
    const raw = await readFile(filePath, "utf-8");
    cachedSchools = JSON.parse(raw) as string[];
    return cachedSchools;
}

export async function GET(request: NextRequest) {
    if (!isMockMode) {
        return NextResponse.json(
            { message: "Not available outside mock mode" },
            { status: 404 }
        );
    }

    try {
        const schools = await loadSchools();
        const query = request.nextUrl.searchParams.get("q") || undefined;

        if (!query) {
            return NextResponse.json(schools.slice(0, 4));
        }

        const cleanQuery = query
            .replace(/^(โรงเรียน|รร\.?)/g, "")
            .trim()
            .toLowerCase();

        const filtered = schools
            .filter((name: string) => name.toLowerCase().includes(cleanQuery))
            .slice(0, 4);

        return NextResponse.json(filtered);
    } catch (error) {
        console.error("Mock /api/util/schools error:", error);
        return NextResponse.json(
            { message: "Failed to load mock schools" },
            { status: 500 }
        );
    }
}
