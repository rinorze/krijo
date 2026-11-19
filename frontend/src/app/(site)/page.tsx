import Main from "@/dc/Main";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("home");
}

export default function Page() {
  return <Main />;
}
