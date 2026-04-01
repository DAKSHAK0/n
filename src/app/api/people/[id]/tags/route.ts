import { NextResponse } from "next/server";

import { addTagToPerson, removeTagFromPerson } from "@/lib/crm";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const { id } = await params;
    const tags = await addTagToPerson(id, body.tagName as string);

    return NextResponse.json({ tags }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const { id } = await params;
    const tags = await removeTagFromPerson(id, body.tagId as string);

    return NextResponse.json({ tags });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}
