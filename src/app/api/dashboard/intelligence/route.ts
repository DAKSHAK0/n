import { NextResponse } from "next/server";

import { getDashboardIntelligence } from "@/lib/crm";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";

export async function GET() {
  try {
    const dashboard = await getDashboardIntelligence();

    return NextResponse.json({ dashboard });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}
