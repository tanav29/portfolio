import type { Metadata } from "next";
import Guide from "./guide";
export const metadata: Metadata = {
  title: "Concurrency, visually | Tanav Poswal",
  description:
    "Run seven interactive experiments on scheduling, races, memory ordering, deadlocks, event loops, cancellation and overload.",
  alternates: { canonical: "/concurrency" },
};
export default function Page() {
  return <Guide />;
}
