import type { Metadata } from "next";
import { OrderTracker } from "@/components/order-tracker";
export const metadata: Metadata = { title: "تتبع طلبك" };
export default function OrdersPage() { return <OrderTracker />; }
