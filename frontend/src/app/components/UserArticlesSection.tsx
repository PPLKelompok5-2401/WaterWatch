import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { publicReportService } from "../services/feature5_publicReportService";
import { AdminArticleRecord } from "../types/waterwatch";
import { AppIcon } from "./AppIcon";
import { Button } from "./Button";
import { ArticleDetailModal, getArticleFallbackContent } from "./ArticleDetailModal";

const FALLBACK_ARTICLE_IMAGE =
  "https://images.unsplash.com/photo-1643216629413-a33aece1d915?auto=format&fit=crop&w=640&q=80";

export function UserArticlesSection({
  limit,
  showAllLink = true,
  compact = false,
  eyebrow = "Edukasi WaterWatch",
  heading = "Artikel Edukasi Air & Sanitasi",
  description = "Baca panduan terbaru dari tim WaterWatch seputar kualitas air bersih, sanitasi, dan pencegahan pencemaran.",
}: {
  limit?: number;
  showAllLink?: boolean;
  compact?: boolean;
  eyebrow?: string;
  heading?: string;
  description?: string;
}) {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<AdminArticleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState<AdminArticleRecord | null>(null);

  useEffect(() => {
    let active = true;
    const loadArticles = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await publicReportService.fetchPublishedArticles();
        if (active) setArticles(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat artikel edukasi.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadArticles();
    return () => {
      active = false;
    };
  }, []);

  const categoryOptions = useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.category).filter(Boolean)));
    return ["Semua", ...unique];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = articles.filter((article) => {
      const catOk = selectedCategory === "Semua" || article.category === selectedCategory;
      const qOk =
        !q ||
        `${article.title} ${article.category} ${article.content || ""}`
          .toLowerCase()
          .includes(q);
      return catOk && qOk;
    });
    return limit ? matched.slice(0, limit) : matched;
  }, [articles, selectedCategory, searchQuery, limit]);

  return (
    <div className={compact ? "mt-10 border-t border-slate-200 pt-8" : ""}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{heading}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
        {showAllLink && (
          <Button
            variant="outline"
            icon="lucide:arrow-right"
            onClick={() => {
              navigate("/artikel");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Lihat Semua Artikel
          </Button>
        )}
      </div>

      {!limit && articles.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <label className="search-field" style={{ maxWidth: 280 }}>
            <AppIcon name="lucide:search" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari artikel edukasi..."
            />
          </label>
        </div>
      )}

      {loading ? (
        <div className="empty-state">
          <span>
            <AppIcon name="lucide:loader-circle" size={26} />
          </span>
          <h3>Memuat artikel edukasi...</h3>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center text-xs font-semibold text-amber-800">
          {error}
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center">
          <div className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-full bg-sky-100 text-sky-700">
            <AppIcon name="lucide:book-open" size={20} />
          </div>
          <h3 className="text-sm font-bold text-slate-800">Belum ada artikel edukasi terbit.</h3>
          <p className="mt-1 text-xs text-slate-500">
            Artikel yang dipublikasikan oleh Admin WaterWatch akan otomatis tampil di sini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => {
            const excerpt =
              article.content && article.content.trim().length > 0
                ? article.content.trim()
                : getArticleFallbackContent(article);
            return (
              <article
                key={article.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
              >
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={article.image || FALLBACK_ARTICLE_IMAGE}
                    alt={article.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_ARTICLE_IMAGE;
                    }}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-sky-700 shadow-sm">
                    {article.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <AppIcon name="lucide:calendar" size={13} />
                    {article.date}
                  </span>
                  <h3 className="mt-1.5 line-clamp-2 text-base font-extrabold leading-snug text-slate-900">
                    {article.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-500">
                    {excerpt}
                  </p>
                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 transition hover:text-blue-800"
                    >
                      Baca Artikel
                      <AppIcon name="lucide:arrow-right" size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ArticleDetailModal article={activeArticle} onClose={() => setActiveArticle(null)} />
    </div>
  );
}
