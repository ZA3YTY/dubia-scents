import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { email?: string };
    const email = body.email?.trim().toLowerCase() || "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "يرجى إدخال بريد إلكتروني صحيح" }, { status: 400 });
    }
    const inserted = await db.insert(newsletterSubscribers).values({ email }).onConflictDoNothing().returning({ id: newsletterSubscribers.id });
    return NextResponse.json({
      message: inserted.length ? "أهلًا بك في عالم Dubai Scents! تم اشتراكك بنجاح." : "بريدك مشترك بالفعل، شكرًا لاهتمامك.",
      subscribed: true,
    });
  } catch (error) {
    console.error("Newsletter API error", error);
    return NextResponse.json({ message: "تعذر إتمام الاشتراك حاليًا" }, { status: 500 });
  }
}
