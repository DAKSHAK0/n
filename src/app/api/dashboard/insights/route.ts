import { NextResponse } from "next/server";

import { getDashboardInsights } from "@/lib/crm";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";

export async function GET() {
  try {
    const insights = await getDashboardInsights();

    return NextResponse.json({ insights });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}
