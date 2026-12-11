const { useState, useEffect, useRef } = React;

// ============================================================
//  economízalo · dos zonas: Tu dinero (datos) · Simular (plan anual e ingreso extra)
// ============================================================

// Tema reactivo según el sistema: textos cocoa, acento verde bosque.
// Series de gráficos validadas (CVD y contraste) en ambos modos: turquesa · cocoa · azul · ocre · verde · ciruela.
const TEMA_OSCURO = {
  bg: "#15100D", panel: "#1C1612",
  surface: "#241D18", surface2: "#2E2620",
  border: "rgba(232,214,196,0.11)", line: "rgba(232,214,196,0.07)",
  text: "#F2E9DF", mid: "#CDB8A3", dim: "#8F7B6A",
  accent: "#7DB892", accentSoft: "#A6CDB0", warn: "#D6A453", neg: "#D4806A",
  onAccent: "#15100D",
  shadow: "0 10px 30px rgba(0,0,0,0.28)",
  sCocoa: "#C47F4E", sAzul: "#4D8DE0", sOcre: "#C28A26", sVerde: "#35A472", sCiruela: "#A587D8", sTurq: "#00A5B5",
};
const TEMA_CLARO = {
  bg: "#F3EEE8", panel: "#FFFDFA",
  surface: "#FAF6F1", surface2: "#EFE7DE",
  border: "rgba(94,70,54,0.14)", line: "rgba(94,70,54,0.08)",
  text: "#2A1E17", mid: "#5E4636", dim: "#9A8473",
  accent: "#2F6B4A", accentSoft: "#6F9A7E", warn: "#B07D24", neg: "#A9503A",
  onAccent: "#FFFDFA",
  shadow: "0 1px 2px rgba(60,40,28,0.05), 0 6px 18px rgba(60,40,28,0.05)",
  sCocoa: "#9A5B30", sAzul: "#3F76B0", sOcre: "#D0962A", sVerde: "#2E8050", sCiruela: "#8A5AAE", sTurq: "#0A8A9E",
};
const FUENTES = { serif: "'DM Serif Display', Georgia, serif", ui: "'Inter', system-ui, sans-serif", mono: "'JetBrains Mono', monospace" };
const prefiereOscuro = () => { try { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) { return false; } };
const T = { ...(prefiereOscuro() ? TEMA_OSCURO : TEMA_CLARO), ...FUENTES };
function aplicarTema(dark) { Object.assign(T, dark ? TEMA_OSCURO : TEMA_CLARO); try { document.body.style.background = T.bg; } catch (e) {} }
const BLOQUES_DINERO = [["banco", "Bancos y saldos"], ["gasto", "Gastos mensuales"], ["anual", "Gastos anuales"], ["objetivo", "Objetivos de ahorro"], ["inversion", "Inversiones"], ["ingreso", "Ingresos base"], ["deuda", "Deudas"]];
const ORDEN_DEF = BLOQUES_DINERO.map(([k]) => k);
// Orden guardado, saneado: sin claves desconocidas ni repetidas y con las que falten al final
const ordenValido = (o) => { const v = (Array.isArray(o) ? o : []).filter((k, i, a) => ORDEN_DEF.includes(k) && a.indexOf(k) === i); return [...v, ...ORDEN_DEF.filter((k) => !v.includes(k))]; };
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const eur = (v) => { const x = typeof v === "number" ? v : parseFloat(String(v == null ? 0 : v).replace(",", ".")); return (isNaN(x) ? 0 : Math.round(x)).toLocaleString("es-ES") + "€"; };
let _uidSeq = 0;
const uid = () => "x" + Date.now().toString(36) + "-" + (_uidSeq++).toString(36) + "-" + Math.random().toString(36).slice(2, 8);
const red = (x, r) => (r > 0 ? Math.ceil(x / r) * r : Math.round(x));
const numf = (v) => { const n = parseFloat(String(v).replace(",", ".")); return isNaN(n) ? 0 : n; };

const P = {
  banco: <><path d="M3 9l9-5 9 5"/><path d="M5 9v9M9 9v9M15 9v9M19 9v9M3 18h18"/></>,
  inversion: <><path d="M3 17l6-6 4 4 7-8"/><path d="M16 7h5v5"/></>,
  ingreso: <><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 20h14"/></>,
  objetivo: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/></>,
  gasto: <><path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4V3z"/><path d="M9 8h6M9 12h6"/></>,
  anual: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></>,
  criterios: <><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></>,
  resumen: <><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="11" width="7" height="10" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5"/></>,
  datos: <><path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></>,
  mes: <><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M8 14l2.5 2.5L16 12"/></>,
  reserva: <><rect x="4" y="7" width="16" height="12" rx="2"/><path d="M4 11h16"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></>,
  chevron: <><path d="M6 9l6 6 6-6"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>, x: <><path d="M6 6l12 12M18 6L6 18"/></>,
  check: <><path d="M20 6L9 17l-5-5"/></>,
  shield: <><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/></>,
  reparto: <><path d="M12 3v6M12 9l-5 5M12 9l5 5M4 18h4M16 18h4M10 18h4"/></>,
  carro: <><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M2 4h2.2l2.3 11.4a1 1 0 0 0 1 .8h8.4a1 1 0 0 0 1-.78L20 7H5.2"/></>,
  auto: <><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></>,
  compartida: <><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5"/><path d="M16 3.5a3 3 0 0 1 0 5.8M21 20c0-2.5-1.5-4.2-4-4.8"/></>,
  transfer: <><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 20l-4-4 4-4"/></>,
  casa: <><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></>,
  deuda: <><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M7 15h4"/></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
  chevL: <><path d="M15 6l-6 6 6 6"/></>, chevR: <><path d="M9 6l6 6-6 6"/></>,
  cog: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></>,
  descargar: <><path d="M12 3v12M8 11l4 4 4-4M5 21h14"/></>,
  subir: <><path d="M12 21V9M8 13l4-4 4 4M5 3h14"/></>,
};
const Icon = ({ n, s = 20, c = T.mid, sw = 1.7 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0 }}>{P[n]}</svg>
);

const TIPOS_ACTIVO = {
  etf:    { label: "ETF",    color: "#0E7C86", icono: "📊" },
  accion: { label: "Acción", color: "#2D5E3F", icono: "📈" },
  fondo:  { label: "Fondo",  color: "#B8860B", icono: "🏦" },
  cripto: { label: "Cripto", color: "#C0573E", icono: "₿" },
  bono:   { label: "Bono",   color: "#6A4C93", icono: "📜" },
};
const TIPOS_UNIDADES = ["etf", "accion", "cripto"]; // se introducen por cantidad × precio; fondo/bono por importe directo
const APP_VERSION = "v67-econ25";
const nuevoMes = () => new Date().getFullYear() * 12 + new Date().getMonth();
const mesNom = (m) => MESES[((Math.round(m) % 12) + 12) % 12];
const anioDe = (m) => Math.floor(m / 12);
const mesLbl = (m) => mesNom(m) + " " + anioDe(m);
// Deuda tipo préstamo francés: cuota fija, cada mes cambia el reparto interés/capital.
// Datos: capitalInicial (C0), saldoActual (S) en su mesBase, tin (% anual), plazoAnios (N).
// No se muta nada: el saldo de cada mes se deriva; el pasado no cambia.
const mesesDesde = (mesBase, mes) => { const b = parseInt(mesBase); if (isNaN(b)) return 0; return Math.max(0, mes - b); };
function analizarDeuda(dd) {
  const C0 = numf(dd.capitalInicial), S = numf(dd.saldoActual != null ? dd.saldoActual : dd.saldoBase != null ? dd.saldoBase : dd.importe);
  const N = Math.round(numf(dd.plazoAnios) * 12), i = numf(dd.tin) / 100 / 12;
  let cuota = 0;
  if (N > 0) cuota = i > 0 ? C0 * i / (1 - Math.pow(1 + i, -N)) : C0 / N;
  else if (numf(dd.cuotaMensual) > 0) cuota = numf(dd.cuotaMensual); // compat modelo lineal
  let cr = 0;
  if (cuota > 0) { if (i > 0) { const arg = 1 - (S * i) / cuota; cr = arg > 0 ? -Math.log(arg) / Math.log(1 + i) : N; } else cr = S / cuota; }
  cr = N > 0 ? Math.max(0, Math.min(N, cr)) : Math.max(0, cr);
  const cp = N > 0 ? Math.max(0, N - cr) : 0;
  return { cuota, N, C0, S, cuotasRestantes: Math.round(cr), cuotasPagadas: Math.round(cp), pctPagado: C0 > 0 ? Math.min(100, ((C0 - S) / C0) * 100) : 0 };
}
function saldoDeuda(dd, mes) {
  const S = numf(dd.saldoActual != null ? dd.saldoActual : dd.saldoBase != null ? dd.saldoBase : dd.importe);
  const t = mesesDesde(dd.mesBase != null ? dd.mesBase : mes, mes);
  if (t === 0) return S;
  const i = numf(dd.tin) / 100 / 12;
  const { cuota } = analizarDeuda(dd);
  if (cuota <= 0) return S;
  if (i > 0) { const f = Math.pow(1 + i, t); return Math.max(0, S * f - cuota * ((f - 1) / i)); }
  return Math.max(0, S - cuota * t);
}
const VACIO = { mes: nuevoMes(), mesActivo: nuevoMes(), plan: null, onboarded: false, bancos: [], inversiones: [], ingresos: [], objetivos: [], fijos: [], variables: [], anuales: [], inmuebles: [], deudas: [], presupuestos: [], puntuales: {}, ingresosMes: {}, provisionPagos: {}, provisionExtra: {}, provisionExtra: {}, cerrados: [],
  criterios: { mesesEmergencia: 6, fondoIncrPct: 0, fondoRedondeo: 100, fondoBanco: null, proMesLimite: 10, proRedondeo: 50, proBolsa: null, proExtraPct: 0, pagasExtra: [], bancoNomina: null, autoAnual: false, autoAnualBanco: null, presImprevistos: 10, presRedondeo: 50 } };

const EJEMPLO = { mes: nuevoMes(), mesActivo: nuevoMes(), plan: null, onboarded: true, cerrados: [],
  inmuebles: [{ id: "in1", nombre: "Vivienda", valor: 145000 }],
  deudas: [{ id: "de1", nombre: "Hipoteca", capitalInicial: 120000, saldoActual: 82000, tin: 2.5, plazoAnios: 25, mesBase: nuevoMes() }],
  presupuestos: [{ id: "pr1", nombre: "Terraza", articulos: [{ id: "ar1", nombre: "Sofá exterior", uds: 1, precio: 650 }, { id: "ar2", nombre: "Mesa", uds: 1, precio: 180 }], imprevistos: 10, incorporado: false }],
  puntuales: {},
  bancos: [
    { id: "b1", nombre: "BBVA", saldo: 8200, compartida: false, reservas: [{ id: "r2", nombre: "Anuales apartados", importe: 1200 }] },
    { id: "b2", nombre: "MyInvestor", saldo: 4500, compartida: false, reservas: [] },
    { id: "b3", nombre: "Cuenta común", saldo: 2000, compartida: true, reservas: [] },
  ],
  inversiones: [
    { id: "i1", nombre: "MSCI World", tipo: "etf", ticker: "IWDA", cantidad: 140, precioMedio: 85.7, precioActual: 101.4 },
    { id: "i2", nombre: "Bitcoin", tipo: "cripto", ticker: "BTC", cantidad: 0.12, precioMedio: 34000, precioActual: 41000 },
    { id: "i3", nombre: "Fondo Indexado Naranja", tipo: "fondo", invertido: 6000, valor: 6850 },
  ],
  ingresosMes: {},
  ingresos: [{ id: "g1", nombre: "Nómina", importe: 2100, nomina: true }, { id: "g2", nombre: "Alquiler local", importe: 350, nomina: false }],
  objetivos: [{ id: "o1", nombre: "Coche nuevo", meta: 12000, ahorrado: 3500, meses: 18, banco: "b1", auto: true }, { id: "o2", nombre: "Viaje Japón", meta: 4000, ahorrado: 1200, meses: 10, banco: "b2", auto: false }],
  fijos: [{ id: "f1", nombre: "Hipoteca", importe: 620, banco: "b1", pagados: [] }, { id: "f2", nombre: "Luz y agua", importe: 95, banco: "b1", pagados: [] }, { id: "f3", nombre: "Internet y móvil", importe: 55, banco: "b3", pagados: [] }],
  variables: [{ id: "v1", nombre: "Compra", importe: 400, banco: "b3", pagados: [] }, { id: "v2", nombre: "Gasolina", importe: 120, banco: "b1", pagados: [] }],
  anuales: [
    { id: "c1", nombre: "Coche", conceptos: [{ id: "x1", nombre: "Seguro coche", importe: 480, pagos: [{ id: "p1", mes: 2, importe: 480 }] }, { id: "x2", nombre: "ITV", importe: 45, pagos: [] }] },
    { id: "c2", nombre: "Hogar", conceptos: [{ id: "x3", nombre: "IBI", importe: 350, pagos: [] }, { id: "x4", nombre: "Seguro hogar", importe: 220, pagos: [{ id: "p2", mes: 1, importe: 220 }] }] },
  ],
  criterios: { mesesEmergencia: 6, fondoIncrPct: 10, fondoRedondeo: 100, fondoBanco: "b1", proMesLimite: 10, proRedondeo: 50, proBolsa: "r2", proExtraPct: 42.86, pagasExtra: [{ id: "pe1", nombre: "Extra verano", mes: 6, bruto: 1400 }, { id: "pe2", nombre: "Extra Navidad", mes: 11, bruto: 1400 }], bancoNomina: "b1", autoAnual: true, autoAnualBanco: "b1", presImprevistos: 10, presRedondeo: 50 } };

function Campo({ value, onChange, sufijo, ancho, alinear = "right", ph }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 3, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: "7px 10px", width: ancho, boxSizing: "border-box" }}>
      <input value={value} placeholder={ph} onChange={(e) => onChange(e.target.value)} inputMode={sufijo ? "decimal" : undefined}
        style={{ background: "transparent", border: "none", outline: "none", width: "100%", color: T.text, fontFamily: sufijo ? T.mono : T.ui, fontSize: 13, textAlign: alinear }} />
      {sufijo && <span style={{ color: T.dim, fontFamily: T.mono, fontSize: 12 }}>{sufijo}</span>}
    </div>
  );
}
function Sel({ value, onChange, opciones, ancho }) {
  return (
    <select value={value == null ? "" : value} onChange={(e) => onChange(e.target.value)} style={{ background: T.surface, color: T.text, border: `1px solid ${T.border}`, borderRadius: 10, padding: "8px 10px", fontFamily: T.ui, fontSize: 12.5, maxWidth: ancho, width: ancho === "100%" ? "100%" : undefined }}>
      {opciones.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
    </select>
  );
}
function Toggle({ on, onClick }) {
  return (
    <button onClick={onClick} style={{ width: 42, height: 25, borderRadius: 13, border: "none", cursor: "pointer", background: on ? T.accent : T.surface2, boxShadow: on ? "none" : `inset 0 0 0 1px ${T.border}`, position: "relative", transition: "background 0.2s", flexShrink: 0 }}>
      <span style={{ position: "absolute", top: 3, left: on ? 20 : 3, width: 19, height: 19, borderRadius: "50%", background: "#fff", transition: "left 0.2s", boxShadow: "0 1px 2px rgba(0,0,0,0.25)" }} />
    </button>
  );
}
function Bloque({ icon, titulo, total, sufTotal, children, abierto, onTog, vacio, onCrit }) {
  return (
    <div style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 22, marginBottom: 10, overflow: "hidden", boxShadow: T.shadow }}>
      <div onClick={onTog} style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", cursor: "pointer" }}>
        <Icon n={icon} s={17} c={T.accentSoft} />
        <div style={{ flex: 1, fontFamily: T.serif, fontSize: 20, color: T.text, letterSpacing: "-0.1px", lineHeight: 1.1 }}>{titulo}</div>
        {vacio && !abierto && <span style={{ fontFamily: T.ui, fontSize: 11, color: T.accent, fontWeight: 600 }}>Añadir</span>}
        {total != null && !vacio && <div style={{ fontFamily: T.mono, fontSize: 13.5, fontWeight: 600, color: T.mid }}>{eur(total)}{sufTotal || ""}</div>}
        {onCrit && abierto && <button aria-label="Criterios" onClick={(e) => { e.stopPropagation(); onCrit(); }} style={{ background: "none", border: "none", padding: 2, cursor: "pointer", display: "flex" }}><Icon n="cog" s={15} c={T.dim} /></button>}
        <div style={{ transform: abierto ? "rotate(180deg)" : "none", transition: "transform 0.2s", display: "flex" }}><Icon n="chevron" s={15} c={T.dim} /></div>
      </div>
      {abierto && <div style={{ padding: "0 18px 18px" }}>{children}</div>}
    </div>
  );
}
function AddBtn({ onClick, label }) {
  return (
    <button onClick={onClick} style={{ marginTop: 10, background: "none", border: "none", padding: "6px 0", cursor: "pointer", color: T.accent, fontFamily: T.ui, fontSize: 12.5, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
      <Icon n="plus" s={14} c={T.accent} /> {label}
    </button>
  );
}
function Del({ onClick, s = 30 }) {
  return (
    <button aria-label="Eliminar" onClick={onClick} style={{ width: s, height: s, flexShrink: 0, background: "none", border: "none", borderRadius: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.7 }}>
      <Icon n="x" s={13} c={T.dim} />
    </button>
  );
}
function Vacio({ txt }) { return <div style={{ fontFamily: T.ui, fontSize: 11.5, color: T.dim, textAlign: "center", padding: "6px 0 10px", lineHeight: 1.5 }}>{txt}</div>; }

const STORAGE_KEY = "economizalo-v1";
// Repara ids duplicados o vacíos (versiones antiguas usaban un generador que podía colisionar)
function normalizarIds(dd) {
  const vistos = new Set();
  const arreglaLista = (arr) => { if (!Array.isArray(arr)) return; arr.forEach((it) => { if (!it || typeof it !== "object") return; if (!it.id || vistos.has(it.id)) it.id = uid(); vistos.add(it.id); if (Array.isArray(it.reservas)) it.reservas.forEach((r) => { if (r && (!r.id || vistos.has(r.id))) r.id = uid(); if (r) vistos.add(r.id); }); if (Array.isArray(it.conceptos)) it.conceptos.forEach((x) => { if (x && (!x.id || vistos.has(x.id))) x.id = uid(); if (x) vistos.add(x.id); if (Array.isArray(x.pagos)) x.pagos.forEach((p) => { if (p && (!p.id || vistos.has(p.id))) p.id = uid(); if (p) vistos.add(p.id); }); }); if (Array.isArray(it.articulos)) it.articulos.forEach((a) => { if (a && (!a.id || vistos.has(a.id))) a.id = uid(); if (a) vistos.add(a.id); }); }); };
  ["bancos", "inversiones", "ingresos", "objetivos", "fijos", "variables", "anuales", "inmuebles", "deudas", "presupuestos"].forEach((k) => arreglaLista(dd[k]));
  Object.values(dd.puntuales || {}).forEach(arreglaLista);
  Object.values(dd.ingresosMes || {}).forEach(arreglaLista);
  return dd;
}
// Repara referencias a bancos/bolsas que ya no existen (p. ej. tras la reparación de ids duplicados de versiones antiguas)
function sanearRefs(dd) {
  const bancos = dd.bancos || [];
  const hay = (id) => bancos.some((b) => b.id === id);
  const unico = bancos.length === 1 ? bancos[0].id : null;
  const arregla = (v) => (v && !hay(v) ? unico : v);
  (dd.deudas || []).forEach((x) => {
    if (x.saldoActual == null) x.saldoActual = numf(x.saldoBase != null ? x.saldoBase : x.importe);
    if (x.capitalInicial == null) x.capitalInicial = x.saldoActual;
    if (x.tin == null) x.tin = 0;
    if (x.plazoAnios == null) x.plazoAnios = x.cuotaMensual > 0 && x.saldoActual > 0 ? Math.round((x.saldoActual / x.cuotaMensual) / 12 * 10) / 10 : 0;
    if (x.mesBase == null) x.mesBase = dd.mes != null ? dd.mes : 0;
    delete x.importe; delete x.saldoBase; delete x.cuotaMensual;
  });
  (dd.objetivos || []).forEach((o) => { o.banco = arregla(o.banco); });
  (dd.fijos || []).forEach((g) => { g.banco = arregla(g.banco); });
  (dd.variables || []).forEach((g) => { g.banco = arregla(g.banco); });
  if (dd.criterios) {
    dd.criterios.bancoNomina = arregla(dd.criterios.bancoNomina);
    dd.criterios.autoAnualBanco = arregla(dd.criterios.autoAnualBanco);
    dd.criterios.fondoBanco = arregla(dd.criterios.fondoBanco);
    const bolsas = bancos.flatMap((b) => (b.reservas || []).map((r) => r.id));
    if (dd.criterios.proBolsa && !bolsas.includes(dd.criterios.proBolsa)) dd.criterios.proBolsa = null;
  }
  return dd;
}
function migrarTiempo(dd) {
  if (dd.mes == null || dd.mes >= 1000) return dd; // ya es absoluto (o vacío)
  const A = new Date().getFullYear();
  const abs = (m) => A * 12 + (parseInt(m) || 0);
  const reclave = (obj) => { const r = {}; Object.keys(obj || {}).forEach((k) => { r[String(abs(k))] = obj[k]; }); return r; };
  dd.mes = abs(dd.mes);
  dd.mesActivo = dd.mesActivo != null ? abs(dd.mesActivo) : dd.mes;
  dd.cerrados = (dd.cerrados || []).map(abs);
  if (dd.plan) { if (dd.plan.mes != null) dd.plan.mes = abs(dd.plan.mes); if (dd.plan.origen != null) dd.plan.origen = abs(dd.plan.origen); }
  dd.puntuales = reclave(dd.puntuales);
  dd.ingresosMes = reclave(dd.ingresosMes);
  dd.provisionPagos = reclave(dd.provisionPagos);
  (dd.anuales || []).forEach((cc) => (cc.conceptos || []).forEach((x) => (x.pagos || []).forEach((p) => { if (p.mes != null) p.mes = abs(p.mes); })));
  (dd.objetivos || []).forEach((o) => { if (o.aportaciones) o.aportaciones = reclave(o.aportaciones); });
  (dd.deudas || []).forEach((x) => { if (x.mesBase != null && x.mesBase < 1000) x.mesBase = abs(x.mesBase); });
  return dd;
}
function cargarDatos() { try { const s = localStorage.getItem(STORAGE_KEY); return s ? sanearRefs(migrarTiempo(normalizarIds({ ...VACIO, ...JSON.parse(s) }))) : VACIO; } catch (e) { return VACIO; } }
function guardarDatos(dd) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(dd)); } catch (e) {} }

function App() {
  const [d, setD] = useState(() => { const x = cargarDatos(); return { ...x, mes: nuevoMes() }; });
  const [tab, setTab] = useState("dinero");
  const [abiertos, setAbiertos] = useState({});
  const [ajustes, setAjustes] = useState(false);
  const [guia, setGuia] = useState(false);
  const [, setTick] = useState(0);
  useEffect(() => {
    aplicarTema(prefiereOscuro());
    let mq; const onChange = (e) => { aplicarTema(e.matches); setTick((t) => t + 1); };
    try { mq = window.matchMedia("(prefers-color-scheme: dark)"); mq.addEventListener ? mq.addEventListener("change", onChange) : mq.addListener(onChange); } catch (e) {}
    return () => { try { mq && (mq.removeEventListener ? mq.removeEventListener("change", onChange) : mq.removeListener(onChange)); } catch (e) {} };
  }, []);
  useEffect(() => { guardarDatos(d); }, [d]);
  const upd = (fn) => setD((prev) => { const c = JSON.parse(JSON.stringify(prev)); fn(c); return c; });
  const tog = (k) => setAbiertos((s) => ({ ...s, [k]: !s[k] }));
  const irACriterio = (k, id) => { setAbiertos((s) => ({ ...s, crit: true, [k]: true })); setTimeout(() => { const el = document.getElementById(id); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 80); };
  const n = numf;
  const factor = (b) => (b.compartida ? 0.5 : 1);
  const vacio = d.bancos.length === 0 && d.ingresos.length === 0;
  const mostrarTutorial = vacio && !d.onboarded;

  const saldoTotal = d.bancos.reduce((a, b) => a + n(b.saldo) * factor(b), 0);
  const nominaRef = d.ingresos.find((g) => g.nomina)?.importe || d.ingresos[0]?.importe || 0;
  const ingresoMes = d.ingresos.reduce((a, g) => a + n(g.importe), 0);
  // Prorrateo de anuales (se calcula antes porque puede generar un gasto fijo automático)
  // Solo cuentan los pagos del año que se está mirando: en enero los anuales vuelven a estar pendientes.
  const pagadoConcepto = (x) => (x.pagos || []).filter((p) => anioDe(p.mes) === anioDe(d.mes)).reduce((a, p) => a + n(p.importe), 0);
  const anualTotal = d.anuales.reduce((a, c) => a + c.conceptos.reduce((s, x) => s + n(x.importe), 0), 0);
  const anualPagado = d.anuales.reduce((a, c) => a + c.conceptos.reduce((s, x) => s + pagadoConcepto(x), 0), 0);
  const anualPendiente = anualTotal - anualPagado;
  const mesAnioActual = ((d.mes % 12) + 12) % 12;
  let _mrest = d.criterios.proMesLimite - mesAnioActual + 1; if (_mrest < 1) _mrest += 12;
  const mesesRest = Math.max(1, _mrest);
  const todasBolsas = d.bancos.flatMap((b) => b.reservas.map((r) => ({ id: r.id, importe: n(r.importe), label: `${b.nombre} · ${r.nombre || "bolsa"}` })));
  const bolsaSel = todasBolsas.find((x) => x.id === d.criterios.proBolsa);
  const reservaBolsa = bolsaSel ? bolsaSel.importe : 0;
  // Pagas extra: cada una aporta un % a la reserva de anuales. Las FUTURAS (aún no aportadas) reducen lo que hay que apartar cada mes.
  const anioAct = anioDe(d.mes);
  const pagasExtra = d.criterios.pagasExtra || [];
  const aporteExtra = (pe) => n(pe.bruto) * (n(d.criterios.proExtraPct) / 100);
  const claveExtra = (pe, anio) => pe.id + "@" + anio;
  const extraHecha = (pe) => (d.provisionExtra || {})[claveExtra(pe, anioAct)] != null;
  const mesAbsPaga = (pe) => anioAct * 12 + (((n(pe.mes) % 12) + 12) % 12);
  // Marca una paga extra como aportada este año: suma (o resta) su parte a la bolsa de reserva.
  const toggleExtra = (pe) => upd((c) => {
    const clave = claveExtra(pe, anioDe(c.mes));
    const aporte = numf(pe.bruto) * (numf(c.criterios.proExtraPct) / 100);
    c.provisionExtra = c.provisionExtra || {};
    const aplica = (delta) => { const id = c.criterios.proBolsa; if (!id) return; c.bancos.forEach((b) => { const r = (b.reservas || []).find((x) => x.id === id); if (r) r.importe = Math.max(0, numf(r.importe) + delta); }); };
    if (c.provisionExtra[clave] != null) { aplica(-numf(c.provisionExtra[clave])); delete c.provisionExtra[clave]; }
    else { c.provisionExtra[clave] = aporte; aplica(aporte); }
  });
  const extrasFuturas = pagasExtra.filter((pe) => !extraHecha(pe) && mesAbsPaga(pe) >= d.mes).reduce((a, pe) => a + aporteExtra(pe), 0);
  const extraFactor = extrasFuturas; // compat con textos existentes
  const apartarAnual = red(Math.max(0, anualPendiente - reservaBolsa - extrasFuturas) / mesesRest, n(d.criterios.proRedondeo));

  const cuotaObj = (o) => Math.max(0, (n(o.meta) - n(o.ahorrado))) / Math.max(1, n(o.meses));
  const cuotaObjRed = (o) => red(cuotaObj(o), 50);
  const bancoExiste = (id) => !!id && d.bancos.some((b) => b.id === id);
  // Un objetivo automatizado genera un gasto fijo (la cuota) y una bolsa de reserva (lo ahorrado) en su banco
  const objsAuto = d.objetivos.filter((o) => o.auto && bancoExiste(o.banco));
  const fijosObjetivo = objsAuto.map((o) => ({ id: "obj-" + o.id, objetivoId: o.id, nombre: "Ahorro: " + (o.nombre || "objetivo"), importe: cuotaObjRed(o), banco: o.banco, esObjetivo: true, pagados: Object.keys(o.aportaciones || {}).map(Number) }));
  // La provisión de anuales automatizada también es un gasto fijo
  const bancoAnualOk = bancoExiste(d.criterios.autoAnualBanco);
  const provisionAnual = d.criterios.autoAnual && bancoAnualOk ? [{ id: "anual-auto", nombre: "Provisión gastos anuales", importe: apartarAnual, banco: d.criterios.autoAnualBanco, esAnual: true, pagados: Object.keys(d.provisionPagos || {}).map(Number) }] : [];
  const fijosAuto = [...fijosObjetivo, ...provisionAnual];
  const fijosEfectivos = [...d.fijos, ...fijosAuto];
  const totFijos = fijosEfectivos.reduce((a, g) => a + n(g.importe), 0);
  const totVar = d.variables.reduce((a, g) => a + n(g.importe), 0);
  // Bolsas de reserva: las manuales + una bolsa por cada objetivo automatizado (su ahorrado)
  const bolsasObjetivo = objsAuto.map((o) => ({ id: "bolsaobj-" + o.id, nombre: "Objetivo: " + (o.nombre || ""), importe: n(o.ahorrado), banco: o.banco, esObjetivo: true }));
  const reservasManual = d.bancos.reduce((a, b) => a + b.reservas.reduce((x, r) => x + n(r.importe), 0) * factor(b), 0);
  const reservasObjetivo = bolsasObjetivo.reduce((a, x) => { const b = d.bancos.find((y) => y.id === x.banco); return a + x.importe * (b ? factor(b) : 1); }, 0);
  const reservasTotal = reservasManual + reservasObjetivo;
  // Valor de inversión según el tipo de activo
  const calcInv = (i) => i.soloPos ? { invertido: n(i.valor), valor: n(i.valor) } : TIPOS_UNIDADES.includes(i.tipo) ? { invertido: n(i.cantidad) * n(i.precioMedio), valor: n(i.cantidad) * n(i.precioActual) } : { invertido: n(i.invertido), valor: n(i.valor) };
  const invInvertido = d.inversiones.reduce((a, i) => a + calcInv(i).invertido, 0);
  const invValor = d.inversiones.reduce((a, i) => a + calcInv(i).valor, 0);
  const totFijosManual = d.fijos.reduce((a, g) => a + n(g.importe), 0);
  // El fondo de emergencia se calcula SOLO con los gastos fijos reales (sin objetivos ni provisión de anuales),
  // por un margen de meses y con un redondeo, ambos en Criterios.
  const fijosConIncr = totFijosManual * (1 + n(d.criterios.fondoIncrPct) / 100);
  const fondoEmergencia = red(n(d.criterios.mesesEmergencia) * fijosConIncr, n(d.criterios.fondoRedondeo));
  // Bolsa automática del fondo de emergencia en el banco elegido (informativa: el fondo ya se descuenta aparte del disponible global)
  const bolsaFondo = bancoExiste(d.criterios.fondoBanco) ? [{ id: "fondo-auto", nombre: "Fondo de emergencia", importe: fondoEmergencia, banco: d.criterios.fondoBanco, esFondo: true }] : [];
  const bolsasAuto = [...bolsasObjetivo, ...bolsaFondo];
  const disponible = saldoTotal - reservasTotal - fondoEmergencia;
  // Separar cuentas propias de compartidas: el disponible real solo debe contar lo que controla el usuario
  const reservasDe = (b) => (b.reservas || []).reduce((a, r) => a + n(r.importe), 0) + bolsasObjetivo.filter((x) => x.banco === b.id).reduce((a, x) => a + n(x.importe), 0);
  const bancosPropios = d.bancos.filter((b) => !b.compartida);
  const bancosComp = d.bancos.filter((b) => b.compartida);
  const saldoPropio = bancosPropios.reduce((a, b) => a + n(b.saldo), 0);
  const reservasPropias = bancosPropios.reduce((a, b) => a + reservasDe(b), 0);
  const disponiblePropio = saldoPropio - reservasPropias - fondoEmergencia;
  const compartidas = bancosComp.map((b) => { const mio = n(b.saldo) * 0.5; const resMio = reservasDe(b) * 0.5; return { id: b.id, nombre: b.nombre || "cuenta común", saldo: n(b.saldo), mio, resMio, dispMio: mio - resMio }; });
  const compSaldoMio = compartidas.reduce((a, x) => a + x.mio, 0);
  const compDispMio = compartidas.reduce((a, x) => a + x.dispMio, 0);

  const cuotaObjTotal = red(d.objetivos.reduce((a, o) => a + cuotaObj(o), 0), 50);
  const cuotaObjAutoTotal = objsAuto.reduce((a, o) => a + cuotaObjRed(o), 0);
  const totalPresup = (p) => { const base = (p.articulos || []).reduce((a, ar) => a + n(ar.uds) * n(ar.precio), 0); return base * (1 + n(p.imprevistos) / 100); };

  const pendientes = [];
  if (d.ingresos.length > 0 && !d.ingresos.some((g) => g.nomina)) pendientes.push("Marca con N tu nómina de referencia en Ingresos.");
  if (d.bancos.length > 0 && (d.fijos.length + d.variables.length) > 0 && !bancoExiste(d.criterios.bancoNomina)) pendientes.push("Elige en Criterios → Nómina en qué banco cobras.");
  if ([...d.fijos, ...d.variables].some((g) => !bancoExiste(g.banco))) pendientes.push("Asigna banco de pago a todos los gastos (para el reparto).");
  const gastoCorriente = totFijos + totVar; // totFijos ya incluye el ahorro automatizado (objetivos + provisión anuales)
  const ahorroLibre = ingresoMes - gastoCorriente;
  const inmueblesTotal = (d.inmuebles || []).reduce((a, i) => a + n(i.valor), 0);
  const deudasTotal = (d.deudas || []).reduce((a, x) => a + saldoDeuda(x, d.mes), 0);
  const cuotasDeuda = (d.deudas || []).reduce((a, x) => a + analizarDeuda(x).cuota, 0);
  const patrimonio = saldoTotal + invValor + inmueblesTotal - deudasTotal;
  const hayCompartidas = d.bancos.some((b) => b.compartida);
  const bancoOpts = d.bancos.map((b) => ({ v: b.id, l: b.nombre || "banco" }));
  const bancoOptsN = [{ v: "", l: "—" }, ...bancoOpts];
  const nombreBanco = (id) => d.bancos.find((b) => b.id === id)?.nombre || "—";

  const cargarEjemplo = () => { const e = JSON.parse(JSON.stringify(EJEMPLO)); e.onboarded = true; setD(e); };
  const empezarCero = () => { upd((c) => { c.onboarded = true; }); setAbiertos((s) => ({ ...s, bancos: true })); };
  const exportar = () => {
    try { const blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob); const a = document.createElement("a");
      a.href = url; a.download = `economizalo-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    } catch (e) { alert("No se pudo exportar."); }
  };
  const importar = (e) => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => { try { const obj = JSON.parse(r.result); setD({ ...VACIO, ...obj, onboarded: true }); setAjustes(false); } catch (err) { alert("El archivo no es una copia válida."); } };
    r.readAsText(file);
  };
  const borrarTodo = () => { if (confirm("¿Borrar todos tus datos y empezar de cero? Exporta antes una copia si quieres conservarlos.")) { setD(JSON.parse(JSON.stringify(VACIO))); setAjustes(false); } };

  // Bloques de Tu dinero: el usuario decide su orden (Ajustes → Orden de los bloques)
  const ordenBloques = ordenValido(d.ordenBloques);
  const moverBloque = (k, dir) => upd((c) => { const o = ordenValido(c.ordenBloques); const i = o.indexOf(k), j = i + dir; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; c.ordenBloques = o; });
  const bloquesDinero = {
    banco: (
      <Bloque icon="banco" titulo="Bancos y saldos" total={saldoTotal} abierto={!!abiertos.bancos} onTog={() => tog("bancos")} onCrit={() => irACriterio("critFon", "crit-fon")} vacio={d.bancos.length === 0}>
        {d.bancos.length === 0 && <Vacio txt="Añade tus bancos con su saldo actual." />}
        {d.bancos.map((b) => {
          const resB = b.reservas.reduce((a, r) => a + n(r.importe), 0) + bolsasAuto.filter((x) => x.banco === b.id).reduce((a, x) => a + n(x.importe), 0);
          return (
            <div key={b.id} style={{ background: T.surface, borderRadius: 12, padding: 12, marginBottom: 10, border: `1px solid ${T.line}` }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <Campo value={b.nombre} alinear="left" ph="Nombre del banco" onChange={(v) => upd((c) => { c.bancos.find((x) => x.id === b.id).nombre = v; })} />
                <div style={{ flex: 1 }} />
                <Campo value={b.saldo} sufijo="€" ancho={110} onChange={(v) => upd((c) => { c.bancos.find((x) => x.id === b.id).saldo = v; })} />
                <Del onClick={() => upd((c) => { c.bancos = c.bancos.filter((x) => x.id !== b.id); })} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <button onClick={() => upd((c) => { const x = c.bancos.find((y) => y.id === b.id); x.compartida = !x.compartida; })} style={{ display: "flex", alignItems: "center", gap: 6, background: b.compartida ? `${T.accent}12` : "none", border: `1px solid ${b.compartida ? T.accent + "55" : T.border}`, borderRadius: 8, padding: "5px 9px", cursor: "pointer", color: b.compartida ? T.accent : T.dim, fontFamily: T.ui, fontSize: 10.5, fontWeight: 600 }}>
                  <Icon n="compartida" s={13} c={b.compartida ? T.accent : T.dim} /> Compartida
                </button>
                {b.compartida && <span style={{ fontFamily: T.mono, fontSize: 10, color: T.dim }}>tu parte {eur(n(b.saldo) * 0.5)}</span>}
              </div>
              <div style={{ paddingLeft: 10, borderLeft: `2px solid ${T.border}` }}>
                <div style={{ fontFamily: T.ui, fontSize: 9.5, color: T.dim, marginBottom: 7, display: "flex", alignItems: "center", gap: 5 }}><Icon n="reserva" s={12} c={T.dim} /> Bolsas</div>
                {b.reservas.map((r) => (
                  <div key={r.id} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                    <Campo value={r.nombre} alinear="left" ph="p. ej. Emergencia" onChange={(v) => upd((c) => { c.bancos.find((x) => x.id === b.id).reservas.find((y) => y.id === r.id).nombre = v; })} />
                    <div style={{ flex: 1 }} />
                    <Campo value={r.importe} sufijo="€" ancho={90} onChange={(v) => upd((c) => { c.bancos.find((x) => x.id === b.id).reservas.find((y) => y.id === r.id).importe = v; })} />
                    <Del onClick={() => upd((c) => { const bb = c.bancos.find((x) => x.id === b.id); bb.reservas = bb.reservas.filter((y) => y.id !== r.id); })} />
                  </div>
                ))}
                <button onClick={() => upd((c) => { c.bancos.find((x) => x.id === b.id).reservas.push({ id: uid(), nombre: "", importe: 0 }); })} style={{ background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 11, fontWeight: 600, cursor: "pointer", padding: "4px 0" }}>Añadir bolsa</button>
                {bolsasAuto.filter((x) => x.banco === b.id).map((x) => (
                  <div key={x.id} style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6, padding: "7px 9px", background: `${T.accentSoft}0f`, borderRadius: 8, border: `1px dashed ${T.accentSoft}55` }}>
                    <Icon n={x.esFondo ? "shield" : "objetivo"} s={13} c={T.accentSoft} />
                    <span style={{ flex: 1, fontFamily: T.ui, fontSize: 11.5, color: T.mid }}>{x.nombre}</span>
                    <span style={{ fontFamily: T.ui, fontSize: 8.5, fontWeight: 700, color: T.accentSoft, background: `${T.accentSoft}1e`, borderRadius: 4, padding: "2px 5px" }}>auto</span>
                    <span style={{ fontFamily: T.mono, fontSize: 12, fontWeight: 600, color: T.mid }}>{eur(x.importe)}</span>
                  </div>
                ))}
                <div style={{ fontFamily: T.mono, fontSize: 10.5, color: T.dim, marginTop: 4 }}>Disponible: <span style={{ color: T.accent }}>{eur(n(b.saldo) - resB)}</span></div>
              </div>
            </div>
          );
        })}
        <AddBtn label="Añadir banco" onClick={() => upd((c) => c.bancos.push({ id: uid(), nombre: "", saldo: 0, compartida: false, reservas: [] }))} />
      </Bloque>
    ),
    gasto: (
      <Bloque icon="gasto" titulo="Gastos mensuales" total={totFijos + totVar} abierto={!!abiertos.gm} onTog={() => tog("gm")} vacio={d.fijos.length === 0 && d.variables.length === 0 && fijosAuto.length === 0}>
        {d.fijos.length === 0 && d.variables.length === 0 && <Vacio txt="Añade tus gastos de cada mes." />}
        <SubLista d={d} upd={upd} campo="fijos" label="Fijos mensuales" total={d.fijos.reduce((a, g) => a + n(g.importe), 0)} bancoOpts={bancoOptsN} />
        {fijosAuto.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
              <span style={{ fontFamily: T.ui, fontSize: 11, fontWeight: 700, color: T.mid }}>Ahorro automático</span>
              <span style={{ fontFamily: T.mono, fontSize: 12, color: T.dim }}>{eur(fijosAuto.reduce((a, g) => a + n(g.importe), 0))}</span>
            </div>
            {fijosAuto.map((g) => (
              <div key={g.id} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, padding: "8px 10px", background: `${T.accentSoft}0f`, borderRadius: 9, border: `1px dashed ${T.accentSoft}55` }}>
                <Icon n={g.esAnual ? "anual" : "objetivo"} s={14} c={T.accentSoft} />
                <span style={{ flex: 1, fontFamily: T.ui, fontSize: 12.5, color: T.mid }}>{g.nombre}</span>
                <span style={{ fontFamily: T.ui, fontSize: 8.5, fontWeight: 700, color: T.accentSoft, background: `${T.accentSoft}1e`, borderRadius: 4, padding: "2px 5px" }}>auto</span>
                <span style={{ fontFamily: T.mono, fontSize: 9.5, color: T.dim, background: T.surface2, borderRadius: 5, padding: "2px 6px" }}>{nombreBanco(g.banco)}</span>
                <span style={{ fontFamily: T.mono, fontSize: 12.5, fontWeight: 600, color: T.mid }}>{eur(g.importe)}</span>
              </div>
            ))}
          </div>
        )}
        <SubLista d={d} upd={upd} campo="variables" label="Prescindibles" total={totVar} bancoOpts={bancoOptsN} />
      </Bloque>
    ),
    anual: (
      <Bloque icon="anual" titulo="Gastos anuales" total={anualTotal} sufTotal="/año" abierto={!!abiertos.ga} onTog={() => tog("ga")} onCrit={() => irACriterio("critAnu", "crit-anu")} vacio={d.anuales.length === 0}>
        {d.anuales.length === 0 && <Vacio txt="Agrupa tus gastos anuales por bloques." />}
        {d.anuales.map((cat) => {
          const tot = cat.conceptos.reduce((a, x) => a + n(x.importe), 0); const pag = cat.conceptos.reduce((a, x) => a + pagadoConcepto(x), 0);
          return (
            <div key={cat.id} style={{ background: T.surface, borderRadius: 12, padding: 12, marginBottom: 10, border: `1px solid ${T.line}` }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
                <Campo value={cat.nombre} alinear="left" ph="Nombre del bloque" onChange={(v) => upd((c) => { c.anuales.find((x) => x.id === cat.id).nombre = v; })} />
                <div style={{ flex: 1 }} />
                <span style={{ fontFamily: T.mono, fontSize: 11, color: T.dim }}>{eur(pag)}/{eur(tot)}</span>
                <Del onClick={() => upd((c) => { c.anuales = c.anuales.filter((x) => x.id !== cat.id); })} />
              </div>
              {cat.conceptos.map((x) => {
                const pg = pagadoConcepto(x); const pct = n(x.importe) > 0 ? Math.min(100, (pg / n(x.importe)) * 100) : 0; const pagadoEsteMes = x.pagos.some((p) => p.mes === d.mes);
                return (
                  <div key={x.id} style={{ marginBottom: 9, paddingLeft: 10, borderLeft: `2px solid ${T.border}` }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 5 }}>
                      <Campo value={x.nombre} alinear="left" ph="Concepto" onChange={(v) => upd((c) => { c.anuales.find((y) => y.id === cat.id).conceptos.find((z) => z.id === x.id).nombre = v; })} />
                      <div style={{ flex: 1 }} />
                      <Campo value={x.importe} sufijo="€" ancho={88} onChange={(v) => upd((c) => { c.anuales.find((y) => y.id === cat.id).conceptos.find((z) => z.id === x.id).importe = v; })} />
                      <Del s={26} onClick={() => upd((c) => { const cc = c.anuales.find((y) => y.id === cat.id); cc.conceptos = cc.conceptos.filter((z) => z.id !== x.id); })} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, height: 5, background: T.surface2, borderRadius: 3, overflow: "hidden" }}><div style={{ width: pct + "%", height: "100%", background: pct >= 100 ? T.accent : T.warn, borderRadius: 3 }} /></div>
                      <span style={{ fontFamily: T.mono, fontSize: 9.5, color: T.dim, width: 66, textAlign: "right" }}>{eur(pg)}/{eur(x.importe)}</span>
                      <button onClick={() => upd((c) => { const z = c.anuales.find((y) => y.id === cat.id).conceptos.find((w) => w.id === x.id); if (pagadoEsteMes) { z.pagos = z.pagos.filter((p) => p.mes !== d.mes); } else { const pend = n(z.importe) - z.pagos.filter((p) => anioDe(p.mes) === anioDe(c.mes)).reduce((a, p) => a + n(p.importe), 0); z.pagos.push({ id: uid(), mes: d.mes, importe: Math.max(0, pend) }); } })} style={{ fontFamily: T.ui, fontSize: 10, fontWeight: 700, border: "none", borderRadius: 7, padding: "5px 9px", cursor: "pointer", background: pagadoEsteMes ? `${T.accent}18` : T.surface2, color: pagadoEsteMes ? T.accent : T.mid }}>{pagadoEsteMes ? "✓ " + mesNom(d.mes) : "Pagar"}</button>
                    </div>
                    {pagadoEsteMes && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5 }}>
                        <span style={{ fontFamily: T.ui, fontSize: 9.5, color: T.dim }}>Pagado en {mesNom(d.mes)}</span>
                        <Campo value={x.pagos.find((p) => p.mes === d.mes).importe} sufijo="€" ancho={92} onChange={(v) => upd((c) => { const z = c.anuales.find((y) => y.id === cat.id).conceptos.find((w) => w.id === x.id); const p = z.pagos.find((q) => q.mes === c.mes); if (p) p.importe = v; })} />
                      </div>
                    )}
                    {x.pagos.some((p) => anioDe(p.mes) === anioDe(d.mes)) && <div style={{ fontFamily: T.mono, fontSize: 9.5, color: T.dim, marginTop: 4 }}>{x.pagos.filter((p) => anioDe(p.mes) === anioDe(d.mes)).map((p) => mesNom(p.mes) + " " + eur(p.importe)).join(" · ")}</div>}
                  </div>
                );
              })}
              <button onClick={() => upd((c) => { c.anuales.find((y) => y.id === cat.id).conceptos.push({ id: uid(), nombre: "", importe: 0, pagos: [] }); })} style={{ background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 11, fontWeight: 600, cursor: "pointer", padding: "4px 0", marginLeft: 10 }}>Añadir concepto</button>
            </div>
          );
        })}
        <AddBtn label="Añadir bloque" onClick={() => upd((c) => c.anuales.push({ id: uid(), nombre: "", conceptos: [] }))} />
      </Bloque>
    ),
    objetivo: (
      <Bloque icon="objetivo" titulo="Objetivos de ahorro" total={d.objetivos.reduce((a, o) => a + n(o.meta), 0)} abierto={!!abiertos.obj} onTog={() => tog("obj")} vacio={d.objetivos.length === 0}>
        {d.objetivos.length === 0 && <Vacio txt="Define una meta y te digo cuánto apartar al mes." />}
        {d.objetivos.map((o) => {
          const rest = Math.max(0, n(o.meta) - n(o.ahorrado)); const pct = n(o.meta) > 0 ? Math.min(100, (n(o.ahorrado) / n(o.meta)) * 100) : 0;
          return (
            <div key={o.id} style={{ background: T.surface, borderRadius: 12, padding: 12, marginBottom: 8, border: `1px solid ${T.line}` }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <Campo value={o.nombre} alinear="left" ph="Nombre del objetivo" onChange={(v) => upd((c) => { c.objetivos.find((x) => x.id === o.id).nombre = v; })} />
                <Del onClick={() => upd((c) => { c.objetivos = c.objetivos.filter((x) => x.id !== o.id); })} />
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Meta</div><Campo value={o.meta} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.objetivos.find((x) => x.id === o.id).meta = v; })} /></div>
                <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Ahorrado</div><Campo value={o.ahorrado} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.objetivos.find((x) => x.id === o.id).ahorrado = v; })} /></div>
                <div style={{ width: 60 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Meses</div><Campo value={o.meses} ancho="100%" onChange={(v) => upd((c) => { c.objetivos.find((x) => x.id === o.id).meses = v; })} /></div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span style={{ fontFamily: T.ui, fontSize: 10, color: T.dim }}>Ahorra en</span>
                <Sel value={bancoExiste(o.banco) ? o.banco : ""} onChange={(v) => upd((c) => { c.objetivos.find((x) => x.id === o.id).banco = v || null; })} opciones={bancoOptsN} ancho={150} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, padding: "8px 10px", background: o.auto ? `${T.accent}0d` : T.surface2, borderRadius: 9, border: `1px solid ${o.auto ? T.accent + "33" : T.line}` }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: T.ui, fontSize: 12, color: T.text, fontWeight: 600 }}>Automatizar</div>
                  <div style={{ fontFamily: T.ui, fontSize: 10, color: T.dim, lineHeight: 1.4 }}>{o.auto && bancoExiste(o.banco) ? `Bolsa en ${nombreBanco(o.banco)} · ${eur(cuotaObjRed(o))}/mes en fijos` : "Crea su bolsa y su gasto fijo"}</div>
                </div>
                <Toggle on={!!o.auto} onClick={() => upd((c) => { const x = c.objetivos.find((y) => y.id === o.id); x.auto = !x.auto; if (x.auto && !c.bancos.some((b) => b.id === x.banco)) x.banco = c.bancos[0]?.id || null; })} />
              </div>
              {o.auto && !bancoExiste(o.banco) && (
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8, padding: "7px 10px", background: `${T.warn}10`, borderRadius: 8, border: `1px solid ${T.warn}44` }}>
                  <Icon n="info" s={14} c={T.warn} />
                  <span style={{ fontFamily: T.ui, fontSize: 10.5, color: T.warn, lineHeight: 1.4 }}>Elige un banco para automatizarlo.</span>
                </div>
              )}
              <div style={{ height: 5, background: T.surface2, borderRadius: 3, overflow: "hidden", marginBottom: 6 }}><div style={{ width: pct + "%", height: "100%", background: T.accent, borderRadius: 3 }} /></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.dim }}>faltan {eur(rest)}</span><span style={{ fontFamily: T.mono, fontSize: 11, color: T.accent, fontWeight: 600 }}>cuota {eur(cuotaObj(o))}/mes</span></div>
            </div>
          );
        })}
        <AddBtn label="Añadir objetivo" onClick={() => upd((c) => c.objetivos.push({ id: uid(), nombre: "", meta: 0, ahorrado: 0, meses: 12, banco: d.bancos[0]?.id || null, auto: false }))} />
      </Bloque>
    ),
    inversion: (
      <Bloque icon="inversion" titulo="Inversiones" total={invValor} abierto={!!abiertos.inv} onTog={() => tog("inv")} vacio={d.inversiones.length === 0}>
        {d.inversiones.length === 0 && <Vacio txt="Añade tus fondos, ETFs o acciones." />}
        {d.inversiones.map((i) => {
          const tipo = TIPOS_ACTIVO[i.tipo] || TIPOS_ACTIVO.etf; const porUds = TIPOS_UNIDADES.includes(i.tipo);
          const pos = calcInv(i); const plus = pos.valor - pos.invertido; const pct = pos.invertido > 0 ? (plus / pos.invertido) * 100 : 0;
          return (
            <div key={i.id} style={{ background: T.surface, borderRadius: 12, padding: 12, marginBottom: 8, border: `1px solid ${T.line}`, borderLeft: `3px solid ${tipo.color}` }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <Campo value={i.nombre} alinear="left" ph="Nombre del activo" onChange={(v) => upd((c) => { c.inversiones.find((x) => x.id === i.id).nombre = v; })} />
                <Del onClick={() => upd((c) => { c.inversiones = c.inversiones.filter((x) => x.id !== i.id); })} />
              </div>
              <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 9 }}>
                {Object.entries(TIPOS_ACTIVO).map(([id, t]) => (
                  <button key={id} onClick={() => upd((c) => { c.inversiones.find((x) => x.id === i.id).tipo = id; })} style={{ padding: "4px 9px", borderRadius: 7, border: `1px solid ${i.tipo === id ? t.color : T.border}`, cursor: "pointer", fontFamily: T.ui, fontSize: 10.5, fontWeight: 600, background: i.tipo === id ? `${t.color}18` : "transparent", color: i.tipo === id ? t.color : T.dim }}>{t.icono} {t.label}</button>
                ))}
              </div>
              {i.soloPos ? (
                <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Posición actual</div><Campo value={i.valor} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.inversiones.find((x) => x.id === i.id).valor = v; })} /></div>
              ) : porUds ? (
                <>
                  <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                    <div style={{ width: 62 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Ticker</div><Campo value={i.ticker || ""} alinear="left" ph="—" onChange={(v) => upd((c) => { c.inversiones.find((x) => x.id === i.id).ticker = v.toUpperCase(); })} /></div>
                    <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Cantidad</div><Campo value={i.cantidad} ancho="100%" onChange={(v) => upd((c) => { c.inversiones.find((x) => x.id === i.id).cantidad = v; })} /></div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Precio medio</div><Campo value={i.precioMedio} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.inversiones.find((x) => x.id === i.id).precioMedio = v; })} /></div>
                    <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Precio actual</div><Campo value={i.precioActual} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.inversiones.find((x) => x.id === i.id).precioActual = v; })} /></div>
                  </div>
                </>
              ) : (
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Invertido</div><Campo value={i.invertido} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.inversiones.find((x) => x.id === i.id).invertido = v; })} /></div>
                  <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Valor actual</div><Campo value={i.valor} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.inversiones.find((x) => x.id === i.id).valor = v; })} /></div>
                </div>
              )}
              {(!porUds || i.soloPos) && (
                <button onClick={() => upd((c) => { const x = c.inversiones.find((y) => y.id === i.id); x.soloPos = !x.soloPos; if (x.soloPos) x.invertido = x.valor; })} style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 9, background: i.soloPos ? `${T.accent}12` : "none", border: `1px solid ${i.soloPos ? T.accent + "44" : T.border}`, borderRadius: 8, padding: "6px 10px", cursor: "pointer", width: "100%" }}>
                  <div style={{ width: 15, height: 15, borderRadius: 4, border: `1.5px solid ${i.soloPos ? T.accent : T.border}`, background: i.soloPos ? T.accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i.soloPos && <Icon n="check" s={10} c={T.onAccent} sw={3} />}</div>
                  <span style={{ fontFamily: T.ui, fontSize: 10.5, color: i.soloPos ? T.accent : T.mid, textAlign: "left", lineHeight: 1.35 }}>Solo posición, sin rentabilidad</span>
                </button>
              )}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 9, paddingTop: 8, borderTop: `1px solid ${T.line}` }}>
                <span style={{ fontFamily: T.mono, fontSize: 11, color: T.dim }}>valor {eur(pos.valor)}</span>
                {i.soloPos
                  ? <span style={{ fontFamily: T.ui, fontSize: 10, color: T.dim }}>solo saldo</span>
                  : <span style={{ fontFamily: T.mono, fontSize: 11.5, fontWeight: 600, color: plus >= 0 ? T.accent : T.neg }}>{plus >= 0 ? "+" : ""}{eur(plus)} · {plus >= 0 ? "+" : ""}{pct.toFixed(1)}%</span>}
              </div>
            </div>
          );
        })}
        <AddBtn label="Añadir inversión" onClick={() => upd((c) => c.inversiones.push({ id: uid(), nombre: "", tipo: "etf", ticker: "", cantidad: 0, precioMedio: 0, precioActual: 0, invertido: 0, valor: 0, soloPos: false }))} />
      </Bloque>
    ),
    ingreso: (
      <Bloque icon="ingreso" titulo="Ingresos base" total={ingresoMes} abierto={!!abiertos.ing} onTog={() => tog("ing")} onCrit={() => irACriterio("critNom", "crit-nom")} vacio={d.ingresos.length === 0}>
        {d.ingresos.length === 0 && <Vacio txt="Añade tus ingresos mensuales." />}
        {d.ingresos.map((g) => (
          <div key={g.id} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <button onClick={() => upd((c) => { c.ingresos.forEach((x) => { if (x.id === g.id) x.nomina = !x.nomina; }); })} style={{ width: 30, height: 30, flexShrink: 0, borderRadius: 8, border: "none", cursor: "pointer", background: g.nomina ? `${T.accent}18` : T.surface2, color: g.nomina ? T.accent : T.dim, fontFamily: T.ui, fontSize: 10, fontWeight: 700 }} title="Nómina de referencia">N</button>
            <Campo value={g.nombre} alinear="left" ph="Concepto" onChange={(v) => upd((c) => { c.ingresos.find((x) => x.id === g.id).nombre = v; })} />
            <div style={{ flex: 1 }} />
            <Campo value={g.importe} sufijo="€" ancho={100} onChange={(v) => upd((c) => { c.ingresos.find((x) => x.id === g.id).importe = v; })} />
            <Del onClick={() => upd((c) => { c.ingresos = c.ingresos.filter((x) => x.id !== g.id); })} />
          </div>
        ))}
        <AddBtn label="Añadir ingreso" onClick={() => upd((c) => c.ingresos.push({ id: uid(), nombre: "", importe: 0, nomina: d.ingresos.length === 0 }))} />
      </Bloque>
    ),
    deuda: (
      <Bloque icon="deuda" titulo="Deudas" total={deudasTotal} abierto={!!abiertos.pat} onTog={() => tog("pat")} vacio={!(d.deudas || []).length}>
        {!(d.deudas || []).length && <Vacio txt="Añade tus préstamos." />}
        {(d.deudas || []).map((x) => {
          const a = analizarDeuda(x);
          const hoy = saldoDeuda(x, d.mes);
          const mesB = x.mesBase != null ? parseInt(x.mesBase) : d.mes;
          const aniosRest = Math.floor(a.cuotasRestantes / 12), mesesRest = a.cuotasRestantes % 12;
          const interesMes = hoy * (numf(x.tin) / 100 / 12);
          return (
            <div key={x.id} style={{ background: T.surface, borderRadius: 12, padding: 12, marginBottom: 8, border: `1px solid ${T.line}` }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <Campo value={x.nombre} alinear="left" ph="p. ej. Hipoteca" onChange={(v) => upd((c) => { c.deudas.find((y) => y.id === x.id).nombre = v; })} />
                <Del onClick={() => upd((c) => { c.deudas = c.deudas.filter((y) => y.id !== x.id); })} />
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Capital inicial</div><Campo value={x.capitalInicial} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.deudas.find((y) => y.id === x.id).capitalInicial = v; })} /></div>
                <div style={{ width: 78 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Plazo años</div><Campo value={x.plazoAnios} ancho="100%" onChange={(v) => upd((c) => { c.deudas.find((y) => y.id === x.id).plazoAnios = v; })} /></div>
                <div style={{ width: 70 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>TIN</div><Campo value={x.tin} sufijo="%" ancho="100%" onChange={(v) => upd((c) => { c.deudas.find((y) => y.id === x.id).tin = v; })} /></div>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Saldo actual</div><Campo value={x.saldoActual} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.deudas.find((y) => y.id === x.id).saldoActual = v; })} /></div>
                <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 9, color: T.dim, marginBottom: 3 }}>Ese saldo, en</div><Sel value={mesB} onChange={(v) => upd((c) => { c.deudas.find((y) => y.id === x.id).mesBase = parseInt(v); })} opciones={Array.from({ length: 25 }, (_, k) => d.mes - 18 + k).map((m) => ({ v: m, l: mesLbl(m) }))} ancho="100%" /></div>
              </div>
              <div style={{ background: `${T.accent}0c`, border: `1px solid ${T.accent}30`, borderRadius: 9, padding: "9px 11px", marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontFamily: T.ui, fontSize: 11, color: T.mid, fontWeight: 600 }}>Cuota calculada</span>
                  <span style={{ fontFamily: T.serif, fontSize: 20, color: T.accent }}>{a.cuota > 0 ? eur(a.cuota) : "—"}<span style={{ fontFamily: T.ui, fontSize: 11, color: T.dim }}>/mes</span></span>
                </div>
                <div style={{ fontFamily: T.ui, fontSize: 9.5, color: T.dim, marginTop: 3, lineHeight: 1.4 }}>Debe coincidir con la de tu banco.</div>
              </div>
              {a.cuota > 0 && (
                <>
                  <div style={{ height: 5, background: T.surface2, borderRadius: 3, overflow: "hidden", marginBottom: 6 }}><div style={{ width: a.pctPagado + "%", height: "100%", background: T.accent, borderRadius: 3 }} /></div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontFamily: T.mono, fontSize: 10, color: T.dim }}>saldo hoy · quedan {aniosRest > 0 ? `${aniosRest}a ` : ""}{mesesRest}m</span>
                    <span style={{ fontFamily: T.mono, fontSize: 12.5, fontWeight: 700, color: T.neg }}>{eur(hoy)}</span>
                  </div>
                  <div style={{ fontFamily: T.ui, fontSize: 9.5, color: T.dim, marginTop: 4, lineHeight: 1.4 }}>Próxima cuota: {eur(interesMes)} intereses · {eur(a.cuota - interesMes)} capital</div>
                </>
              )}
            </div>
          );
        })}
        <AddBtn label="Añadir deuda" onClick={() => upd((c) => { c.deudas = c.deudas || []; c.deudas.push({ id: uid(), nombre: "", capitalInicial: 0, saldoActual: 0, tin: 0, plazoAnios: 0, mesBase: c.mes }); })} />
        {cuotasDeuda > 0 && <div style={{ fontFamily: T.ui, fontSize: 10, color: T.dim, marginTop: 6, lineHeight: 1.4 }}>Si la cuota ya está en tus gastos fijos, no la dupliques.</div>}
      </Bloque>
    ),
  };

  return (
    <div style={{ background: T.bg, minHeight: "100vh", maxWidth: 480, margin: "0 auto", color: T.text, fontFamily: T.ui }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; } input::placeholder { color: ${T.dim}; }
        select { -webkit-appearance: none; appearance: none; }`}</style>

      <div style={{ padding: "18px 16px 10px", position: "sticky", top: 0, zIndex: 10, background: `${T.bg}f5`, backdropFilter: "blur(8px)", borderBottom: `1px solid ${T.line}` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 1 }}>
            <span style={{ fontFamily: T.ui, fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em", color: T.text }}>economíza</span>
            <span style={{ fontFamily: T.serif, fontSize: 22, color: T.accent }}>lo.</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: "4px 6px", boxShadow: T.shadow }}>
              <button onClick={() => upd((c) => { c.mes = c.mes - 1; })} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}><Icon n="chevL" s={16} c={T.dim} /></button>
              <div style={{ textAlign: "center", minWidth: 54 }}><div style={{ fontFamily: T.ui, fontSize: 12, fontWeight: 700, color: T.text, lineHeight: 1 }}>{mesNom(d.mes)}</div><div style={{ fontFamily: T.mono, fontSize: 8.5, color: T.dim, marginTop: 1 }}>{anioDe(d.mes)}</div></div>
              <button onClick={() => upd((c) => { c.mes = c.mes + 1; })} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}><Icon n="chevR" s={16} c={T.dim} /></button>
            </div>
            <button onClick={() => setAjustes(true)} style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 10, padding: "7px", cursor: "pointer", boxShadow: T.shadow, display: "flex" }}><Icon n="cog" s={17} c={T.mid} /></button>
          </div>
        </div>
      </div>

      {ajustes && (
        <div onClick={() => setAjustes(false)} style={{ position: "fixed", inset: 0, background: "rgba(30,20,14,0.42)", zIndex: 50, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: T.panel, width: "100%", maxWidth: 480, borderRadius: "20px 20px 0 0", padding: "20px 18px calc(30px + env(safe-area-inset-bottom))", boxShadow: "0 -4px 20px rgba(0,0,0,0.12)", maxHeight: "88vh", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <span style={{ fontFamily: T.serif, fontSize: 20, color: T.text }}>Ajustes</span>
              <button onClick={() => setAjustes(false)} style={{ background: T.surface2, border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon n="x" s={15} c={T.mid} /></button>
            </div>
            <div style={{ fontFamily: T.ui, fontSize: 10.5, fontWeight: 700, color: T.dim, marginBottom: 8 }}>Copia de seguridad</div>
            <button onClick={exportar} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "13px 14px", cursor: "pointer", marginBottom: 8 }}>
              <Icon n="descargar" s={19} c={T.accent} /><div style={{ textAlign: "left" }}><div style={{ fontFamily: T.ui, fontSize: 13, fontWeight: 600, color: T.text }}>Exportar copia</div></div>
            </button>
            <label style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "13px 14px", cursor: "pointer", marginBottom: 16 }}>
              <Icon n="subir" s={19} c={T.accent} /><div style={{ textAlign: "left" }}><div style={{ fontFamily: T.ui, fontSize: 13, fontWeight: 600, color: T.text }}>Importar copia</div></div>
              <input type="file" accept="application/json,.json" onChange={importar} style={{ display: "none" }} />
            </label>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
              <span style={{ fontFamily: T.ui, fontSize: 10.5, fontWeight: 700, color: T.dim }}>Orden de los bloques</span>
              {d.ordenBloques && ordenBloques.join() !== ORDEN_DEF.join() && <button onClick={() => upd((c) => { c.ordenBloques = null; })} style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: T.ui, fontSize: 11.5, fontWeight: 600, color: T.accent }}>Restablecer</button>}
            </div>
            <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "2px 6px 2px 14px", marginBottom: 16 }}>
              {ordenBloques.map((k, i) => (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 0", borderTop: i ? `1px solid ${T.line}` : "none" }}>
                  <span style={{ flex: 1, fontFamily: T.ui, fontSize: 13, color: T.text }}>{BLOQUES_DINERO.find(([x]) => x === k)[1]}</span>
                  {[[-1, "Subir", "rotate(180deg)"], [1, "Bajar", "none"]].map(([dir, et, rot]) => {
                    const off = (dir < 0 && i === 0) || (dir > 0 && i === ordenBloques.length - 1);
                    return <button key={dir} aria-label={`${et} ${BLOQUES_DINERO.find(([x]) => x === k)[1]}`} disabled={off} onClick={() => moverBloque(k, dir)} style={{ width: 34, height: 34, border: "none", background: "none", borderRadius: 8, cursor: off ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", opacity: off ? 0.25 : 1 }}><span style={{ display: "flex", transform: rot }}><Icon n="chevron" s={16} c={T.mid} /></span></button>;
                  })}
                </div>
              ))}
            </div>
            <div style={{ fontFamily: T.ui, fontSize: 10.5, fontWeight: 700, color: T.dim, marginBottom: 8 }}>App</div>
            <button onClick={() => { setAjustes(false); setGuia(true); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "13px 14px", cursor: "pointer", marginBottom: 8 }}>
              <Icon n="info" s={19} c={T.accent} /><div style={{ textAlign: "left" }}><div style={{ fontFamily: T.ui, fontSize: 13, fontWeight: 600, color: T.text }}>Cómo funciona</div></div>
            </button>
            <button onClick={() => location.reload()} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "13px 14px", cursor: "pointer", marginBottom: 8 }}>
              <Icon n="reparto" s={19} c={T.accent} /><div style={{ textAlign: "left" }}><div style={{ fontFamily: T.ui, fontSize: 13, fontWeight: 600, color: T.text }}>Buscar actualización</div></div>
            </button>
            <button onClick={() => { cargarEjemplo(); setAjustes(false); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "13px 14px", cursor: "pointer", marginBottom: 8 }}>
              <Icon n="datos" s={19} c={T.accent} /><div style={{ textAlign: "left" }}><div style={{ fontFamily: T.ui, fontSize: 13, fontWeight: 600, color: T.text }}>Cargar ejemplo</div></div>
            </button>
            <button onClick={borrarTodo} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, background: `${T.neg}0d`, border: `1px solid ${T.neg}33`, borderRadius: 12, padding: "13px 14px", cursor: "pointer" }}>
              <Icon n="x" s={19} c={T.neg} /><div style={{ textAlign: "left" }}><div style={{ fontFamily: T.ui, fontSize: 13, fontWeight: 600, color: T.neg }}>Borrar y empezar de cero</div></div>
            </button>
            <div style={{ fontFamily: T.mono, fontSize: 9.5, color: T.dim, textAlign: "center", marginTop: 16 }}>economízalo · {APP_VERSION}</div>
          </div>
        </div>
      )}

      {guia && (
        <div onClick={() => setGuia(false)} style={{ position: "fixed", inset: 0, background: "rgba(30,20,14,0.42)", zIndex: 50, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: T.panel, width: "100%", maxWidth: 480, borderRadius: "20px 20px 0 0", padding: "20px 18px 30px", boxShadow: "0 -4px 20px rgba(0,0,0,0.12)", maxHeight: "88vh", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <span style={{ fontFamily: T.serif, fontSize: 20, color: T.text }}>Cómo funciona</span>
              <button onClick={() => setGuia(false)} style={{ background: T.surface2, border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Icon n="x" s={15} c={T.mid} /></button>
            </div>

            <div style={{ fontFamily: T.ui, fontSize: 12.5, color: T.mid, lineHeight: 1.6, marginBottom: 14 }}><b style={{ color: T.text }}>Tu dinero</b> es tu situación real: la editas cuando cambia algo. <b style={{ color: T.text }}>Simular</b> prueba decisiones sin tocarla: un ingreso extra o el plan del año que viene.</div>
            <div style={{ fontFamily: T.ui, fontSize: 12, fontWeight: 700, color: T.text, margin: "0 0 8px" }}>Glosario</div>
            {[["Bolsa", "dinero apartado dentro de un banco; no cuenta como disponible."], ["Prescindibles", "gastos mensuales que podrías recortar."], ["Prorrateo", "lo que apartas cada mes para pagar los gastos anuales."], ["Fondo de emergencia", "meses de gastos fijos que guardas aparte."], ["auto", "ficha creada por una automatización; se edita en su origen."]].map(([t, def]) => (
              <div key={t} style={{ fontFamily: T.ui, fontSize: 12, color: T.mid, lineHeight: 1.55, marginBottom: 5 }}><b style={{ color: T.text }}>{t}</b>: {def}</div>
            ))}

            <div style={{ fontFamily: T.ui, fontSize: 11, fontWeight: 700, color: T.text, margin: "14px 0 8px" }}>Tus datos</div>
            <div style={{ fontFamily: T.ui, fontSize: 11.5, color: T.mid, lineHeight: 1.6 }}>Todo se guarda solo en este dispositivo. Exporta una copia de vez en cuando.</div>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 6, padding: "10px 16px 14px" }}>
        {[{ id: "dinero", ic: "banco", l: "Tu dinero" }, { id: "simular", ic: "resumen", l: "Simular" }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, padding: "12px 6px", borderRadius: 999, border: `1px solid ${tab === t.id ? "transparent" : T.border}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, background: tab === t.id ? T.accent : T.surface, fontFamily: T.ui, fontSize: 13, fontWeight: 700, color: tab === t.id ? T.onAccent : T.dim, transition: "all 0.15s" }}>
            <Icon n={t.ic} s={16} c={tab === t.id ? T.onAccent : T.dim} /> {t.l}
          </button>
        ))}
      </div>

      <div style={{ padding: "0 16px 40px" }}>
        {/* TUTORIAL / BIENVENIDA */}
        {mostrarTutorial && (
          <div style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 22, padding: "22px 20px", marginBottom: 14, boxShadow: T.shadow }}>
            <div style={{ fontFamily: T.serif, fontSize: 26, color: T.text, marginBottom: 6 }}>Bienvenido.</div>
            <div style={{ fontFamily: T.ui, fontSize: 13, color: T.mid, lineHeight: 1.55 }}>Empieza por tus bancos y tus gastos. El resto se calcula solo.</div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button onClick={empezarCero} style={{ flex: 1, background: T.accent, color: T.onAccent, border: "none", borderRadius: 999, padding: "12px", fontFamily: T.ui, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Empezar</button>
              <button onClick={cargarEjemplo} style={{ flex: 1, background: "none", color: T.accent, border: `1px solid ${T.accent}55`, borderRadius: 999, padding: "12px", fontFamily: T.ui, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Ver un ejemplo</button>
            </div>
          </div>
        )}

        {tab === "dinero" && (
          <>
            {!vacio && (
              <div style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 24, padding: "20px 20px 18px", marginBottom: 14, boxShadow: T.shadow }}>
                <div style={{ fontFamily: T.ui, fontSize: 11, fontWeight: 600, color: T.dim, marginBottom: 4 }}>Patrimonio neto</div>
                <div style={{ fontFamily: T.serif, fontSize: 40, lineHeight: 1.05, color: T.text, letterSpacing: "-0.5px" }}>{eur(patrimonio)}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                  {[["Disponible", eur(disponiblePropio), T.accent], ["En bancos", eur(saldoTotal), T.text], ["Inversión", eur(invValor), T.text], ...(deudasTotal > 0 ? [["Deuda", eur(deudasTotal), T.neg]] : [])].map(([l, v, col], i) => (
                    <div key={i} style={{ flex: 1, background: T.surface, border: `1px solid ${T.line}`, borderRadius: 14, padding: "10px 8px" }}>
                      <div style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 700, color: col }}>{v}</div>
                      <div style={{ fontFamily: T.ui, fontSize: 9.5, color: T.dim, marginTop: 2 }}>{l}</div>
                    </div>
                  ))}
                </div>
                {compartidas.length > 0 && <div style={{ fontFamily: T.ui, fontSize: 10, color: T.dim, marginTop: 10 }}>Incluye {eur(compSaldoMio)} de cuentas compartidas.</div>}
              </div>
            )}
                        {!vacio && pendientes.length > 0 && (
              <div style={{ background: `${T.warn}0c`, border: `1px solid ${T.warn}40`, borderRadius: 12, padding: "11px 13px", marginBottom: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}><Icon n="info" s={14} c={T.warn} /><span style={{ fontFamily: T.ui, fontSize: 11.5, fontWeight: 700, color: T.warn }}>Para que todo cuadre</span></div>
                {pendientes.map((p, i) => <div key={i} style={{ fontFamily: T.ui, fontSize: 11, color: T.mid, lineHeight: 1.5, paddingLeft: 21 }}>{p}</div>)}
              </div>
            )}

            {ordenBloques.map((k) => <React.Fragment key={k}>{bloquesDinero[k]}</React.Fragment>)}


            <Bloque icon="criterios" titulo="Criterios" abierto={!!abiertos.crit} onTog={() => tog("crit")}>
              <CritCard id="crit-nom" icon="ingreso" titulo="Nómina" afecta="Simular" desc="Banco donde cobras" abierto={!!abiertos.critNom} onTog={() => tog("critNom")}>
                <CritFila titulo="Entra en" desc=""><Sel value={d.criterios.bancoNomina} onChange={(v) => upd((c) => { c.criterios.bancoNomina = v || null; })} opciones={bancoOptsN} /></CritFila>
              </CritCard>
              <CritCard id="crit-fon" icon="shield" titulo="Fondo de emergencia" afecta="Bancos" desc="Meses de gastos fijos guardados aparte" abierto={!!abiertos.critFon} onTog={() => tog("critFon")}>
                <CritFila titulo="Meses" desc=""><Campo value={d.criterios.mesesEmergencia} sufijo="meses" ancho={110} onChange={(v) => upd((c) => { c.criterios.mesesEmergencia = numf(v); })} /></CritFila>
                <CritFila titulo="Incremento de fijos" desc=""><Campo value={d.criterios.fondoIncrPct} sufijo="%" ancho={80} onChange={(v) => upd((c) => { c.criterios.fondoIncrPct = numf(v); })} /></CritFila>
                <CritFila titulo="Redondeo" desc=""><Campo value={d.criterios.fondoRedondeo} sufijo="€" ancho={90} onChange={(v) => upd((c) => { c.criterios.fondoRedondeo = numf(v); })} /></CritFila>
                <div style={{ fontFamily: T.mono, fontSize: 10.5, color: T.dim, margin: "2px 0 8px", lineHeight: 1.5 }}>{d.criterios.mesesEmergencia} × {eur(totFijosManual)}{n(d.criterios.fondoIncrPct) > 0 ? ` +${n(d.criterios.fondoIncrPct)}%` : ""} fijos → <span style={{ color: T.warn }}>{eur(fondoEmergencia)}</span></div>
                <CritFila titulo="Guardado en" desc=""><Sel value={bancoExiste(d.criterios.fondoBanco) ? d.criterios.fondoBanco : ""} onChange={(v) => upd((c) => { c.criterios.fondoBanco = v || null; })} opciones={bancoOptsN} /></CritFila>
              </CritCard>
              <CritCard id="crit-anu" icon="anual" titulo="Gastos anuales" afecta="Gastos" desc="Cuánto apartar cada mes" abierto={!!abiertos.critAnu} onTog={() => tog("critAnu")}>
                <CritFila titulo="Aportar hasta" desc=""><Sel value={d.criterios.proMesLimite} onChange={(v) => upd((c) => { c.criterios.proMesLimite = parseInt(v); })} opciones={MESES.map((m, i) => ({ v: i, l: m }))} /></CritFila>
                <CritFila titulo="Redondeo" desc=""><Campo value={d.criterios.proRedondeo} sufijo="€" ancho={90} onChange={(v) => upd((c) => { c.criterios.proRedondeo = numf(v); })} /></CritFila>
                <CritFila titulo="Bolsa de reserva" desc=""><Sel value={d.criterios.proBolsa || ""} onChange={(v) => upd((c) => { c.criterios.proBolsa = v || null; })} ancho={190} opciones={[{ v: "", l: "Ninguna" }, ...todasBolsas.map((x) => ({ v: x.id, l: `${x.label} (${eur(x.importe)})` }))]} /></CritFila>
                <CritFila titulo="% de cada paga extra" desc=""><Campo value={d.criterios.proExtraPct} sufijo="%" ancho={80} onChange={(v) => upd((c) => { c.criterios.proExtraPct = numf(v); })} /></CritFila>
                <div style={{ fontFamily: T.ui, fontSize: 10.5, fontWeight: 700, color: T.mid, margin: "8px 0 6px" }}>Pagas extra</div>
                {pagasExtra.map((pe) => (
                  <div key={pe.id} style={{ background: T.surface, borderRadius: 9, padding: "8px 9px", marginBottom: 6, border: `1px solid ${T.line}` }}>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                      <Campo value={pe.nombre} alinear="left" ph="p. ej. Extra verano" onChange={(v) => upd((c) => { c.criterios.pagasExtra.find((y) => y.id === pe.id).nombre = v; })} />
                      <Del s={26} onClick={() => upd((c) => { c.criterios.pagasExtra = c.criterios.pagasExtra.filter((y) => y.id !== pe.id); })} />
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 8.5, color: T.dim, marginBottom: 2 }}>Mes</div><Sel value={((n(pe.mes) % 12) + 12) % 12} onChange={(v) => upd((c) => { c.criterios.pagasExtra.find((y) => y.id === pe.id).mes = parseInt(v); })} opciones={MESES.map((m, i) => ({ v: i, l: m }))} ancho="100%" /></div>
                      <div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 8.5, color: T.dim, marginBottom: 2 }}>Bruto</div><Campo value={pe.bruto} sufijo="€" ancho="100%" onChange={(v) => upd((c) => { c.criterios.pagasExtra.find((y) => y.id === pe.id).bruto = v; })} /></div>
                      <div style={{ textAlign: "right", minWidth: 66 }}><div style={{ fontFamily: T.ui, fontSize: 8.5, color: T.dim, marginBottom: 2 }}>Aporta</div><div style={{ fontFamily: T.mono, fontSize: 12, fontWeight: 600, color: T.accent }}>{eur(aporteExtra(pe))}</div></div>
                    </div>
                    {mesAbsPaga(pe) <= d.mes && (
                      <button onClick={() => toggleExtra(pe)} style={{ marginTop: 7, display: "flex", alignItems: "center", gap: 6, background: extraHecha(pe) ? `${T.accent}14` : "none", border: `1px solid ${extraHecha(pe) ? "transparent" : T.border}`, borderRadius: 999, padding: "5px 11px", cursor: "pointer", fontFamily: T.ui, fontSize: 11, fontWeight: 600, color: extraHecha(pe) ? T.accent : T.mid }}>
                        {extraHecha(pe) && <Icon n="check" s={12} c={T.accent} sw={2.5} />}{extraHecha(pe) ? `Aportada en ${anioAct}` : "Marcar como aportada"}
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={() => upd((c) => { c.criterios.pagasExtra = c.criterios.pagasExtra || []; c.criterios.pagasExtra.push({ id: uid(), nombre: "", mes: mesAnioActual, bruto: 0 }); })} style={{ background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 11, fontWeight: 600, cursor: "pointer", padding: "2px 0 8px" }}>Añadir paga extra</button>
                <div style={{ fontFamily: T.mono, fontSize: 10, color: T.dim, margin: "2px 0 12px", lineHeight: 1.5 }}>({eur(anualPendiente)} − {eur(reservaBolsa)} bolsa{extrasFuturas > 0 ? ` − ${eur(extrasFuturas)} extras futuras` : ""}) ÷ {mesesRest} → <span style={{ color: T.accent }}>{eur(apartarAnual)}/mes</span></div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0" }}><div style={{ flex: 1, fontFamily: T.ui, fontSize: 13, color: T.text, fontWeight: 600 }}>Crear gasto fijo mensual</div><Toggle on={d.criterios.autoAnual} onClick={() => upd((c) => { c.criterios.autoAnual = !c.criterios.autoAnual; })} /></div>
                {d.criterios.autoAnual && <CritFila titulo="Desde" desc={`${eur(apartarAnual)}/mes`}><Sel value={bancoAnualOk ? d.criterios.autoAnualBanco : ""} onChange={(v) => upd((c) => { c.criterios.autoAnualBanco = v || null; })} opciones={bancoOptsN} /></CritFila>}
                {d.criterios.autoAnual && !bancoAnualOk && <div style={{ fontFamily: T.ui, fontSize: 10.5, color: T.warn, padding: "2px 0 6px" }}>Elige un banco.</div>}
              </CritCard>
            </Bloque>
          </>
        )}

        {tab === "simular" && !mostrarTutorial && (
          vacio
            ? <div style={{ fontFamily: T.ui, fontSize: 13, color: T.dim, textAlign: "center", padding: "40px 20px" }}>Añade tus datos en Tu dinero para simular.</div>
            : <Simular d={d} upd={upd} ctx={{ disponiblePropio, anualPendiente, reservaBolsa, extrasFuturas, mesesRest, proRedondeo: n(d.criterios.proRedondeo), apartarAnual, nombreBanco, bancoOptsN, todasBolsas }} />
        )}
      </div>
    </div>
  );
}

function CritCard({ id, icon, titulo, desc, afecta, abierto, onTog, children }) {
  return (
    <div id={id} style={{ background: T.surface, border: `1px solid ${T.line}`, borderRadius: 12, marginBottom: 10, overflow: "hidden" }}>
      <div onClick={onTog} style={{ display: "flex", alignItems: "flex-start", gap: 9, padding: "11px 12px", cursor: "pointer" }}>
        <Icon n={icon} s={16} c={T.accent} />
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontFamily: T.ui, fontSize: 12.5, fontWeight: 700, color: T.text }}>{titulo}</span>
            {afecta && <span style={{ fontFamily: T.mono, fontSize: 8.5, fontWeight: 600, color: T.accentSoft, background: `${T.accentSoft}14`, border: `1px solid ${T.accentSoft}33`, borderRadius: 5, padding: "1px 6px" }}>afecta a {afecta}</span>}
          </div>
          <div style={{ fontFamily: T.ui, fontSize: 10, color: T.dim, marginTop: 2, lineHeight: 1.4 }}>{desc}</div>
        </div>
        <div style={{ transform: abierto ? "rotate(180deg)" : "none", transition: "transform 0.2s", marginTop: 2 }}><Icon n="chevron" s={14} c={T.dim} /></div>
      </div>
      {abierto && <div style={{ padding: "0 12px 12px" }}>{children}</div>}
    </div>
  );
}
function CritFila({ titulo, desc, children }) { return <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 0" }}><div style={{ flex: 1 }}><div style={{ fontFamily: T.ui, fontSize: 13, color: T.text, fontWeight: 600 }}>{titulo}</div>{desc ? <div style={{ fontFamily: T.ui, fontSize: 10.5, color: T.dim }}>{desc}</div> : null}</div>{children}</div>; }
function SubLista({ d, upd, campo, label, total, bancoOpts }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
        <span style={{ fontFamily: T.ui, fontSize: 11, fontWeight: 700, color: T.mid }}>{label}</span>
        <span style={{ fontFamily: T.mono, fontSize: 12, color: T.dim }}>{eur(total)}</span>
      </div>
      {d[campo].map((g) => (
        <div key={g.id} style={{ marginBottom: 8 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 5 }}>
            <Campo value={g.nombre} alinear="left" ph="Concepto" onChange={(v) => upd((c) => { c[campo].find((x) => x.id === g.id).nombre = v; })} />
            <div style={{ flex: 1 }} />
            <Campo value={g.importe} sufijo="€" ancho={95} onChange={(v) => upd((c) => { c[campo].find((x) => x.id === g.id).importe = v; })} />
            <Del onClick={() => upd((c) => { c[campo] = c[campo].filter((x) => x.id !== g.id); })} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, paddingLeft: 2 }}>
            <span style={{ fontFamily: T.ui, fontSize: 9.5, color: T.dim }}>paga desde</span>
            <Sel value={g.banco} onChange={(v) => upd((c) => { c[campo].find((x) => x.id === g.id).banco = v; })} opciones={bancoOpts} ancho={150} />
          </div>
        </div>
      ))}
      <AddBtn label={`Añadir a ${label.toLowerCase()}`} onClick={() => upd((c) => c[campo].push({ id: uid(), nombre: "", importe: 0, banco: d.bancos[0]?.id || null, pagados: [] }))} />
    </div>
  );
}
// ───────────────────────── SIMULAR ─────────────────────────
// Piezas comunes
function Caja({ children, pad = "18px 18px" }) {
  return <div style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 22, padding: pad, marginBottom: 10, boxShadow: T.shadow }}>{children}</div>;
}
function Etiqueta({ children, style }) {
  return <div style={{ fontFamily: T.ui, fontSize: 12, fontWeight: 600, color: T.dim, marginBottom: 6, ...style }}>{children}</div>;
}
// Barra segmentada fina: un todo repartido en partes. El tramo final vacío es lo que queda libre.
function BarraSeg({ partes, total, alto = 8 }) {
  const vis = partes.filter((p) => p.valor > 0.5);
  const tot = Math.max(total || 0, vis.reduce((a, p) => a + p.valor, 0));
  const usado = vis.reduce((a, p) => a + p.valor, 0);
  return (
    <div role="img" aria-label={vis.map((p) => `${p.nombre} ${eur(p.valor)}`).join(", ")} style={{ display: "flex", gap: 2, height: alto, margin: "4px 0 6px" }}>
      {vis.map((p, i) => <div key={p.key} title={`${p.nombre}: ${eur(p.valor)}`} style={{ width: `${tot > 0 ? (p.valor / tot) * 100 : 0}%`, background: p.color, borderRadius: i === 0 ? "999px 2px 2px 999px" : 2, minWidth: 3 }} />)}
      {tot - usado > 0.5 && <div style={{ flex: 1, background: T.surface2, borderRadius: vis.length ? "2px 999px 999px 2px" : 999 }} />}
    </div>
  );
}
function FilaLeyenda({ color, nombre, sub, valor, children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderTop: `1px solid ${T.line}` }}>
      {color != null && <span style={{ width: 10, height: 10, borderRadius: 3, background: color, flexShrink: 0, boxShadow: color === "transparent" ? `inset 0 0 0 1.5px ${T.dim}` : "none" }} />}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: T.ui, fontSize: 13, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{nombre}</div>
        {sub && <div style={{ fontFamily: T.ui, fontSize: 11, color: T.dim, marginTop: 2, lineHeight: 1.35 }}>{sub}</div>}
      </div>
      {children}
      {valor != null && <div style={{ fontFamily: T.mono, fontSize: 13, color: T.text, fontVariantNumeric: "tabular-nums", textAlign: "right", whiteSpace: "nowrap" }}>{valor}</div>}
    </div>
  );
}
function Segmentos({ valor, opciones, onChange }) {
  return (
    <div style={{ display: "flex", gap: 4, background: T.surface2, borderRadius: 999, padding: 4, marginBottom: 12 }}>
      {opciones.map(([k, l]) => (
        <button key={k} onClick={() => onChange(k)} style={{ flex: 1, border: "none", borderRadius: 999, padding: "9px 8px", cursor: "pointer", fontFamily: T.ui, fontSize: 12.5, fontWeight: 600, background: valor === k ? T.panel : "transparent", color: valor === k ? T.text : T.dim, boxShadow: valor === k ? T.shadow : "none" }}>{l}</button>
      ))}
    </div>
  );
}
function BotonPill({ onClick, children, tono = "primario" }) {
  const prim = tono === "primario";
  return <button onClick={onClick} style={{ flex: 1, border: prim ? "none" : `1px solid ${T.border}`, borderRadius: 999, padding: "12px 14px", cursor: "pointer", fontFamily: T.ui, fontSize: 13, fontWeight: 700, background: prim ? T.accent : "transparent", color: prim ? T.onAccent : tono === "peligro" ? T.neg : T.mid }}>{children}</button>;
}

function Simular(props) {
  const [vista, setVista] = useState("plan");
  const anioPlan = anioDe(nuevoMes()) + 1;
  return (
    <>
      <Segmentos valor={vista} onChange={setVista} opciones={[["plan", `Plan ${anioPlan}`], ["extra", "Ingreso extra"]]} />
      {vista === "plan" ? <PlanAnual {...props} anioPlan={anioPlan} /> : <SimExtra {...props} />}
    </>
  );
}

// ───────── Ingreso extraordinario ─────────
// Orden de reparto sugerido: lo que quieras gastar → fondo de emergencia → anuales pendientes
// → deudas cuyo interés supera la rentabilidad esperada → objetivos (más cercanos primero) → inversión.
function mesesParaSaldar(S, tin, cuota) {
  if (S <= 0) return 0;
  const i = numf(tin) / 100 / 12;
  if (cuota <= 0) return Infinity;
  if (i <= 0) return S / cuota;
  const arg = 1 - (S * i) / cuota;
  return arg > 0 ? -Math.log(arg) / Math.log(1 + i) : Infinity;
}
function SimExtra({ d, upd, ctx }) {
  const bancoDef = (d.bancos.find((b) => b.id === d.criterios.bancoNomina) || d.bancos.find((b) => !b.compartida) || d.bancos[0] || {}).id || "";
  const pagas = d.criterios.pagasExtra || [];
  // El ingreso extra puede estar formado por varios ingresos, cada uno con su origen y su banco de entrada
  // El borrador vive en tus datos (no se pierde al cambiar de pestaña); las simulaciones guardadas, en d.simsExtra
  const se = d.simExtra || { id: null, nombre: "", lineas: [{ id: "l0", origen: "puntual", nombre: "", importe: "2000", banco: bancoDef }], manual: {} };
  const guardadas = d.simsExtra || [];
  const { lineas, manual } = se;
  const editarSE = (fn) => upd((c) => { if (!c.simExtra) c.simExtra = clonar(se); fn(c.simExtra); });
  const setLineas = (fn) => editarSE((s) => { s.lineas = fn(s.lineas); });
  const setManual = (fn) => editarSE((s) => { s.manual = typeof fn === "function" ? fn(s.manual || {}) : fn; });
  const X = lineas.reduce((a, l) => a + Math.max(0, numf(l.importe)), 0);
  const firma = (s) => JSON.stringify({ n: s.nombre || "", l: s.lineas, m: s.manual || {} });
  const abierta = se.id ? guardadas.find((g) => g.id === se.id) : null;
  const cambios = !abierta || firma(abierta) !== firma(se);
  const hoyTxt = () => { const t = new Date(); return t.getDate() + " " + MESES[t.getMonth()].toLowerCase() + " " + t.getFullYear(); };
  const guardar = () => upd((c) => {
    const s = clonar(c.simExtra || se);
    if (!s.nombre) s.nombre = "Simulación " + hoyTxt();
    c.simsExtra = c.simsExtra || [];
    const i = s.id ? c.simsExtra.findIndex((g) => g.id === s.id) : -1;
    if (i >= 0) c.simsExtra[i] = { ...s, fecha: hoyTxt() };
    else { s.id = uid(); c.simsExtra.unshift({ ...s, fecha: hoyTxt() }); }
    c.simExtra = s;
  });
  const abrir = (g) => { if (cambios && X > 0 && !confirm("Hay cambios sin guardar en esta simulación. ¿Abrir otra igualmente?")) return; upd((c) => { c.simExtra = clonar({ id: g.id, nombre: g.nombre, lineas: g.lineas, manual: g.manual || {} }); }); };
  const nueva = () => { if (cambios && X > 0 && !confirm("Hay cambios sin guardar. ¿Empezar una simulación nueva?")) return; upd((c) => { c.simExtra = { id: null, nombre: "", lineas: [{ id: uid(), origen: "puntual", nombre: "", importe: "0", banco: bancoDef }], manual: {} }; }); };
  const borrarGuardada = (g) => { if (!confirm(`¿Borrar "${g.nombre}"?`)) return; upd((c) => { c.simsExtra = (c.simsExtra || []).filter((x) => x.id !== g.id); if (c.simExtra && c.simExtra.id === g.id) c.simExtra.id = null; }); };
  const nomBanco = (id) => ctx.nombreBanco(id);
  const bancoOk = (id) => (d.bancos.some((b) => b.id === id) ? id : bancoDef); // por si se borró un banco usado en una simulación
  const bancoPrincipal = bancoOk(lineas[0] && lineas[0].banco);
  const anioAct = anioDe(d.mes);
  // Pagas extra incluidas (cada una cuenta una vez): su parte ya estaba prevista para los anuales
  const pagasIncl = pagas.filter((pe) => lineas.some((l) => l.origen === pe.id));
  const cuentaEnPrevision = (pe) => (d.provisionExtra || {})[pe.id + "@" + anioAct] == null && anioAct * 12 + (((numf(pe.mes) % 12) + 12) % 12) >= d.mes;
  const compromiso = pagasIncl.filter(cuentaEnPrevision).reduce((a, pe) => a + numf(pe.bruto) * (numf(d.criterios.proExtraPct) / 100), 0);
  const hayPaga = pagasIncl.length > 0;
  const setLinea = (id, campo, v) => setLineas((ls) => ls.map((l) => {
    if (l.id !== id) return l;
    const nl = { ...l, [campo]: v };
    if (campo === "origen") { const pe = pagas.find((x) => x.id === v); if (pe) { nl.importe = String(Math.round(numf(pe.bruto))); nl.nombre = ""; } }
    return nl;
  }));
  const anadirLinea = () => setLineas((ls) => [...ls, { id: uid(), origen: "puntual", nombre: "", importe: "0", banco: bancoPrincipal }]);

  // Huecos
  const huecoFondo = Math.max(0, -ctx.disponiblePropio);
  // Lo que de verdad falta para los anuales, sin contar la parte de esta paga (que es justo lo que se reparte aquí)
  const otrasExtras = Math.max(0, ctx.extrasFuturas - compromiso);
  const huecoAnualesBase = Math.max(0, ctx.anualPendiente - ctx.reservaBolsa - otrasExtras);
  const previsto = Math.min(compromiso, huecoAnualesBase);
  const bancoDeBolsa = (rid) => (d.bancos.find((b) => (b.reservas || []).some((x) => x.id === rid)) || {}).id || null;
  const bancoAnuales = bancoDeBolsa(d.criterios.proBolsa) || d.criterios.autoAnualBanco || null;
  const bolsaAnuales = ctx.todasBolsas.find((x) => x.id === d.criterios.proBolsa);
  const deudas = (d.deudas || []).map((x) => ({ x, S: saldoDeuda(x, d.mes), a: analizarDeuda(x) })).filter((z) => z.S > 1 && z.a.cuota > 0).sort((p, q) => numf(q.x.tin) - numf(p.x.tin));
  const objs = [...d.objetivos].sort((a, b) => (numf(b.meta) - numf(b.ahorrado) > 0) - (numf(a.meta) - numf(a.ahorrado) > 0) || numf(a.meses) - numf(b.meses));

  // Grupos en orden fijo (colores validados para que los tramos contiguos se distingan)
  const G = {
    gastar: { nombre: "Para gastar", color: T.dim },
    comun: { nombre: "Cuenta común", color: T.sTurq },
    fondo: { nombre: "Fondo de emergencia", color: T.sCocoa },
    anuales: { nombre: "Gastos anuales", color: T.sAzul },
    deuda: { nombre: "Deuda", color: T.sOcre },
    ahorro: { nombre: "Objetivos y bolsas", color: T.sVerde },
    inversion: { nombre: "Inversión", color: T.sCiruela },
  };
  const rowAnuales = { key: "anuales", g: "anuales", sec: "Prioridades", nombre: "Gastos anuales", banco: bancoAnuales, hueco: huecoAnualesBase, sug: true, extraSub: bolsaAnuales ? bolsaAnuales.label : null };
  const rowFondo = { key: "fondo", g: "fondo", sec: "Prioridades", nombre: "Fondo de emergencia", banco: d.criterios.fondoBanco || bancoPrincipal, hueco: huecoFondo, sug: true };
  const destinos = [
    { key: "gastar", g: "gastar", sec: "", nombre: "Para gastar", banco: null, hueco: 0, sug: false },
    ...(hayPaga ? [rowAnuales, rowFondo] : [rowFondo, rowAnuales]),
    ...objs.map((o) => ({ key: "obj-" + o.id, g: "ahorro", sec: "Objetivos y bolsas", nombre: o.nombre || "Objetivo", banco: o.banco, hueco: Math.max(0, numf(o.meta) - numf(o.ahorrado)), o, sug: true })),
    ...d.bancos.flatMap((b) => (b.reservas || []).filter((x) => x.id !== d.criterios.proBolsa).map((x) => ({ key: "bolsa-" + x.id, g: "ahorro", sec: "Objetivos y bolsas", nombre: x.nombre || "Bolsa", banco: b.id, hueco: 0, sug: false, bolsa: x }))),
    // Lo que entra en una cuenta común se queda en ella por defecto (es dinero compartido)
    ...d.bancos.filter((b) => b.compartida).map((b) => { const ent = lineas.filter((l) => l.banco === b.id).reduce((a, l) => a + Math.max(0, numf(l.importe)), 0); return { key: "comun-" + b.id, g: "comun", sec: "Cuentas comunes", nombre: b.nombre || "Cuenta común", banco: b.id, hueco: ent, sug: ent > 0, comun: true }; }),
    ...deudas.map((z) => ({ key: "deuda-" + z.x.id, g: "deuda", sec: "Deudas", nombre: z.x.nombre || "Deuda", banco: null, hueco: z.S, z, sug: false })),
    { key: "inversion", g: "inversion", sec: "Resto", nombre: "Inversión", banco: null, hueco: Infinity, sug: true },
  ];

  // Sugerencia: respeta lo fijado a mano y reparte el resto por prioridad
  const sugerido = {};
  let resto = X - destinos.reduce((a, ds) => a + (manual[ds.key] != null ? Math.max(0, numf(manual[ds.key])) : 0), 0);
  const ordenSug = [...destinos.filter((ds) => ds.comun && ds.sug), ...destinos.filter((ds) => !(ds.comun && ds.sug))];
  ordenSug.forEach((ds) => { if (manual[ds.key] != null) return; const v = ds.sug ? Math.min(Math.max(0, resto), ds.hueco) : 0; sugerido[ds.key] = v; resto -= v; });
  const val = (k) => (manual[k] != null ? Math.max(0, numf(manual[k])) : sugerido[k] || 0);
  const asignado = destinos.reduce((a, ds) => a + val(ds.key), 0);
  const dif = X - asignado;
  const partes = Object.entries(G).map(([k, g]) => ({ key: k, nombre: g.nombre, color: g.color, valor: destinos.filter((ds) => ds.g === k).reduce((a, ds) => a + val(ds.key), 0) }));

  const efecto = (ds) => {
    const v = val(ds.key);
    const donde = ds.banco && ds.key !== "gastar" ? nomBanco(ds.banco) : null;
    const con = (txt) => [donde, txt].filter(Boolean).join(" · ") || null;
    if (ds.key === "gastar") return null;
    if (ds.key === "fondo") return con(ds.hueco <= 0 ? "Ya cubierto" : v >= ds.hueco ? "Queda cubierto" : `Faltan ${eur(ds.hueco - v)}`);
    if (ds.key === "anuales") {
      const nuevo = red(Math.max(0, ds.hueco - v) / ctx.mesesRest, ctx.proRedondeo);
      const base = previsto > 0 ? `Previsto de ${pagasIncl.length > 1 ? "las pagas" : "la paga"}: ${eur(previsto)} · ` : "";
      return con(`${base}apartado mensual ${eur(ctx.apartarAnual)} → ${eur(nuevo)}`);
    }
    if (ds.z) {
      const { S, a } = ds.z; const n0 = mesesParaSaldar(S, ds.z.x.tin, a.cuota);
      if (v <= 0 || !isFinite(n0)) return `TIN ${numf(ds.z.x.tin)}% · quedan ${isFinite(n0) ? Math.round(n0) : "—"} cuotas`;
      const n1 = mesesParaSaldar(S - v, ds.z.x.tin, a.cuota);
      const ahorro = a.cuota * n0 - (a.cuota * n1 + v);
      return `${Math.round(n0 - n1)} cuotas menos · ${eur(ahorro)} menos de intereses`;
    }
    if (ds.o) {
      const meses = Math.max(1, numf(ds.o.meses));
      if (ds.hueco <= 0) return con(`Completado · ${eur(numf(ds.o.ahorrado))}`);
      const falta = ds.hueco - v;
      return con(falta <= 0 ? "Se completa" : `Cuota ${eur(red(ds.hueco / meses, 50))} → ${eur(red(falta / meses, 50))}/mes`);
    }
    if (ds.bolsa) return con(`${eur(numf(ds.bolsa.importe))}${v > 0 ? ` → ${eur(numf(ds.bolsa.importe) + v)}` : ""}`);
    if (ds.comun) return v > 0 ? `Tu parte +${eur(v / 2)}` : "Compartida";
    return null;
  };

  // Movimientos: transferencias netas entre bancos según dónde entra cada ingreso y dónde está cada destino
  const entra = {};
  lineas.forEach((l) => { const b = bancoOk(l.banco); entra[b] = (entra[b] || 0) + Math.max(0, numf(l.importe)); });
  const necesita = {}; const sinBanco = [];
  destinos.forEach((ds) => {
    const v = val(ds.key); if (v <= 0) return;
    if (ds.z) sinBanco.push({ v, txt: (b) => `Amortizar ${ds.nombre} · desde ${nomBanco(b)}` });
    else if (ds.key === "inversion") sinBanco.push({ v, txt: (b) => `Invertir · desde ${nomBanco(b)}` });
    else if (ds.key === "gastar") sinBanco.push({ v, txt: (b) => `Para gastar · en ${nomBanco(b)}` });
    else { const b = ds.banco || bancoPrincipal; necesita[b] = (necesita[b] || 0) + v; }
  });
  const sobra = {}, falta = {};
  [...new Set([...Object.keys(entra), ...Object.keys(necesita)])].forEach((b) => { const s = (entra[b] || 0) - (necesita[b] || 0); if (s > 0.5) sobra[b] = s; else if (s < -0.5) falta[b] = -s; });
  const listaMovs = [];
  const esComun = (id) => !!(d.bancos.find((x) => x.id === id) || {}).compartida;
  // Se tira primero de las cuentas propias; la cuenta común, al final
  const tomar = (v, txt) => { let q = v; Object.keys(sobra).sort((a, b) => esComun(a) - esComun(b) || sobra[b] - sobra[a]).forEach((b) => { if (q <= 0.5) return; const t = Math.min(q, sobra[b]); if (t <= 0.5) return; sobra[b] -= t; q -= t; listaMovs.push({ txt: txt(b), v: t }); }); };
  Object.keys(falta).sort((a, b) => falta[b] - falta[a]).forEach((dest) => tomar(falta[dest], (b) => `${nomBanco(b)} → ${nomBanco(dest)}`));
  sinBanco.forEach((x) => tomar(x.v, x.txt));
  const libres = Object.entries(sobra).filter(([, v]) => v > 0.5);

  let secPrevia = null;
  return (
    <>
      {guardadas.length > 0 && (
        <Caja pad="12px 18px 6px">
          <Etiqueta style={{ marginBottom: 2 }}>Guardadas</Etiqueta>
          {guardadas.map((g) => {
            const tot = (g.lineas || []).reduce((a, l) => a + Math.max(0, numf(l.importe)), 0);
            const act = se.id === g.id;
            return (
              <div key={g.id} style={{ display: "flex", alignItems: "center", gap: 8, borderTop: `1px solid ${T.line}` }}>
                <button onClick={() => !act && abrir(g)} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", padding: "10px 0", cursor: act ? "default" : "pointer", textAlign: "left" }}>
                  <span style={{ width: 7, height: 7, borderRadius: 99, background: act ? T.accent : "transparent", flexShrink: 0 }} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontFamily: T.ui, fontSize: 13, fontWeight: act ? 600 : 400, color: T.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{g.nombre}</span>
                    <span style={{ display: "block", fontFamily: T.ui, fontSize: 11, color: T.dim, marginTop: 1 }}>{g.fecha}</span>
                  </span>
                  <span style={{ fontFamily: T.mono, fontSize: 13, color: T.mid }}>{eur(tot)}</span>
                </button>
                <Del s={26} onClick={() => borrarGuardada(g)} />
              </div>
            );
          })}
        </Caja>
      )}
      <Caja>
        <input aria-label="Nombre de la simulación" value={se.nombre} placeholder="Nombre de la simulación" onChange={(e) => editarSE((s) => { s.nombre = e.target.value; })} style={{ width: "100%", boxSizing: "border-box", background: "transparent", border: "none", outline: "none", padding: 0, marginBottom: 2, color: T.mid, fontFamily: T.ui, fontSize: 13, fontWeight: 600 }} />
        <div style={{ fontFamily: T.serif, fontSize: 40, lineHeight: 1.1, color: T.text, marginBottom: 6 }}>{eur(X)}</div>
        {lineas.map((l) => (
          <div key={l.id} style={{ padding: "10px 0", borderTop: `1px solid ${T.line}` }}>
            <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
              <div style={{ flex: l.origen === "puntual" ? "0 0 128px" : 1, minWidth: 0 }}><Sel value={l.origen} onChange={(v) => setLinea(l.id, "origen", v)} ancho="100%" opciones={[{ v: "puntual", l: "Otro ingreso" }, ...pagas.map((pe) => ({ v: pe.id, l: pe.nombre || "Paga extra" }))]} /></div>
              {l.origen === "puntual" && <div style={{ flex: 1, minWidth: 0 }}><Campo value={l.nombre} alinear="left" ph="Concepto" ancho="100%" onChange={(v) => setLinea(l.id, "nombre", v)} /></div>}
              {lineas.length > 1 && <Del s={26} onClick={() => setLineas((ls) => ls.filter((x) => x.id !== l.id))} />}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <div style={{ flex: 1, minWidth: 0 }}><Campo value={l.importe} sufijo="€" ancho="100%" onChange={(v) => setLinea(l.id, "importe", v)} /></div>
              <div style={{ flex: 1, minWidth: 0 }}><Sel value={bancoOk(l.banco)} onChange={(v) => setLinea(l.id, "banco", v)} ancho="100%" opciones={d.bancos.map((b) => ({ v: b.id, l: "Entra en " + (b.nombre || "banco") }))} /></div>
            </div>
          </div>
        ))}
        <button onClick={anadirLinea} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 12.5, fontWeight: 600, cursor: "pointer", padding: "6px 0 2px" }}><Icon n="plus" s={14} c={T.accent} /> Añadir ingreso</button>
      </Caja>

      <Caja>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: T.serif, fontSize: 20, color: T.text }}>Reparto</div>
          {Object.keys(manual).length > 0 && <button onClick={() => setManual({})} style={{ background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 12, fontWeight: 600, cursor: "pointer", padding: 0 }}>Volver a la sugerencia</button>}
        </div>
        <BarraSeg partes={partes} total={X} />
        {destinos.map((ds) => {
          const cab = ds.sec && ds.sec !== secPrevia ? ds.sec : null; secPrevia = ds.sec || secPrevia;
          return (
            <React.Fragment key={ds.key}>
              {cab && <Etiqueta style={{ fontSize: 11, margin: "14px 0 2px" }}>{cab}</Etiqueta>}
              <FilaLeyenda color={G[ds.g].color} nombre={ds.nombre} sub={efecto(ds)}>
                <Campo value={manual[ds.key] != null ? manual[ds.key] : String(Math.round(val(ds.key)))} sufijo="€" ancho={98} onChange={(v) => setManual((m) => ({ ...m, [ds.key]: v }))} />
              </FilaLeyenda>
            </React.Fragment>
          );
        })}
        {Math.abs(dif) >= 1 && <div style={{ fontFamily: T.ui, fontSize: 12, fontWeight: 600, color: dif > 0 ? T.warn : T.neg, paddingTop: 10, borderTop: `1px solid ${T.line}` }}>{dif > 0 ? `Sin asignar ${eur(dif)}` : `Te pasas ${eur(-dif)}`}</div>}
      </Caja>

      {X > 0 && (
        <Caja>
          <div style={{ fontFamily: T.serif, fontSize: 20, color: T.text, marginBottom: 4 }}>Movimientos</div>
          {listaMovs.length === 0 && libres.length === 0 && <div style={{ fontFamily: T.ui, fontSize: 12.5, color: T.dim, padding: "8px 0" }}>Todo se queda en el banco donde entra.</div>}
          {listaMovs.map((m, i) => <FilaLeyenda key={i} color={null} nombre={m.txt} valor={eur(m.v)} />)}
          {libres.map(([b, v]) => <FilaLeyenda key={"l" + b} color={null} nombre={`Sin destino · en ${nomBanco(b)}`} valor={eur(v)} />)}
        </Caja>
      )}
      <div style={{ display: "flex", gap: 8, margin: "12px 0 8px" }}>
        {abierta && !cambios
          ? <BotonPill tono="secundario" onClick={() => {}}>Guardada</BotonPill>
          : <BotonPill onClick={guardar}>{abierta ? "Guardar cambios" : "Guardar simulación"}</BotonPill>}
        <BotonPill tono="secundario" onClick={nueva}>Nueva</BotonPill>
      </div>
      <div style={{ fontFamily: T.ui, fontSize: 11, color: T.dim, textAlign: "center", padding: "2px 12px 8px", lineHeight: 1.5 }}>Simular no cambia tus datos.</div>
    </>
  );
}

// ───────── Plan anual ─────────
// Un borrador del año siguiente, copiado de tus datos y proyectado a 1 de enero. Se edita sin tocar los datos reales.
const clonar = (x) => JSON.parse(JSON.stringify(x == null ? null : x));
function planDesde(d, ctx, anio) {
  const k = Math.max(0, anio * 12 - d.mes); // meses que faltan hasta el 1 de enero de ese año
  const objetivos = clonar(d.objetivos).map((o) => {
    const meses = Math.max(1, numf(o.meses)); const falta = Math.max(0, numf(o.meta) - numf(o.ahorrado));
    const cuota = red(falta / meses, 50); const aporta = Math.min(falta, cuota * Math.min(k, meses));
    return { ...o, ahorrado: Math.round(numf(o.ahorrado) + aporta), meses: Math.max(1, meses - k) };
  }).filter((o) => numf(o.meta) - numf(o.ahorrado) > 0);
  // Reserva de anuales estimada a 1 de enero: lo que hay + lo que falta por apartar este año − lo que falta por pagar
  const mesesAporteRest = d.mes % 12 <= d.criterios.proMesLimite ? d.criterios.proMesLimite - (d.mes % 12) + 1 : 0;
  const reserva = Math.max(0, Math.round(ctx.reservaBolsa + ctx.apartarAnual * mesesAporteRest + ctx.extrasFuturas - ctx.anualPendiente));
  return {
    anio, ajIngresos: 0, ajGastos: 0,
    ingresos: clonar(d.ingresos), pagasExtra: clonar(d.criterios.pagasExtra || []), extraPct: numf(d.criterios.proExtraPct),
    fijos: clonar(d.fijos).map((g) => ({ id: g.id, nombre: g.nombre, importe: g.importe, banco: g.banco })),
    variables: clonar(d.variables).map((g) => ({ id: g.id, nombre: g.nombre, importe: g.importe, banco: g.banco })),
    anuales: clonar(d.anuales).map((c) => ({ id: c.id, nombre: c.nombre, conceptos: c.conceptos.map((x) => ({ id: x.id, nombre: x.nombre, importe: x.importe })) })),
    objetivos, reserva, mesLimite: numf(d.criterios.proMesLimite), redondeo: numf(d.criterios.proRedondeo) || 50,
    bancoNomina: d.criterios.bancoNomina, bancoAnual: d.criterios.autoAnualBanco || d.criterios.bancoNomina,
  };
}
function calcPlan(p) {
  const s = (arr) => (arr || []).reduce((a, x) => a + numf(x.importe), 0);
  const aI = 1 + numf(p.ajIngresos) / 100, aG = 1 + numf(p.ajGastos) / 100;
  const ingMes = s(p.ingresos) * aI;
  const extras = (p.pagasExtra || []).reduce((a, x) => a + numf(x.bruto), 0) * aI;
  const ingAnio = ingMes * 12 + extras;
  const fijosMes = s(p.fijos) * aG, presMes = s(p.variables) * aG;
  const anualesBruto = (p.anuales || []).reduce((a, c) => a + s(c.conceptos), 0) * aG;
  const aporteExtras = extras * (numf(p.extraPct) / 100);
  const mesesAporte = Math.min(12, Math.max(1, Math.round(numf(p.mesLimite)) + 1));
  const necesita = Math.max(0, anualesBruto - numf(p.reserva));
  const usoExtras = Math.min(aporteExtras, necesita);
  const aporteMes = red(Math.max(0, necesita - usoExtras) / mesesAporte, numf(p.redondeo) || 50);
  const objs = (p.objetivos || []).map((o) => { const meses = Math.max(1, numf(o.meses)); const falta = Math.max(0, numf(o.meta) - numf(o.ahorrado)); const cuota = red(falta / meses, 50); return { ...o, cuota, anio: Math.min(falta, cuota * Math.min(12, meses)) }; });
  const objMes = objs.reduce((a, o) => a + o.cuota, 0);
  const objAnio = objs.reduce((a, o) => a + o.anio, 0);
  const fijosAnio = fijosMes * 12, presAnio = presMes * 12;
  const anualesAnio = aporteMes * mesesAporte + usoExtras;
  const libreAnio = ingAnio - fijosAnio - presAnio - anualesAnio - objAnio;
  const margenMes = ingMes - fijosMes - presMes - aporteMes - objMes;
  // transferencias mensuales por banco (primeros meses del año, con aporte a anuales)
  const porBanco = {};
  const suma = (b, v) => { if (!b) b = "_"; porBanco[b] = (porBanco[b] || 0) + v; };
  (p.fijos || []).forEach((g) => suma(g.banco, numf(g.importe) * aG));
  (p.variables || []).forEach((g) => suma(g.banco, numf(g.importe) * aG));
  objs.forEach((o) => suma(o.banco, o.cuota));
  suma(p.bancoAnual, aporteMes);
  return { ingMes, extras, ingAnio, fijosMes, presMes, anualesBruto, aporteMes, mesesAporte, usoExtras, objs, objMes, objAnio, fijosAnio, presAnio, anualesAnio, libreAnio, margenMes, porBanco, necesita };
}

function ListaPlan({ items, onCambio, onBorrar, onAnadir, conBanco, bancoOpts, etiquetaAnadir }) {
  return (
    <>
      {items.map((x) => (
        <div key={x.id} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
          <Campo value={x.nombre} alinear="left" ph="Concepto" onChange={(v) => onCambio(x.id, "nombre", v)} />
          {conBanco && <Sel value={x.banco || ""} onChange={(v) => onCambio(x.id, "banco", v || null)} opciones={bancoOpts} ancho={96} />}
          <Campo value={x.importe} sufijo="€" ancho={92} onChange={(v) => onCambio(x.id, "importe", v)} />
          <Del s={26} onClick={() => onBorrar(x.id)} />
        </div>
      ))}
      <button onClick={onAnadir} style={{ background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 12, fontWeight: 600, cursor: "pointer", padding: "4px 0 2px" }}>{etiquetaAnadir || "Añadir"}</button>
    </>
  );
}
function GrupoPlan({ titulo, total, abierto, onTog, children }) {
  return (
    <div style={{ borderTop: `1px solid ${T.line}` }}>
      <div onClick={onTog} style={{ display: "flex", alignItems: "center", gap: 8, padding: "13px 0", cursor: "pointer" }}>
        <span style={{ flex: 1, fontFamily: T.ui, fontSize: 13.5, fontWeight: 600, color: T.text }}>{titulo}</span>
        {total != null && <span style={{ fontFamily: T.mono, fontSize: 12.5, color: T.mid }}>{total}</span>}
        <div style={{ transform: abierto ? "rotate(180deg)" : "none", transition: "transform 0.2s", display: "flex" }}><Icon n="chevron" s={14} c={T.dim} /></div>
      </div>
      {abierto && <div style={{ paddingBottom: 12 }}>{children}</div>}
    </div>
  );
}

function PlanAnual({ d, upd, ctx, anioPlan }) {
  const [ab, setAb] = useState({});
  const tg = (k) => setAb((s) => ({ ...s, [k]: !s[k] }));
  const p = d.planAnual && d.planAnual.anio === anioPlan ? d.planAnual : null;
  const crear = () => upd((c) => { c.planAnual = planDesde(c, ctx, anioPlan); });
  if (!p) {
    return (
      <Caja pad="26px 22px">
        <div style={{ fontFamily: T.serif, fontSize: 28, color: T.text, lineHeight: 1.1, marginBottom: 8 }}>Plan {anioPlan}</div>
        <div style={{ fontFamily: T.ui, fontSize: 13, color: T.mid, lineHeight: 1.55, marginBottom: 18 }}>Parte de tus datos actuales, proyectados a 1 de enero. Ajústalo sin tocar nada real.</div>
        <div style={{ display: "flex" }}><BotonPill onClick={crear}>Crear plan {anioPlan}</BotonPill></div>
      </Caja>
    );
  }
  const P = calcPlan(p);
  const A = calcPlan(planDesde(d, ctx, anioDe(d.mes))); // año en curso, a año completo, como referencia
  const updP = (fn) => upd((c) => { fn(c.planAnual); });
  const editar = (lista) => (id, campo, v) => updP((pp) => { const x = pp[lista].find((y) => y.id === id); if (x) x[campo] = v; });
  const borrar = (lista) => (id) => updP((pp) => { pp[lista] = pp[lista].filter((y) => y.id !== id); });
  const anadir = (lista, extra = {}) => () => updP((pp) => { pp[lista].push({ id: uid(), nombre: "", importe: 0, ...extra }); });
  const delta = (a, b) => { const x = Math.round(a - b); if (Math.abs(x) < 1) return null; return `${x > 0 ? "+" : "−"}${eur(Math.abs(x))} vs ${anioPlan - 1}`; };
  const pct = (v) => (P.ingAnio > 0 ? Math.round((v / P.ingAnio) * 100) + "%" : "");
  const partes = [
    { key: "fijos", nombre: "Gastos fijos", color: T.sCocoa, valor: P.fijosAnio, dif: delta(P.fijosAnio, A.fijosAnio) },
    { key: "anuales", nombre: "Gastos anuales", color: T.sAzul, valor: P.anualesAnio, dif: [delta(P.anualesBruto, A.anualesBruto), numf(p.reserva) > 0 ? `${eur(numf(p.reserva))} ya en reserva` : null].filter(Boolean).join(" · ") || null },
    { key: "pres", nombre: "Prescindibles", color: T.sOcre, valor: P.presAnio, dif: delta(P.presAnio, A.presAnio) },
    { key: "obj", nombre: "Objetivos", color: T.sVerde, valor: P.objAnio, dif: delta(P.objAnio, A.objAnio) },
  ];
  const aplicar = () => {
    if (!confirm(`¿Aplicar el plan ${anioPlan} a tus datos? Se sustituyen ingresos, gastos mensuales, gastos anuales, objetivos y pagas extra. Exporta antes una copia si quieres conservar la situación actual.`)) return;
    upd((c) => {
      const aI = 1 + numf(p.ajIngresos) / 100, aG = 1 + numf(p.ajGastos) / 100;
      const r2 = (v) => Math.round(numf(v) * 100) / 100;
      const viejoF = Object.fromEntries((c.fijos || []).map((g) => [g.id, g])), viejoV = Object.fromEntries((c.variables || []).map((g) => [g.id, g]));
      c.ingresos = clonar(p.ingresos).map((g) => ({ ...g, importe: r2(numf(g.importe) * aI) }));
      c.fijos = clonar(p.fijos).map((g) => ({ ...(viejoF[g.id] || { pagados: [] }), ...g, importe: r2(numf(g.importe) * aG) }));
      c.variables = clonar(p.variables).map((g) => ({ ...(viejoV[g.id] || { pagados: [] }), ...g, importe: r2(numf(g.importe) * aG) }));
      const pagosDe = {}; (c.anuales || []).forEach((cat) => cat.conceptos.forEach((x) => { pagosDe[x.id] = x.pagos || []; }));
      c.anuales = clonar(p.anuales).map((cat) => ({ ...cat, conceptos: cat.conceptos.map((x) => ({ ...x, importe: r2(numf(x.importe) * aG), pagos: pagosDe[x.id] || [] })) }));
      const viejoO = Object.fromEntries((c.objetivos || []).map((o) => [o.id, o]));
      c.objetivos = clonar(p.objetivos).map((o) => ({ ...(viejoO[o.id] || {}), ...o }));
      c.criterios.pagasExtra = clonar(p.pagasExtra).map((x) => ({ ...x, bruto: r2(numf(x.bruto) * aI) }));
      c.criterios.proExtraPct = numf(p.extraPct);
      c.criterios.proMesLimite = Math.round(numf(p.mesLimite));
      c.planAnual = null;
    });
  };
  const rehacer = () => { if (confirm("¿Rehacer el plan desde tus datos actuales? Se pierden los cambios del plan.")) crear(); };
  const borrarPlan = () => { if (confirm("¿Borrar el plan?")) upd((c) => { c.planAnual = null; }); };
  const bancos = Object.entries(P.porBanco).filter(([, v]) => v > 0.5).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <Caja>
        <Etiqueta>Te quedan al mes en {anioPlan}</Etiqueta>
        <div style={{ fontFamily: T.serif, fontSize: 44, lineHeight: 1.05, color: P.margenMes >= 0 ? T.text : T.neg, letterSpacing: "-0.5px" }}>{eur(P.margenMes)}</div>
        <div style={{ fontFamily: T.ui, fontSize: 12.5, color: T.dim, marginTop: 6 }}>{eur(P.libreAnio)} libres en el año</div>
        <div style={{ height: 14 }} />
        <BarraSeg partes={partes} total={P.ingAnio} />
        {partes.map((x) => <FilaLeyenda key={x.key} color={x.color} nombre={x.nombre} sub={x.dif} valor={<>{eur(x.valor)} <span style={{ color: T.dim, fontSize: 11 }}>{pct(x.valor)}</span></>} />)}
        <FilaLeyenda color="transparent" nombre="Libre" valor={<>{eur(P.libreAnio)} <span style={{ color: T.dim, fontSize: 11 }}>{pct(P.libreAnio)}</span></>} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 0 0", borderTop: `1px solid ${T.line}` }}>
          <span style={{ fontFamily: T.ui, fontSize: 13, fontWeight: 600, color: T.text }}>Ingresos del año</span>
          <span style={{ fontFamily: T.mono, fontSize: 13, color: T.text, textAlign: "right" }}>{eur(P.ingAnio)}{delta(P.ingAnio, A.ingAnio) && <span style={{ display: "block", fontFamily: T.ui, fontSize: 11, color: T.dim }}>{delta(P.ingAnio, A.ingAnio)}</span>}</span>
        </div>
      </Caja>

      <Caja>
        <div style={{ fontFamily: T.serif, fontSize: 20, color: T.text, marginBottom: 4 }}>Cada mes</div>
        <FilaLeyenda color={T.sAzul} nombre="Apartar para anuales" sub={`De enero a ${MESES[P.mesesAporte - 1]}${P.usoExtras > 0 ? ` · las extras cubren ${eur(P.usoExtras)}` : ""}`} valor={eur(P.aporteMes)} />
        <FilaLeyenda color={T.sVerde} nombre="Objetivos" valor={eur(P.objMes)} />
        {bancos.length > 0 && <Etiqueta style={{ marginTop: 14 }}>Necesita cada banco</Etiqueta>}
        {bancos.map(([b, v]) => <FilaLeyenda key={b} color={null} nombre={b === "_" ? "Sin banco" : ctx.nombreBanco(b)} sub={b === p.bancoNomina ? "Se queda: entra la nómina" : null} valor={eur(v)} />)}
      </Caja>

      <Caja pad="6px 18px 8px">
        <GrupoPlan titulo="Supuestos" abierto={!!ab.sup} onTog={() => tg("sup")}>
          <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 1 }}><Etiqueta style={{ fontSize: 11 }}>Subida de ingresos</Etiqueta><Campo value={p.ajIngresos} sufijo="%" ancho="100%" onChange={(v) => updP((pp) => { pp.ajIngresos = v; })} /></div>
            <div style={{ flex: 1 }}><Etiqueta style={{ fontSize: 11 }}>Subida de gastos</Etiqueta><Campo value={p.ajGastos} sufijo="%" ancho="100%" onChange={(v) => updP((pp) => { pp.ajGastos = v; })} /></div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}><Etiqueta style={{ fontSize: 11 }}>Reserva a 1 de enero</Etiqueta><Campo value={p.reserva} sufijo="€" ancho="100%" onChange={(v) => updP((pp) => { pp.reserva = v; })} /></div>
            <div style={{ flex: 1 }}><Etiqueta style={{ fontSize: 11 }}>Apartar hasta</Etiqueta><Sel value={Math.round(numf(p.mesLimite))} onChange={(v) => updP((pp) => { pp.mesLimite = parseInt(v); })} opciones={MESES.map((m, i) => ({ v: i, l: m }))} ancho="100%" /></div>
          </div>
        </GrupoPlan>
        <GrupoPlan titulo="Ingresos" total={`${eur(P.ingMes)}/mes`} abierto={!!ab.ing} onTog={() => tg("ing")}>
          <ListaPlan items={p.ingresos} onCambio={editar("ingresos")} onBorrar={borrar("ingresos")} onAnadir={anadir("ingresos")} etiquetaAnadir="Añadir ingreso" />
          <Etiqueta style={{ marginTop: 12 }}>Pagas extra · {numf(p.extraPct)}% a anuales</Etiqueta>
          {p.pagasExtra.map((x) => (
            <div key={x.id} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
              <Campo value={x.nombre} alinear="left" ph="Paga extra" onChange={(v) => updP((pp) => { pp.pagasExtra.find((y) => y.id === x.id).nombre = v; })} />
              <Sel value={((numf(x.mes) % 12) + 12) % 12} onChange={(v) => updP((pp) => { pp.pagasExtra.find((y) => y.id === x.id).mes = parseInt(v); })} opciones={MESES.map((m, i) => ({ v: i, l: m }))} ancho={70} />
              <Campo value={x.bruto} sufijo="€" ancho={92} onChange={(v) => updP((pp) => { pp.pagasExtra.find((y) => y.id === x.id).bruto = v; })} />
              <Del s={26} onClick={() => updP((pp) => { pp.pagasExtra = pp.pagasExtra.filter((y) => y.id !== x.id); })} />
            </div>
          ))}
          <button onClick={() => updP((pp) => { pp.pagasExtra.push({ id: uid(), nombre: "", mes: 5, bruto: 0 }); })} style={{ background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 12, fontWeight: 600, cursor: "pointer", padding: "4px 0 2px" }}>Añadir paga extra</button>
        </GrupoPlan>
        <GrupoPlan titulo="Gastos fijos" total={`${eur(P.fijosMes)}/mes`} abierto={!!ab.fij} onTog={() => tg("fij")}>
          <ListaPlan items={p.fijos} conBanco bancoOpts={ctx.bancoOptsN} onCambio={editar("fijos")} onBorrar={borrar("fijos")} onAnadir={anadir("fijos", { banco: p.bancoNomina || null })} etiquetaAnadir="Añadir gasto fijo" />
        </GrupoPlan>
        <GrupoPlan titulo="Prescindibles" total={`${eur(P.presMes)}/mes`} abierto={!!ab.pre} onTog={() => tg("pre")}>
          <ListaPlan items={p.variables} conBanco bancoOpts={ctx.bancoOptsN} onCambio={editar("variables")} onBorrar={borrar("variables")} onAnadir={anadir("variables", { banco: p.bancoNomina || null })} etiquetaAnadir="Añadir prescindible" />
        </GrupoPlan>
        <GrupoPlan titulo="Gastos anuales" total={`${eur(P.anualesBruto)}/año`} abierto={!!ab.anu} onTog={() => tg("anu")}>
          {p.anuales.map((cat) => (
            <div key={cat.id} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                <Campo value={cat.nombre} alinear="left" ph="Bloque" onChange={(v) => updP((pp) => { pp.anuales.find((y) => y.id === cat.id).nombre = v; })} />
                <Del s={26} onClick={() => updP((pp) => { pp.anuales = pp.anuales.filter((y) => y.id !== cat.id); })} />
              </div>
              <div style={{ paddingLeft: 10, borderLeft: `2px solid ${T.line}` }}>
                <ListaPlan items={cat.conceptos}
                  onCambio={(id, campo, v) => updP((pp) => { const x = pp.anuales.find((y) => y.id === cat.id).conceptos.find((z) => z.id === id); if (x) x[campo] = v; })}
                  onBorrar={(id) => updP((pp) => { const cc = pp.anuales.find((y) => y.id === cat.id); cc.conceptos = cc.conceptos.filter((z) => z.id !== id); })}
                  onAnadir={() => updP((pp) => { pp.anuales.find((y) => y.id === cat.id).conceptos.push({ id: uid(), nombre: "", importe: 0 }); })}
                  etiquetaAnadir="Añadir concepto" />
              </div>
            </div>
          ))}
          <button onClick={() => updP((pp) => { pp.anuales.push({ id: uid(), nombre: "", conceptos: [] }); })} style={{ background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 12, fontWeight: 600, cursor: "pointer", padding: "4px 0 2px" }}>Añadir bloque</button>
        </GrupoPlan>
        <GrupoPlan titulo="Objetivos" total={`${eur(P.objMes)}/mes`} abierto={!!ab.obj} onTog={() => tg("obj")}>
          {p.objetivos.map((o) => {
            const po = P.objs.find((x) => x.id === o.id);
            const set = (campo) => (v) => updP((pp) => { pp.objetivos.find((y) => y.id === o.id)[campo] = v; });
            return (
              <div key={o.id} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 6 }}>
                  <Campo value={o.nombre} alinear="left" ph="Objetivo" onChange={set("nombre")} />
                  <Del s={26} onClick={() => updP((pp) => { pp.objetivos = pp.objetivos.filter((y) => y.id !== o.id); })} />
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <div style={{ flex: 1 }}><Etiqueta style={{ fontSize: 10.5, marginBottom: 3 }}>Meta</Etiqueta><Campo value={o.meta} sufijo="€" ancho="100%" onChange={set("meta")} /></div>
                  <div style={{ flex: 1 }}><Etiqueta style={{ fontSize: 10.5, marginBottom: 3 }}>A 1 de enero</Etiqueta><Campo value={o.ahorrado} sufijo="€" ancho="100%" onChange={set("ahorrado")} /></div>
                  <div style={{ width: 62 }}><Etiqueta style={{ fontSize: 10.5, marginBottom: 3 }}>Meses</Etiqueta><Campo value={o.meses} ancho="100%" onChange={set("meses")} /></div>
                </div>
                {po && <div style={{ fontFamily: T.mono, fontSize: 11, color: T.dim, marginTop: 5 }}>{eur(po.cuota)}/mes · {eur(po.anio)} en {anioPlan}</div>}
              </div>
            );
          })}
          <button onClick={() => updP((pp) => { pp.objetivos.push({ id: uid(), nombre: "", meta: 0, ahorrado: 0, meses: 12, banco: p.bancoNomina || null, auto: false }); })} style={{ background: "none", border: "none", color: T.accent, fontFamily: T.ui, fontSize: 12, fontWeight: 600, cursor: "pointer", padding: "4px 0 2px" }}>Añadir objetivo</button>
        </GrupoPlan>
      </Caja>

      <div style={{ display: "flex", gap: 8, margin: "14px 0 8px" }}>
        <BotonPill onClick={aplicar}>Aplicar a mis datos</BotonPill>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <BotonPill tono="secundario" onClick={rehacer}>Rehacer</BotonPill>
        <BotonPill tono="peligro" onClick={borrarPlan}>Borrar plan</BotonPill>
      </div>
    </>
  );
}

function Fila({ l, v, c, pad = "6px 0" }) { return <div style={{ display: "flex", justifyContent: "space-between", padding: pad, fontFamily: T.ui, fontSize: 12.5, color: T.mid }}><span style={{ paddingRight: 8 }}>{l}</span><span style={{ fontFamily: T.mono, color: c || T.mid, whiteSpace: "nowrap" }}>{v}</span></div>; }
function Panel({ children, tono }) { return <div style={{ background: tono ? `${tono}0d` : T.panel, border: `1px solid ${tono ? tono + "33" : T.border}`, borderRadius: 16, padding: "16px 18px", marginBottom: 12, boxShadow: tono ? "none" : T.shadow }}>{children}</div>; }
const __root = ReactDOM.createRoot(document.getElementById("root"));
__root.render(React.createElement(App));
window.__appMontada = true;
