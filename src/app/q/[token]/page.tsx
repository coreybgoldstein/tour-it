import type { Metadata } from "next";
import QuoteForm from "@/components/group-trip/QuoteForm";

export const metadata: Metadata = { title: { absolute: "Golf trip quote request | Tour It" }, robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function QuotePage({ params }: { params: Promise<{ token: string }> }) {
  return <QuoteForm token={(await params).token} />;
}
