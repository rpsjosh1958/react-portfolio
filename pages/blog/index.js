import Link from "next/link";
import { Paper, ring, Arrow, BACK, pad, chip, outline, postLabel, postDate } from "../../components/Stadium/ui";
import { getAllPosts, byChapter } from "../../utils/api";

export default function Blog({ groups, total }) {
  return (
    <Paper title="Writing · Josh Tetteh" description="Writing by Josh Tetteh: my story in chapters, and notes from the work.">
      <div className="min-h-screen bg-st-paper font-jbmono text-st-ink">
        <div className="flex flex-col gap-10 px-5 py-6 st:px-8 st:py-[26px]">
          <header className="flex flex-col items-start gap-4 st:flex-row st:items-center st:justify-between">
            <Link href="/" className={outline}><Arrow d={BACK} />BACK TO THE STADIUM</Link>
            <span className="text-[11px] tracking-[.1em]">WRITING · {pad(total)} POSTS</span>
          </header>

          <main className="grid gap-12 laptop:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] laptop:gap-16">
            <div className="flex flex-col gap-[22px] laptop:sticky laptop:top-[26px] laptop:self-start">
              <span className="font-archivo text-[72px] font-extralight leading-[.8] text-transparent [-webkit-text-stroke:1.5px_#111] [font-stretch:125%] st:text-[110px]">{pad(total)}</span>
              <h1 className="m-0 font-hanson text-[40px] leading-[.9] tracking-[-.02em] st:text-[72px]">WRITING</h1>
              <p className="m-0 max-w-[460px] font-archivo text-base leading-normal">My story in chapters, and notes from the work.</p>
              <div className="flex flex-wrap gap-2">
                {groups.map(([tag, list]) => (
                  <a key={tag} href={`#${tag.toLowerCase()}`} className={`${chip} transition-colors hover:bg-st-ink hover:text-st-paper ${ring}`}>{tag.toUpperCase()} · {pad(list.length)}</a>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-12">
              {groups.map(([tag, list]) => (
                <section key={tag} id={tag.toLowerCase()} className="scroll-mt-6">
                  <h2 className="mb-3 flex justify-between text-[11px] font-bold tracking-[.16em] text-[#4A4A46]">{tag.toUpperCase()}<span>{pad(list.length)}</span></h2>
                  <ol className="border-b-[1.5px] border-st-ink">
                    {list.map((p, i) => (
                      <li key={p.slug}>
                        <Link href={`/blog/${p.slug}`}
                          className={`group grid grid-cols-[48px_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1.5 border-t-[1.5px] border-st-ink px-2 py-4 transition-colors hover:bg-st-ink hover:text-st-paper st:grid-cols-[56px_minmax(0,1fr)_auto] ${ring} focus-visible:-outline-offset-2`}>
                          <span className="text-[11px] tracking-[.08em] text-[#4A4A46] group-hover:text-st-seat">{p.chapter ? postLabel(p) : pad(i + 1)}</span>
                          <span className="min-w-0">
                            <span className="block font-hanson text-lg leading-tight st:text-[22px]">{p.title}</span>
                            {p.tagline && <span className="mt-1.5 block font-archivo text-sm text-[#4A4A46] group-hover:text-st-seat">{p.tagline}</span>}
                          </span>
                          <span className="col-start-2 text-[11px] tracking-[.08em] text-[#4A4A46] group-hover:text-st-seat st:col-start-auto">{postDate(p.date)}</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          </main>
        </div>
      </div>
    </Paper>
  );
}

// One list per tag, in byChapter order, so the memoir's chapters come first and read in order.
export async function getStaticProps() {
  const posts = getAllPosts(["slug", "title", "tagline", "date", "tag", "chapter"]).sort(byChapter), groups = {};
  for (const p of posts) (groups[p.tag || "Other"] ||= []).push(p);
  return { props: { groups: Object.entries(groups), total: posts.length } };
}
