import { NextResponse } from "next/server";

import { getPersonIntelligence } from "@/lib/crm";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const intelligence = await getPersonIntelligence(id);

    if (!intelligence) {
      return NextResponse.json({ error: "Person not found." }, { status: 404 });
    }

    return NextResponse.json({ intelligence });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}
