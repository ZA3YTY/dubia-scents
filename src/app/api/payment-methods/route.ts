import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rows } from "@/db/extra";

export const dynamic = "force-dynamic";

export async function GET() {
  let methods = await rows(sql`SELECT id, name, details FROM payment_methods WHERE active = true ORDER BY position, id`);
  if (!methods.length) {
    await db.execute(sql`INSERT INTO payment_methods (name, details, active, position) VALUES
      ('الدفع نقدًا عند الاستلام', 'ادفع لمندوب التوصيل عند وصول طلبك.', true, 1),
      ('فودافون كاش', 'حوّل المبلغ على الرقم: 01xxxxxxxxx ثم ابعت صورة التحويل على واتساب.', true, 2),
      ('إنستا باي', 'حوّل المبلغ على حساب إنستا باي: yourname@instapay ثم ابعت صورة التحويل على واتساب.', true, 3)`);
    methods = await rows(sql`SELECT id, name, details FROM payment_methods WHERE active = true ORDER BY position, id`);
  }
  return NextResponse.json({ methods });
}
