import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { IMG } from "../data/images";
import { QuranBlock, HadithBlock } from "../components/Blocks";
import { Divider } from "../components/Ornaments";
import { useI18n } from "../i18n";

export default function About() {
  const { t } = useI18n();
  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-8 py-12" data-testid="about-page">
      <div className="card-parch overflow-hidden">
        <div className="tone h-56 sm:h-72"><img src={IMG.about} alt={t("about.imgAlt")} /></div>
        <div className="p-6 sm:p-12 prose-ha">
          <p className="eyebrow">{t("nav.about")}</p>
          <h1 className="font-display text-5xl text-em leading-tight">{t("about.title")}</h1>
          <p className="font-display italic text-2xl text-rich mb-6">{t("home.eyebrow")}</p>
          <p>{t("about.p1")}</p>
          <h3>{t("about.h1")}</h3>
          <p>{t("about.p2")}</p>
          <QuranBlock k="q26_88_89" />
          <h3>{t("about.h2")}</h3>
          <p>{t("about.p3")}</p>
          <h3>{t("about.h3")}</h3>
          <p>{t("about.p4")}</p>
          <HadithBlock k="h_qulub" />
          <h3>{t("about.h4")}</h3>
          <p>{t("about.p5")}</p>
          <p>{t("about.p6")}</p>
          <h3>{t("about.h5")}</h3>
          <p>{t("about.p7")}</p>
          <Divider className="my-8" />
          <div className="flex flex-wrap gap-3 not-prose">
            <Link to="/studieprogram" className="btn btn-em" data-testid="about-program-link">{t("about.seeProgram")} <ArrowRight size={18} /></Link>
            <Link to="/ressursbank" className="btn btn-line" data-testid="about-resources-link">{t("common.toResources")}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
