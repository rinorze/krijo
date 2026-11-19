import Journal from "@/dc/Journal";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("journal");
}

export default function Page() {
  return <Journal />;
}
