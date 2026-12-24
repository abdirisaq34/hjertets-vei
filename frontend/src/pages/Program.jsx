import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent, useI18n } from "../i18n";
import { Diagram } from "../components/Diagrams";
import { Divider } from "../components/Ornaments";

const Section = ({ n, title, s, children }) => {
  const { t } = useI18n();
  return (
  <section className="card-parch p-6 sm:p-10 reveal">
    <p className="eyebrow">{t("program.partN", { n })}</p>
    <h2 className="font-display text-4xl text-em">{title}</h2>
    <p className="mt-2 text-[1.05rem] max-w-3xl">{s}</p>
    <Divider className="my-6" />
    {children}
  </section>
  );
};

export default function Program() {
  const { MODULES, DISEASE_MODULES, pad, label } = useContent();
  const { t, tl } = useI18n();
  const intro = MODULES[0];
  return (
    <div className="max-w-[1300px] mx-auto px-4 lg:px-8 py-12 space-y-8" data-testid="program-page">
      <header className="text-center">
        <p className="eyebrow">{t("nav.program")}</p>
        <h1 className="font-display text-5xl sm:text-6xl text-champ">{t("program.title")}</h1>
        <p className="text-ivory/80 mt-3 max-w-2xl mx-auto">{t("program.lead")}</p>
      </header>

      <Section n="I" title={t("program.s1")} s={t("program.s1_d")}>
        <div className="grid md:grid-cols-2 gap-3">
          {intro.parts.map((p, i) => (
            <Link key={p.slug} to={`/moduler/hjertet/${p.slug}`} className="panel p-4 flex gap-3 items-center hover:bg-white transition-colors" data-testid={`program-lesson-${p.slug}`}>
              <span className="num text-em">{i + 1}</span><span className="font-display text-lg font-semibold text-em">{p.title}</span><ArrowRight size={16} className="ml-auto text-gold" />
            </Link>
          ))}
        </div>
        <div className="mt-8"><Diagram k="heartModel" /></div>
      </Section>

      <Section n="II" title={t("program.s2")} s={t("program.s2_d")}>
        <div className="grid lg:grid-cols-[1fr_320px] gap-8">
          <div className="grid sm:grid-cols-2 gap-3">
            {DISEASE_MODULES.map((m) => (
              <Link key={m.slug} to={`/moduler/${m.slug}`} className="panel p-4 hover:bg-white transition-colors" data-testid={`program-module-${m.slug}`}>
                <div className="flex items-center gap-2"><span className="num text-em">{pad(m.num)}</span><span className="font-display text-xl font-semibold text-em">{m.name}</span><span className="ar text-gold ml-auto text-lg">{m.ar}</span></div>
                <p className="text-sm mt-1">{m.desc}</p>
              </Link>
            ))}
          </div>
          <div className="panel p-5">
            <h3 className="font-display text-2xl text-em">{t("program.common")}</h3>
            <ol className="mt-3 space-y-1 text-sm list-decimal list-inside">{tl("program.structure").map((s) => <li key={s}>{s}</li>)}</ol>
            <p className="text-sm mt-3">{t("program.finalQuiz")}</p>
          </div>
        </div>
      </Section>

      <Section n="III" title={t("program.s3")} s={t("program.s3_d")}>
        <div className="grid md:grid-cols-2 gap-4">
          {DISEASE_MODULES.map((m) => (
            <div key={m.slug} className="panel p-4">
              <div className="font-display text-xl font-semibold text-em mb-2">{label(m)}</div>
              <ol className="space-y-1">{m.cures.map((c, i) => <li key={i}><Link to={`/moduler/${m.slug}/kur-${i + 1}`} className="text-rich hover:text-gold hover:underline" data-testid={`program-cure-${m.slug}-${i + 1}`}>{t("program.cure", { n: i + 1, title: c.t })}</Link></li>)}</ol>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
