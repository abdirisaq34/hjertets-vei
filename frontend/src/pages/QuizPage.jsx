import { useParams } from "react-router-dom";
import { HelpCircle, Target } from "lucide-react";
import { useContent, useI18n } from "../i18n";
import { ModuleShell } from "../components/Sidebar";
import { Breadcrumb, NotFound } from "../components/Cards";
import { Quiz } from "../components/Quiz";
import { useJourney } from "../journey/JourneyProvider";

export default function QuizPage() {
  const { slug } = useParams();
  const { getModule, pad, label } = useContent();
  const { t } = useI18n();
  const m = getModule(slug);
  const { auth } = useJourney();
  if (!m) return <NotFound />;
  return (
    <ModuleShell current={slug} part="kunnskapstest">
      <div className="space-y-6" data-testid="quiz-page">
        <div className="card-parch p-5 sm:p-8">
          <Breadcrumb items={[{ label: t("nav.modules"), to: "/moduler" }, { label: t("pages.moduleDash", { n: pad(m.num), name: m.name }), to: `/moduler/${m.slug}` }, { label: t("common.quiz") }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-em mt-4">{t("pages.quizTitle", { n: pad(m.num) })}</h1>
          <p className="font-display text-2xl text-rich">{label(m)}</p>
          <div className="flex flex-wrap gap-6 mt-3 text-sm text-rich">
            <span className="flex items-center gap-2"><HelpCircle size={18} className="text-gold" /> {t("pages.tenQuestions")}</span>
            <span className="flex items-center gap-2"><Target size={18} className="text-gold" /> {t("pages.minPass")}</span>
          </div>
          <p className="text-sm mt-3 text-ink/70">{t("pages.quizNote")} {auth.isUser ? t("pages.quizSavedUser") : t("pages.quizSavedGuest")}</p>
        </div>
        <Quiz key={slug} m={m} />
      </div>
    </ModuleShell>
  );
}
