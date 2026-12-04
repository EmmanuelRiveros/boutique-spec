// Genera las ilustraciones SVG de los productos de ejemplo en public/ilustraciones/.
// Son locales (no dependen de internet en la exposición) y usan los colores reales de cada variante.
// Uso: node scripts/generar-ilustraciones.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const COLORES = {
  Blanco: "#f7f4ee",
  Negro: "#2b2b2e",
  Rosa: "#e6a4b4",
  Azul: "#40618c",
  Beige: "#d9c3a3",
  Verde: "#6f9474",
  Rojo: "#b5404f",
};
const FONDOS = ["#ebe4d8", "#dde4e6"];

// Siluetas en un lienzo de 600 × 800. `detalle` dibuja costuras y botones encima.
const FORMAS = {
  blusa: {
    cuerpo: "M212 200 L255 178 Q300 222 345 178 L388 200 L468 300 L418 338 L390 302 L396 600 Q300 622 204 600 L210 302 L182 338 L132 300 Z",
    detalle: "M255 178 Q300 236 345 178",
  },
  camisa: {
    cuerpo: "M215 190 L265 168 L300 212 L335 168 L385 190 L455 420 L410 436 L380 300 L386 622 L214 622 L220 300 L190 436 L145 420 Z",
    detalle: "M300 212 L300 622 M265 168 L284 236 L300 212 L316 236 L335 168 M220 300 L230 300 M370 300 L380 300",
    botones: [260, 330, 400, 470, 540],
  },
  palazzo: {
    cuerpo: "M218 168 L382 168 L384 202 L452 652 L312 652 L300 330 L288 652 L148 652 L216 202 Z",
    detalle: "M216 202 L384 202 M300 202 L300 330",
  },
  jeans: {
    cuerpo: "M224 168 L376 168 L392 652 L316 652 L300 300 L284 652 L208 652 Z",
    detalle: "M222 196 L378 196 M300 196 L300 300 M236 210 Q250 250 280 252 M364 210 Q350 250 320 252",
  },
  vestido: {
    cuerpo: "M250 158 L266 158 L272 232 L328 232 L334 158 L350 158 L362 332 L462 662 Q300 694 138 662 L238 332 Z",
    detalle: "M238 332 Q300 352 362 332",
  },
  camisero: {
    cuerpo: "M220 170 L270 150 L300 196 L330 150 L380 170 L440 292 L400 312 L376 262 L370 380 L442 662 Q300 688 158 662 L230 380 L224 262 L200 312 L160 292 Z",
    detalle: "M300 196 L300 662 M270 150 L286 214 L300 196 L314 214 L330 150",
    botones: [250, 310, 450, 530],
    cinturon: true,
  },
  bolsa: {
    cuerpo: "M168 330 L432 330 L462 642 Q300 672 138 642 Z",
    asa: "M220 332 Q300 150 380 332",
    detalle: "M160 400 L440 400 M154 460 L446 460 M148 520 L452 520 M143 580 L457 580",
  },
  mascada: {
    cuerpo: "M300 150 L560 410 L300 670 L40 410 Z",
    detalle: "M300 190 L520 410 L300 630 L80 410 Z M300 260 L450 410 L300 560 L150 410 Z M300 330 L380 410 L300 490 L220 410 Z",
  },
};

const PRODUCTOS = {
  "blusa-lino": ["blusa", "Blanco", "Negro"],
  "blusa-seda-estampada": ["blusa", "Rosa", "Azul"],
  "camisa-mezclilla": ["camisa", "Azul", "Azul"],
  "pantalon-palazzo": ["palazzo", "Negro", "Beige"],
  "jeans-recto": ["jeans", "Azul", "Negro"],
  "vestido-midi-lino": ["vestido", "Verde", "Blanco"],
  "vestido-camisero": ["camisero", "Azul", "Negro"],
  "bolsa-tejida": ["bolsa", "Beige", "Negro"],
  "mascada-seda": ["mascada", "Rojo", "Azul"],
};

function svg(forma, color, fondo) {
  const f = FORMAS[forma];
  const tinta = COLORES[color];
  const oscuro = color === "Negro" || color === "Azul";
  const linea = oscuro ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.18)";
  const partes = [
    `<rect width="600" height="800" fill="${fondo}"/>`,
    `<ellipse cx="300" cy="700" rx="190" ry="20" fill="rgba(0,0,0,0.08)"/>`,
    f.asa && `<path d="${f.asa}" fill="none" stroke="${tinta}" stroke-width="22" stroke-linecap="round"/>`,
    `<path d="${f.cuerpo}" fill="${tinta}" stroke="rgba(0,0,0,0.22)" stroke-width="3" stroke-linejoin="round"/>`,
    f.cinturon && `<rect x="226" y="368" width="148" height="22" rx="4" fill="${linea}"/>`,
    `<path d="${f.detalle}" fill="none" stroke="${linea}" stroke-width="3" stroke-dasharray="${forma === "mascada" ? "0" : "7 6"}"/>`,
    ...(f.botones ?? []).map((y) => `<circle cx="300" cy="${y}" r="6" fill="${linea}"/>`),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">${partes.filter(Boolean).join("")}</svg>\n`;
}

const salida = join(process.cwd(), "public", "ilustraciones");
mkdirSync(salida, { recursive: true });
for (const [slug, [forma, color1, color2]] of Object.entries(PRODUCTOS)) {
  writeFileSync(join(salida, `${slug}-1.svg`), svg(forma, color1, FONDOS[0]));
  writeFileSync(join(salida, `${slug}-2.svg`), svg(forma, color2, FONDOS[1]));
}
console.log(`Ilustraciones generadas en ${salida}`);
