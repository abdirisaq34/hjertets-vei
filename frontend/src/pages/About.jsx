import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { IMG } from "../data/images";
import { QuranBlock, HadithBlock } from "../components/Blocks";
import { Divider } from "../components/Ornaments";

export default function About() {
  return (
    <div className="max-w-[1100px] mx-auto px-4 lg:px-8 py-12" data-testid="about-page">
      <div className="card-parch overflow-hidden">
        <div className="tone h-56 sm:h-72"><img src={IMG.about} alt="Moské i silhuett mot kveldshimmelen" /></div>
        <div className="p-6 sm:p-12 prose-ha">
          <p className="eyebrow">Om akademiet</p>
          <h1 className="font-display text-5xl text-em leading-tight">Dawah Teamets Hjerteakademi</h1>
          <p className="font-display italic text-2xl text-rich mb-6">Tazkiyah al-Nafs – Renselsen av hjertet og sjelen</p>
          <p>Dawah Teamets Hjerteakademi er et digitalt undervisningstilbud fra Dawah Teamet. Formålet er å gi en grundig og tilgjengelig forståelse av hjertet i islam, renselsen av sjelen, de tre tilstandene til nafs og ti hjertesykdommer – med deres årsaker, kjennetegn, konsekvenser og behandlingsmetoder.</p>
          <h3>Hvorfor hjertet?</h3>
          <p>Islam forener det indre og det ytre. Bønn, faste og gode handlinger er sentrale, men deres verdi henger sammen med hjertet de springer ut fra. Koranen beskriver det sunne hjertet som det eneste som gagner på Dommens dag, og Profeten ﷺ lærte at hjertets tilstand preger hele mennesket.</p>
          <QuranBlock k="q26_88_89" />
          <h3>Renselsen av sjelen</h3>
          <p>Tazkiyah al-nafs betyr både å rense bort det som skader – som arroganse, misunnelse og ønsket om å bli sett – og å la gode egenskaper som oppriktighet, ydmykhet, takknemlighet og raushet vokse. Det er en livslang prosess, båret av kunnskap, tilbedelse, ihukommelse av Allah og ærlig selvransakelse.</p>
          <h3>Kunnskap som fører til handling</h3>
          <p>Kunnskap om hjertet er ikke ment å bli et teoretisk fag eller et redskap for å bedømme andre. Den skal føre til praktisk forbedring av karakter, intensjoner og tilbedelse. Derfor avsluttes hver modul med refleksjonsspørsmål, konkrete øvelser og en realistisk handlingsplan.</p>
          <HadithBlock k="h_qulub" />
          <h3>Det klassiske kildegrunnlaget</h3>
          <p>Undervisningen bygger på Koranen og autentiske hadither, og henter struktur og innsikt fra den klassiske tradisjonen etter Imam Ibn Qudamah al-Maqdisi (d. 620 H), særlig verket Mukhtasar Minhaj al-Qasidin, som selv er en forkortelse av Ibn al-Jawzis bearbeiding av al-Ghazalis Ihya' 'Ulum ad-Din. Fire engelske bokutgaver utgjør akademiets bibliotek.</p>
          <p>Tekstene er originale norske undervisningstekster. Vi skiller mellom kildetekster (Koranen og hadith), klassiske perspektiver og moderne pedagogiske eksempler. Akademiet dikter ikke opp sitater, sidetall eller autentisitetsgrader; der noe bør kontrolleres nærmere, er det markert.</p>
          <h3>Viktig å vite</h3>
          <p>Hjerteakademiet er en undervisningsressurs og erstatter ikke kvalifisert islamsk veiledning. Innholdet har ikke mottatt formell godkjenning fra lærde og bør gjennomgå faglig kontroll før offisiell publisering. Spørsmål om personlige forhold bør tas opp med en imam eller en annen kunnskapsrik og tillitsfull person.</p>
          <Divider className="my-8" />
          <div className="flex flex-wrap gap-3 not-prose">
            <Link to="/studieprogram" className="btn btn-em" data-testid="about-program-link">Se studieprogrammet <ArrowRight size={18} /></Link>
            <Link to="/ressursbank" className="btn btn-line" data-testid="about-resources-link">Gå til ressursbanken</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
