// Misure dell’isola in base al numero di alunni: più alunni, più spazio.
export const sizeFor = n => n <= 12 ? 1.1 : n <= 20 ? 1.3 : n <= 28 ? 1.5 : n <= 36 ? 1.65 : 1.85;
export const scaleFor = n => n <= 12 ? 1.1 : n <= 20 ? 1.12 : n <= 28 ? 1.14 : n <= 36 ? 1.12 : 1.08;
// Ingombro di un animale: larghezza del corpo (non delle orecchie) e lunghezza dal naso alla coda.
export const bodyOf = (M, s) => { const w = Math.min(.5, Math.max(.36, M.wide * .8)); return { w: w * s, a: Math.min(0, M.long[0] + w + .1) * s, b: Math.max(0, M.long[1] - w - .05) * s } };
