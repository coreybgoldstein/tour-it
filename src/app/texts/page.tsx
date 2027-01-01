import type { Metadata } from "next";
import TextsPage from "@/components/group-trip/TextsPage";

export const metadata: Metadata = {
  title: "Trip texts",
  description: "How Tour It trip texts work: what we send, how you sign up and how to stop.",
  alternates: { canonical: "/texts" },
};
export default function Page() { return <TextsPage />; }
