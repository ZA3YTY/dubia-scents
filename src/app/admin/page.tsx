import type { Metadata } from "next";
import { getAdminDashboard } from "@/db/queries";
import { isAdmin } from "@/lib/admin-auth";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { AdminExtra } from "@/components/admin/admin-extra";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "لوحة الإدارة", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <AdminLogin />;
  const data = await getAdminDashboard();
  return (
    <>
      <AdminDashboard data={data} />
      <AdminExtra />
    </>
  );
}
