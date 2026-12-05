import { notFound } from "next/navigation";
import { FidelityWorkbench } from "@/components/dev/FidelityWorkbench";

export default function DevFidelityPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <FidelityWorkbench />;
}
