import Ai from "@/dc/Ai";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("ai");
}

export default function Page() {
  return <Ai />;
}
