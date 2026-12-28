import type { Metadata } from "next";
import { StayAndPlayExperience } from "@/components/stay-and-play-experience";

export const metadata: Metadata = {
  title: "Restore & Connect Evenings",
  description: "A gentle Flow Mama evening for mums to slow down, make space for themselves and connect with other mums.",
};

export default async function RestoreConnectPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const { checkout } = await searchParams;
  return <StayAndPlayExperience checkoutCancelled={checkout === "cancelled"} />;
}
