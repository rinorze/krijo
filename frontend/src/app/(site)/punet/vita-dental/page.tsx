import Case from "@/dc/Case";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("case");
}

export default function Page() {
  return <Case />;
}
