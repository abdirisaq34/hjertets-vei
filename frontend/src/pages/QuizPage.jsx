import { useParams } from "react-router-dom";
import { HelpCircle, Target } from "lucide-react";
import { getModule, pad, label } from "../data";
import { ModuleShell } from "../components/Sidebar";
import { Breadcrumb, NotFound } from "../components/Cards";
import { Quiz } from "../components/Quiz";
import { useJourney } from "../journey/JourneyProvider";

export default function QuizPage() {
  const { slug } = useParams();
  const m = getModule(slug);
  const { auth } = useJourney();
  if (!m) return <NotFound />;
  return (
    <ModuleShell current={slug} part="kunnskapstest">
      <div className="space-y-6" data-testid="quiz-page">
        <div className="card-parch p-5 sm:p-8">
          <Breadcrumb items={[{ label: "Moduler", to: "/moduler" }, { label: `Modul ${pad(m.num)} – ${m.name}`, to: `/moduler/${m.slug}` }, { label: "Kunnskapstest" }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-em mt-4">Modulquiz – Modul {pad(m.num)}</h1>
          <p className="font-display text-2xl text-rich">{label(m)}</p>
          <div className="flex flex-wrap gap-6 mt-3 text-sm text-rich">
            <span className="flex items-center gap-2"><HelpCircle size={18} className="text-gold" /> 10 spørsmål</span>
            <span className="flex items-center gap-2"><Target size={18} className="text-gold" /> Minimum 5 riktige for å bestå</span>
          </div>
          <p className="text-sm mt-3 text-ink/70">Testen måler forståelse av undervisningen – ikke tro, oppriktighet eller hjertets åndelige tilstand. {auth.isUser ? "Resultatet lagres i testhistorikken din." : "Som gjest lagres resultatet bare midlertidig i denne nettleserfanen."}</p>
        </div>
        <Quiz key={slug} m={m} />
      </div>
    </ModuleShell>
  );
}
