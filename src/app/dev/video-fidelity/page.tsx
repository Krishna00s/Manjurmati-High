import { notFound } from "next/navigation";
import { VideoFidelityWorkbench } from "@/components/dev/VideoFidelityWorkbench";

export default function DevVideoFidelityPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <VideoFidelityWorkbench />;
}
