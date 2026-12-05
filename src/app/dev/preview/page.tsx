import { notFound } from "next/navigation";
import { Phase01Preview } from "@/components/dev/Phase01Preview";

export default function DevPreviewPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }
  return <Phase01Preview />;
}
