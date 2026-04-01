import { NextResponse } from "next/server";

import { addInteraction } from "@/lib/crm";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const { id } = await params;
    const interaction = await addInteraction(id, {
      interaction_type: body.interaction_type as string,
      content: body.content as string,
      interaction_date: body.interaction_date as string,
      next_follow_up_date: body.next_follow_up_date as string,
    });

    return NextResponse.json({ interaction }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}
