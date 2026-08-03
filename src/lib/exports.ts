"use client";

// Utilitaires d'export — sans dépendance externe.
// CSV : compatible Excel (séparateur ';', BOM UTF-8).
// PDF : via la boîte d'impression du navigateur (fenêtre dédiée + window.print()).

export function downloadCSV(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => {
    const s = String(v ?? "");
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = "﻿" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, filename);
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printRapport(titre: string, corpsHtml: string) {
  const w = window.open("", "_blank", "width=900,height=700");
  if (!w) return;
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${titre}</title>
  <style>
    body{font-family:system-ui,sans-serif;color:#1A1F2E;margin:32px;}
    h1{color:#1A1F2E;font-size:20px;margin:0 0 4px;}
    .sub{color:#6b7280;font-size:12px;margin-bottom:20px;}
    .brand{color:#8EC73A;font-weight:700;}
    table{width:100%;border-collapse:collapse;font-size:12px;margin-top:8px;}
    th,td{border:1px solid #e3e5ea;padding:6px 8px;text-align:left;}
    th{background:#1A1F2E;color:#fff;}
    .conf{color:#6ba428;font-weight:600;}.nc{color:#dc2626;font-weight:600;}.part{color:#E8791E;font-weight:600;}
    @media print{.noprint{display:none;}}
  </style></head><body>
  <div class="brand">PRO'VEILLE — by Provideff</div>
  <h1>${titre}</h1>
  <div class="sub">Édité le ${new Date().toLocaleDateString("fr-FR")}</div>
  ${corpsHtml}
  <button class="noprint" onclick="window.print()" style="margin-top:20px;padding:8px 16px;background:#8EC73A;border:0;border-radius:8px;cursor:pointer;font-weight:600;">Imprimer / PDF</button>
  </body></html>`);
  w.document.close();
}
