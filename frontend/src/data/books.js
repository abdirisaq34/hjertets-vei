export const BOOKS = {
  refinement: {
    title: "The Refinement of Character",
    author: "Imam Ibn Qudamah al-Maqdisi",
    url: "https://www.kalamullah.com/Books/The-Refinement-Of-Character-Imam-Ibn-Qudamah-al-Maqdisi-compressed.pdf",
    desc: "En engelsk utgave knyttet til Ibn Qudamahs arbeid med karakter og indre egenskaper. Boken behandler hvordan dårlige egenskaper kan erkjennes og erstattes med god karakter gjennom kunnskap, øvelse og selvdisiplin.",
    color: "#5a1e28",
  },
  discipline: {
    title: "Discipline: The Path to Spiritual Growth",
    author: "Imam Ibn Qudamah al-Maqdisi",
    url: "https://www.kalamullah.com/Books/Discipline-The-Path-To-Spiritual-Growth-Ibn-Qudamah-al-Maqdisi-c.pdf",
    desc: "Akademiets mest sentrale kilde for undervisningen om hjertesykdommer og behandlingsmetoder. Den klassiske tradisjonen boken tilhører behandler sykdommer som riya, kibr, ujb, hasad og kjærlighet til status, og forklarer både røtter og kur.",
    color: "#0f4a3a",
  },
  inner: {
    title: "The Inner Secrets of Worship",
    author: "Imam Ibn Qudamah al-Maqdisi",
    url: "https://www.kalamullah.com/Books/The-Inner-Secrets-Of-Worship-Ibn-Qudamah-al-Maqdisi-1.pdf",
    desc: "Om tilbedelsens indre dimensjon: hvordan bønn, faste, veldedighet og Koran-resitasjon får liv når hjertet er nærværende og intensjonen er oppriktig.",
    color: "#1d3a6b",
  },
  purification: {
    title: "Purification of the Soul",
    author: "Tilskrevet Imam Ibn Qudamah al-Maqdisi (ifølge filnavnet)",
    url: "https://www.kalamullah.com/Books/Purification%20Of%20The%20Soul%20By%20Imam%20Ibn%20Qudamah%20Al-Maqdisi.pdf",
    desc: "Om renselsen av sjelen, selvransakelse og veien mot et levende hjerte. Merk: Det finnes flere engelske bøker med denne tittelen, og forfattertilskrivelsen bør kontrolleres i selve PDF-utgaven.",
    color: "#6b5a1e",
  },
};

export const BOOK_LIST = ["refinement", "discipline", "inner", "purification"].map((k) => ({ key: k, ...BOOKS[k] }));
