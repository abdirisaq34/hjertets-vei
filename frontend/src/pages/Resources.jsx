import { ExternalLink, Info } from "lucide-react";
import { BOOK_LIST } from "../data/books";
import { BookCover } from "../components/Cards";
import { Divider } from "../components/Ornaments";

export default function Resources() {
  return (
    <div className="max-w-[1300px] mx-auto px-4 lg:px-8 py-12" data-testid="resources-page">
      <header className="text-center">
        <p className="eyebrow">Ressursbank</p>
        <h1 className="font-display text-5xl sm:text-6xl text-champ">Ressursbank – Akademiets bibliotek</h1>
        <p className="text-ivory/80 mt-3 max-w-2xl mx-auto">De fire klassiske bøkene som ligger til grunn for undervisningen. Lenkene åpner PDF-utgavene hos utgiveren i en ny fane.</p>
        <Divider className="max-w-md mx-auto my-8" />
      </header>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {BOOK_LIST.map((b, i) => (
          <article key={b.key} className="card-parch p-5 flex flex-col reveal" style={{ animationDelay: `${i * 90}ms` }} data-testid={`resource-book-${b.key}`}>
            <div className="max-w-[200px] w-full mx-auto"><BookCover b={b} /></div>
            <h2 className="font-display text-2xl font-semibold text-em mt-5 leading-tight">{b.title}</h2>
            <p className="text-sm text-rich">{b.author}</p>
            <p className="mt-3 text-[0.98rem] leading-relaxed flex-1">{b.desc}</p>
            <a href={b.url} target="_blank" rel="noopener noreferrer" className="btn btn-gold mt-5" data-testid={`open-pdf-${b.key}`}>Åpne PDF <ExternalLink size={16} /></a>
          </article>
        ))}
      </div>
      <div className="card-em p-6 mt-10 flex gap-4 items-start">
        <Info className="text-champ shrink-0" />
        <p className="text-ivory/85 text-sm leading-relaxed">Bøkene lastes ikke opp eller lagres i Hjerteakademiet; de åpnes direkte fra kalamullah.com. Forfattertilskrivelsene er hentet fra bøkenes titler og filnavn. Fordi PDF-filene ikke kunne åpnes for automatisk gjennomgang under utviklingen, bør tilskrivelser og eventuelle kapittelhenvisninger kontrolleres mot de konkrete utgavene før offisiell publisering.</p>
      </div>
    </div>
  );
}
