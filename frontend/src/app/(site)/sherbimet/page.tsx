import Services from "@/dc/Services";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("services");
}

export default function Page() {
  return <Services />;
}
