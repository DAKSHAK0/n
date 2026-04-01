import { NextRequest, NextResponse } from "next/server";

import { createPerson, listPeople } from "@/lib/crm";
import { getErrorMessage, getErrorStatus } from "@/lib/errors";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("query") ?? "";
    const people = await listPeople(query);

    return NextResponse.json({ people });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const person = await createPerson({
      full_name: body.full_name as string,
      company: body.company as string,
      role: body.role as string,
      email: body.email as string,
      phone: body.phone as string,
      location: body.location as string,
      linkedin: body.linkedin as string,
      notes: body.notes as string,
    });

    return NextResponse.json({ person }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: getErrorStatus(error) },
    );
  }
}
