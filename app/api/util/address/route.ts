import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isMockMode } from "@/lib/mock-config";

interface RawGeography {
    postalCode: number;
    provinceNameTh: string;
    districtNameTh: string;
    subdistrictNameTh: string;
}

let cachedGeography: RawGeography[] | null = null;

async function loadGeography(): Promise<RawGeography[]> {
    if (cachedGeography) return cachedGeography;
    const filePath = path.join(process.cwd(), "mock", "geography.json");
    const raw = await readFile(filePath, "utf-8");
    cachedGeography = JSON.parse(raw) as RawGeography[];
    return cachedGeography;
}

function addressResFormat(items: RawGeography[]) {
    return items.map((g) => ({
        postal: g.postalCode,
        province: g.provinceNameTh,
        district: g.districtNameTh,
        subdistrict: g.subdistrictNameTh,
    }));
}

export async function GET(request: NextRequest) {
    if (!isMockMode) {
        return NextResponse.json(
            { message: "Not available outside mock mode" },
            { status: 404 }
        );
    }

    try {
        const geography = await loadGeography();
        const postal = request.nextUrl.searchParams.get("postal") || undefined;

        if (!postal) {
            return NextResponse.json(addressResFormat(geography.slice(0, 4)));
        }

        const cleanQuery = postal
            .replace(/^(โรงเรียน|รร\.?)/g, "")
            .trim()
            .toLowerCase();

        const filtered = geography.filter((geo) =>
            geo.postalCode.toString().includes(cleanQuery)
        );

        return NextResponse.json(addressResFormat(filtered));
    } catch (error) {
        console.error("Mock /api/util/address error:", error);
        return NextResponse.json(
            { message: "Failed to load mock geography" },
            { status: 500 }
        );
    }
}
