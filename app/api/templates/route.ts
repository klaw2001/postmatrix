import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const templateSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.enum(["promotional", "educational", "engagement", "announcement"]),
  template: z.string().min(1).max(2000),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const business = await prisma.business.findFirst({
    where: { userId: session.user.id },
  });

  if (!business) return NextResponse.json({ templates: [] });

  const templates = await prisma.contentTemplate.findMany({
    where: { businessId: business.id, isActive: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ templates });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validated = templateSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json({ error: "Validation failed" }, { status: 400 });
    }

    const business = await prisma.business.findFirst({
      where: { userId: session.user.id },
    });
    if (!business) return NextResponse.json({ error: "No business" }, { status: 404 });

    const template = await prisma.contentTemplate.create({
      data: { ...validated.data, businessId: business.id },
    });

    return NextResponse.json(template, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const business = await prisma.business.findFirst({
    where: { userId: session.user.id },
  });
  if (!business) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.contentTemplate.deleteMany({
    where: { id, businessId: business.id },
  });

  return NextResponse.json({ success: true });
}
