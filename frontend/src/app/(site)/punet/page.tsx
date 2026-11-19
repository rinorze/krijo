import Work from "@/dc/Work";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("work");
}

export default function Page() {
  return <Work />;
}
