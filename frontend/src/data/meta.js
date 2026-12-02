import { IMG } from "./images";

const M = (num, slug, name, ar, short, desc) => ({ num, slug, name, ar, short, desc, img: IMG[slug] });

export const MODULE_META = [
  M(1, "hjertet", "Hjertet og Tazkiyah al-Nafs", "تَزْكِيَةُ النَّفْسِ", "Grunnlaget", "Grunnleggende og dyptgående undervisning om hjertet, sjelen og åndelig utvikling."),
  M(2, "riya", "Riya", "رِيَاء", "Å vise seg frem", "Å vise frem gode gjerninger for menneskers anerkjennelse."),
  M(3, "kibr", "Kibr", "كِبْر", "Arroganse", "Arroganse og hovmod."),
  M(4, "hasad", "Hasad", "حَسَد", "Misunnelse", "Misunnelse."),
  M(5, "ujb", "Ujb", "عُجْب", "Selvbeundring", "Selvbeundring."),
  M(6, "sumah", "Sum'ah", "سُمْعَة", "Å søke omtale", "Å søke omtale og anerkjennelse."),
  M(7, "jah", "Hubb al-Jah", "حُبُّ الْجَاه", "Kjærlighet til status", "Overdreven kjærlighet til status og anseelse."),
  M(8, "hiqd", "Hiqd", "حِقْد", "Nag og bitterhet", "Nag og bitterhet."),
  M(9, "dhann", "Su' adh-Dhann", "سُوءُ الظَّنِّ", "Negative antakelser", "Grunnløse negative antakelser."),
  M(10, "bukhl", "Bukhl", "بُخْل", "Gjerrighet", "Gjerrighet."),
  M(11, "ghaflah", "Ghaflah", "غَفْلَة", "Åndelig uoppmerksomhet", "Åndelig uoppmerksomhet."),
];
