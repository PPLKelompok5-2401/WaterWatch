import { AdminArticleRecord } from "../types/waterwatch";
import { AppIcon } from "./AppIcon";

const FALLBACK_ARTICLE_IMAGE =
  "https://images.unsplash.com/photo-1643216629413-a33aece1d915?auto=format&fit=crop&w=900&q=80";

export function getArticleFallbackContent(article: AdminArticleRecord): string {
  return `Artikel edukasi dalam kategori "${article.category}" ini diterbitkan oleh tim WaterWatch untuk meningkatkan kesadaran masyarakat Jabodetabek mengenai pengelolaan air bersih, sanitasi lingkungan, dan pelaporan dini permasalahan air di sekitar kita (SDG 6).`;
}

export function ArticleDetailModal({
  article,
  onClose,
}: {
  article: AdminArticleRecord | null;
  onClose: () => void;
}) {
  if (!article) return null;

  const bodyText =
    article.content && article.content.trim().length > 0
      ? article.content.trim()
      : getArticleFallbackContent(article);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-900/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
    >
      <article
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-60 w-full overflow-hidden bg-slate-100">
          <img
            src={article.image || FALLBACK_ARTICLE_IMAGE}
            alt={article.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_ARTICLE_IMAGE;
            }}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup artikel"
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-900/70 text-white transition hover:bg-slate-900"
          >
            <AppIcon name="lucide:x" size={18} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-full bg-sky-50 px-3 py-1 font-bold text-sky-700 ring-1 ring-sky-200">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
              <AppIcon name="lucide:calendar" size={14} />
              {article.date}
            </span>
          </div>

          <h2 className="mt-3 text-xl font-extrabold leading-snug text-slate-900">
            {article.title}
          </h2>

          <div className="mt-4 space-y-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {bodyText}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <AppIcon name="lucide:droplets" size={14} />
              Edukasi Air &amp; Sanitasi · WaterWatch Indonesia
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
            >
              Tutup
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
