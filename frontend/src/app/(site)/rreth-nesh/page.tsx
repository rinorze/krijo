import About from "@/dc/About";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("about");
}

export default function Page() {
  return <About />;
}
