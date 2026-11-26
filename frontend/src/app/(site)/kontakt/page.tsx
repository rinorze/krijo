import Contact from "@/dc/Contact";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("contact");
}

export default function Page() {
  return <Contact />;
}
