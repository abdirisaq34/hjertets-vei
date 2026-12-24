// Én fil per sykdomsmodul (speiler data/diseasesA–C.js, nøkkel = modulens slug).
import { DHANN } from "./dhann";
import { HASAD } from "./hasad";
import { HIQD } from "./hiqd";
import { JAH } from "./jah";
import { KIBR } from "./kibr";
import { RIYA } from "./riya";
import { SUMAH } from "./sumah";
import { UJB } from "./ujb";

export const DISEASES = { dhann: DHANN, hasad: HASAD, hiqd: HIQD, jah: JAH, kibr: KIBR, riya: RIYA, sumah: SUMAH, ujb: UJB, };
