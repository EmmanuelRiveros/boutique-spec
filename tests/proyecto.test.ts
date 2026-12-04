import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CAMBIOS } from "@/lib/proyecto";

// Las cifras de la portada deben coincidir con las specs vivas y el archivo de OpenSpec.
const SPECS = join(process.cwd(), "openspec", "specs");
const ARCHIVE = join(process.cwd(), "openspec", "changes", "archive");

describe("Portada: datos del proceso SDD", () => {
  it("hay un cambio por cada spec viva", () => {
    expect(CAMBIOS.map((c) => c.slug).sort()).toEqual(readdirSync(SPECS).filter((d) => !d.startsWith(".")).sort());
  });

  it.each(CAMBIOS)("$slug: requisitos, escenarios y MODIFIED coinciden", (c) => {
    const spec = readFileSync(join(SPECS, c.slug, "spec.md"), "utf8");
    expect(spec.match(/^### Requirement:/gm)?.length).toBe(c.requisitos);
    expect(spec.match(/^#### Scenario:/gm)?.length).toBe(c.escenarios);

    const carpeta = readdirSync(ARCHIVE).find((d) => d.endsWith(`-${c.slug}`));
    expect(carpeta, `cambio ${c.slug} archivado`).toBeDefined();
    const modificadas = readdirSync(join(ARCHIVE, carpeta!, "specs")).filter((s) => s !== c.slug);
    expect(modificadas).toEqual(c.modifica ? [c.modifica] : []);
  });
});
