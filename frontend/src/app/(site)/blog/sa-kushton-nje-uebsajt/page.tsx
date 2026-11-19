import Post from "@/dc/Post";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("post");
}

export default function Page() {
  return <Post />;
}
