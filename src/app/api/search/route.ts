import { NextRequest, NextResponse } from "next/server";

import { listPeople } from "@/lib/crm";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("query") ?? "";
    const people = await listPeople(query);

    return NextResponse.json({
      query,
      totalMatches: people.length,
      people,
    });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}
