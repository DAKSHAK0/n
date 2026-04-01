import { NextResponse } from "next/server";

import { updateInteractionFollowUp } from "@/lib/crm";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const { id } = await params;
    const interaction = await updateInteractionFollowUp(id, {
      action: body.action as "complete" | "reschedule",
      next_follow_up_date: body.next_follow_up_date as string,
    });

    return NextResponse.json({ interaction });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}
