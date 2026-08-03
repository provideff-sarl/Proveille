// Génère supabase/seed.sql à partir des données de démonstration TypeScript.
// Usage : node scripts/export-seed-sql.mjs
// (transpile à la volée via une lecture simple — pas de dépendance TS requise)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// On importe les données via un petit require transpilé : ici on relit le JSON
// exporté. Pour rester sans dépendance, on charge les modules compilés.
// Astuce : on lit directement les fichiers seed en évaluant leur contenu.

function q(s) {
  if (s === null || s === undefined) return "null";
  return "'" + String(s).replace(/'/g, "''") + "'";
}
function arr(a) {
  if (!a || !a.length) return "'{}'";
  return "'{" + a.map((x) => '"' + String(x).replace(/"/g, '\\"') + '"').join(",") + "}'";
}

// Charge les données (nécessite `npm run build` OU tsx). Fallback : instructions.
let data;
try {
  // tenter via tsx si disponible
  const { TEXTES } = await import(path.join(root, "src/lib/seed/textes.ts"));
  const seed = await import(path.join(root, "src/lib/seed/index.ts"));
  data = { TEXTES, ...seed };
} catch (e) {
  console.error(
    "Impossible d'importer les .ts directement.\n" +
      "Exécutez avec tsx :  npx tsx scripts/export-seed-sql.mjs\n" +
      "ou copiez manuellement les données. Détail : " + e.message,
  );
  process.exit(1);
}

const { TEXTES, ORGANISATIONS, SITES } = data;
let sql = "-- seed.sql généré automatiquement\nbegin;\n\n";

sql += "-- Organisations\n";
for (const o of ORGANISATIONS) {
  sql += `insert into organisations (nom,secteur,ville,offre,logo_couleur) values (${q(o.nom)},${q(o.secteur)},${q(o.ville)},${q(o.offre)},${q(o.logoCouleur)});\n`;
}
sql += "\n-- Textes & exigences\n";
for (const t of TEXTES) {
  sql += `with t as (insert into textes (reference,titre,domaine,sous_domaine,theme,type,statut,date_publication,source_bo,url,resume_technique,mots_cles) values (${q(t.reference)},${q(t.titre)},${q(t.domaine)},${q(t.sousDomaine)},${q(t.theme)},${q(t.type)},${q(t.statut)},${q(t.datePublication)},${q(t.sourceBO)},${q(t.url)},${q(t.resumeTechnique)},${arr(t.motsCles)}) returning id)\n`;
  const values = t.exigences
    .map((e) => `(( select id from t ),${q(e.numero)},${q(e.intitule)},${q(e.detail)})`)
    .join(",\n  ");
  sql += `insert into exigences (texte_id,numero,intitule,detail) values\n  ${values};\n\n`;
}
sql += "commit;\n";

fs.writeFileSync(path.join(root, "supabase/seed.sql"), sql);
console.log("✓ supabase/seed.sql généré (" + TEXTES.length + " textes).");
