import { MODULES } from "../data";
import { ModuleCard } from "../components/Cards";
import { ConnectionDiagram } from "../components/Diagrams";
import { Divider } from "../components/Ornaments";

export default function Modules() {
  return (
    <div className="max-w-[1300px] mx-auto px-4 lg:px-8 py-12" data-testid="modules-page">
      <div className="card-em p-6 sm:p-10">
        <header className="text-center">
          <h1 className="font-display text-5xl sm:text-6xl text-champ">Moduler</h1>
          <p className="text-ivory/80 mt-2">Studieprogram: Hjertets sykdommer og renselse</p>
          <Divider className="max-w-md mx-auto my-6" />
        </header>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {MODULES.map((m, i) => <ModuleCard key={m.slug} m={m} i={i} />)}
        </div>
      </div>
      <section className="card-parch p-6 sm:p-10 mt-10 grid lg:grid-cols-[1fr_1.1fr] gap-8 items-center">
        <div>
          <p className="eyebrow">Interaktivt diagram</p>
          <h2 className="font-display text-4xl text-em">Hvordan hjertesykdommene henger sammen</h2>
          <p className="mt-3 leading-relaxed">Hjertesykdommene står sjelden alene. Et sterkt ønske om anerkjennelse kan nære riya og sum'ah, selvbeundring kan bli til arroganse, og misunnelse kan utvikle seg til nag. Hold markøren over – eller trykk på – en hjertesykdom for å se forbindelsene, og klikk for å åpne modulen.</p>
          <p className="mt-3 text-sm text-rich">Forbindelsene viser mulige tendenser, ikke uunngåelige utviklingsforløp.</p>
        </div>
        <ConnectionDiagram />
      </section>
    </div>
  );
}
