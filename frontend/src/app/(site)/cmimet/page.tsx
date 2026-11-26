import Pricing from "@/dc/Pricing";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("pricing");
}

export default function Page() {
  return <Pricing />;
}
