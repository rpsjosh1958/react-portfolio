import Stadium from "../components/Stadium";
import { Paper } from "../components/Stadium/ui";
import { getAllPosts, byChapter } from "../utils/api";

export default function Home({ posts }) {
  return (
    <Paper title="Josh Tetteh · The Stadium" description="Josh Tetteh, product designer and engineer in Accra, Ghana. Every section is a project.">
      <Stadium posts={posts} />
    </Paper>
  );
}

// 07 Contact's About lists the blog.
export async function getStaticProps() {
  return { props: { posts: getAllPosts(["slug", "title", "chapter", "tag"]).sort(byChapter) } };
}
