import { ExternalLink, Info } from "lucide-react";
import { useContent, useI18n } from "../i18n";
import { BookCover } from "../components/Cards";
import { Divider } from "../components/Ornaments";

export default function Resources() {
  const { BOOK_LIST } = useContent();
  const { t, lang } = useI18n();
  return (
    <div className="max-w-[1300px] mx-auto px-4 lg:px-8 py-12" data-testid="resources-page">
      <header className="text-center">
        <p className="eyebrow">{t("nav.resources")}</p>
        <h1 className="font-display text-5xl sm:text-6xl text-champ">{t("resources.title")}</h1>
        <p className="text-ivory/80 mt-3 max-w-2xl mx-auto">{t("resources.lead")}</p>
        <Divider className="max-w-md mx-auto my-8" />
      </header>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {BOOK_LIST.map((b, i) => (
          <article key={b.key} className="card-parch p-5 flex flex-col reveal" style={{ animationDelay: `${i * 90}ms` }} data-testid={`resource-book-${b.key}`}>
            <div className="max-w-[200px] w-full mx-auto"><BookCover b={b} /></div>
            <h2 className="font-display text-2xl font-semibold text-em mt-5 leading-tight">{b.title}</h2>
            <p className="text-sm text-rich">{b.author}</p>
            {lang !== "nb" && <p className="text-xs text-rich/80 mt-1" data-testid={`resource-lang-${b.key}`}>{t("resources.bookLang")}</p>}
            <p className="mt-3 text-[0.98rem] leading-relaxed flex-1">{b.desc}</p>
            <a href={b.url} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-5" data-testid={`open-pdf-${b.key}`}>{t("resources.openPdf")} <ExternalLink size={16} /></a>
          </article>
        ))}
      </div>
      <div className="card-em p-6 mt-10 flex gap-4 items-start">
        <Info className="text-champ shrink-0" />
        <p className="text-ivory/85 text-sm leading-relaxed">{t("resources.note")}</p>
      </div>
    </div>
  );
}
