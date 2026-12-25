"use client";

import { ExternalLink } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import SectionEdge from "@/components/ui/section-edge";
import ShinyText from "@/components/ui/shinytext";
import { Link } from "@/i18n/navigation";
import { MEDIA } from "@/lib/media";

type Post = {
  title: string;
  description: string;
  link: string;
  image?: string | null;
};

type SubstackError = "noPosts" | "loadFailed";

export default function SubstackSection() {
  const t = useTranslations("home.substack");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<SubstackError | null>(null);

  useEffect(() => {
    const fetchRSS = async () => {
      try {
        const response = await fetch("/api/substack");
        if (!response.ok) {
          throw new Error("Failed to fetch RSS feed");
        }
        const data = await response.json();
        if (data.posts && data.posts.length > 0) {
          setPosts(data.posts.slice(0, 3));
        } else {
          setError("noPosts");
        }
      } catch (err) {
        console.error("Error fetching Substack feed:", err);
        setError("loadFailed");
      } finally {
        setLoading(false);
      }
    };

    fetchRSS();
  }, []);

  return (
    <section
      id="substack-section"
      className="flex justify-center min-h-screen pt-24 pb-40 bg-black relative"
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${MEDIA.backgrounds.substack}')` }}
      />
      <div className="absolute inset-0 bg-background/40" />
      <SectionEdge side="top" className="z-10" />

      <div
        data-animate
        className="relative z-10 w-full max-w-2xl px-8 md:px-12"
      >
        <h2 className="text-4xl pb-8 text-center">
          <ShinyText>{t("title")}</ShinyText>
        </h2>

        {loading && (
          <div className="py-8 text-center text-accent">{t("loading")}</div>
        )}

        {error && (
          <div className="text-red-500/70 py-8 text-center">
            {t(`errors.${error}`)}
          </div>
        )}

        {posts.length > 0 && (
          <div className="flex flex-col gap-6">
            {posts.map((post) => (
              <Link
                key={post.link}
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block group"
              >
                <div className="backdrop-blur-sm rounded-lg border-2 overflow-hidden transition-all bg-black/30 hover:bg-black/50 border-primary-light/50 hover:border-accent shadow-[0_10px_30px_var(--color-primary-glow)] hover:shadow-[0_10px_40px_var(--color-accent-light),0_0_30px_var(--color-primary-glow)]">
                  <div className="p-6 md:p-8 flex gap-5">
                    {post.image && (
                      <div className="relative shrink-0 w-20 h-20 md:w-24 md:h-24 rounded-md overflow-hidden">
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          sizes="96px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl pb-4 font-semibold transition-colors text-lighter">
                        {post.title}
                      </h3>

                      <p className="pb-6 leading-relaxed text-lighter">
                        {post.description}
                      </p>

                      <div className="flex items-center gap-2 transition-colors font-medium text-accent">
                        <span>{t("readMore")}</span>
                        <ExternalLink className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}

            <p className="text-center mt-10 pt-2">
              <Link
                href="https://zacharyreznichek.substack.com/subscribe"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-lg font-semibold underline-offset-4 decoration-2 transition-colors hover:underline text-accent"
              >
                {t("subscribe")}
              </Link>
            </p>
          </div>
        )}
      </div>

      <SectionEdge side="bottom" className="z-10" />
    </section>
  );
}
