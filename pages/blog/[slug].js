import Link from "next/link";
import ContentSection from "../../components/ContentSection";
import { Paper, Arrow, BACK, NEXT, pad, outline, solid, postLabel, postDate } from "../../components/Stadium/ui";
import { getPostBySlug, getAllPosts, byChapter } from "../../utils/api";

export default function BlogPost({ post, prev, next }) {
  const kind = post.chapter ? "CHAPTER" : "POST";
  return (
    <Paper title={`${post.chapter ? `Chapter ${pad(post.chapter)}: ` : ""}${post.title} · Josh Tetteh`} description={post.preview}>
      <div className="min-h-screen bg-st-paper font-jbmono text-st-ink">
        <div className="flex flex-col gap-10 px-5 py-6 st:px-8 st:py-[26px]">
          <header className="flex flex-col items-start gap-4 st:flex-row st:items-center st:justify-between">
            <Link href="/blog" className={outline}><Arrow d={BACK} />ALL WRITING</Link>
            <span className="text-[11px] tracking-[.1em]">{post.chapter && `${kind} ${pad(post.chapter)} · `}{(post.tag || "post").toUpperCase()}</span>
          </header>

          <article className="grid gap-10 laptop:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] laptop:gap-16">
            {/* desktop: the title stays put while the story scrolls */}
            <div className="flex flex-col gap-[22px] laptop:sticky laptop:top-[26px] laptop:self-start">
              {post.chapter && <span className="font-archivo text-[72px] font-extralight leading-[.8] text-transparent [-webkit-text-stroke:1.5px_#111] [font-stretch:125%] st:text-[110px]">{pad(post.chapter)}</span>}
              <h1 className="m-0 font-hanson text-[34px] leading-[.95] tracking-[-.02em] st:text-[44px]">{post.title}</h1>
              {post.tagline && <p className="m-0 max-w-[460px] font-archivo text-lg leading-snug text-[#4A4A46]">{post.tagline}</p>}
              <span className="text-[11px] tracking-[.08em]">{postDate(post.date)}</span>
            </div>
            <div className="blog-body min-w-0 max-w-[680px]">
              <ContentSection content={post.content} />
            </div>
          </article>

          <nav aria-label="More writing" className="flex flex-wrap items-center justify-between gap-4 border-t-[1.5px] border-st-ink pt-[18px]">
            <Link href={prev ? `/blog/${prev.slug}` : "/blog"} className={outline}>
              <Arrow d={BACK} />{prev ? `${postLabel(prev)} · ${prev.title.toUpperCase()}` : "ALL WRITING"}
            </Link>
            {next && (
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-[11px] tracking-[.08em]">UP NEXT — {next.title.toUpperCase()}</span>
                <Link href={`/blog/${next.slug}`} className={`${solid} bg-st-blue text-st-paper`}>NEXT {kind} <Arrow d={NEXT} /></Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </Paper>
  );
}

// Previous / next stay inside the post's own tag, so the memoir reads chapter to chapter.
export async function getStaticProps({ params }) {
  const post = getPostBySlug(params.slug, ["date", "slug", "preview", "title", "tagline", "content", "chapter", "tag"]);
  const list = getAllPosts(["slug", "title", "chapter", "tag"]).filter((p) => p.tag === post.tag).sort(byChapter);
  const i = list.findIndex((p) => p.slug === post.slug);
  return { props: { post, prev: list[i - 1] ?? null, next: list[i + 1] ?? null } };
}

export async function getStaticPaths() {
  return { paths: getAllPosts(["slug"]).map((p) => ({ params: { slug: p.slug } })), fallback: false };
}
