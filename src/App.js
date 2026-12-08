import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://zhmlpojlrxarqvnllfug.supabase.co";
const SUPABASE_KEY = "sb_publishable_UbPnRU29NAgE5udCVYkvgQ_DPXYp9NE";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ─────────────────────────────────────────────────────────────
// SEED DATA — cargado solo si la base está vacía
// ─────────────────────────────────────────────────────────────
const SEED_PLANTS = [
  { id: "p1", name: "Lavanda", emoji: "💜", family: "Lamiaceae", description: "Arbusto aromático mediterráneo. Ideal para bordes y atraer polinizadores.", height_min: 60, height_max: 90, diameter_min: 60, diameter_max: 80, flowering_season: ["Primavera","Verano"], flower_color: "#b39ddb", lifecycle: "perenne", role: ["estructura","floración","aromática"], offseason: "Mantiene follaje gris plateado en invierno. Pierde vigor pero no muere.", water_days: 10, sunlight: "pleno sol", zone: ["templada","mediterránea"], tags: ["sequía","polinizadores","perfume"], plant_of_day: false, community_notes: [{ user: "MartaB", date: "2024-08", text: "Podé en agosto post-floración y brotó increíble en primavera." },{ user: "GardensBA", date: "2024-03", text: "En Buenos Aires conviene protegerla de heladas fuertes con mulch." }] },
  { id: "p2", name: "Tomate Cherry", emoji: "🍅", family: "Solanaceae", description: "Variedad pequeña y productiva. Ideal para macetas y huerta urbana.", height_min: 100, height_max: 180, diameter_min: 40, diameter_max: 60, flowering_season: ["Verano"], flower_color: "#fff176", lifecycle: "anual", role: ["producción","floración"], offseason: "Planta anual — muere con el frío. Recolectar semillas para próxima temporada.", water_days: 2, sunlight: "pleno sol", zone: ["templada","subtropical"], tags: ["comestible","huerta","maceta"], plant_of_day: true, community_notes: [{ user: "HuertoFeliz", date: "2024-12", text: "Siembro en octubre en Buenos Aires. Primera cosecha en enero." }] },
  { id: "p3", name: "Jacarandá", emoji: "🌳", family: "Bignoniaceae", description: "Árbol ornamental de floración espectacular, violeta intenso. Caducifolio.", height_min: 600, height_max: 1500, diameter_min: 400, diameter_max: 800, flowering_season: ["Primavera"], flower_color: "#7c4dff", lifecycle: "perenne", role: ["estructura","sombra","floración"], offseason: "Pierde hojas en invierno. La copa desnuda muestra su estructura escultural.", water_days: 14, sunlight: "pleno sol", zone: ["templada","subtropical"], tags: ["árbol","sombra","icónico"], plant_of_day: false, community_notes: [] },
  { id: "p4", name: "Albahaca", emoji: "🌿", family: "Lamiaceae", description: "Hierba aromática esencial. Compañera perfecta del tomate en la huerta.", height_min: 30, height_max: 60, diameter_min: 20, diameter_max: 40, flowering_season: ["Verano"], flower_color: "#ffffff", lifecycle: "anual", role: ["producción","aromática"], offseason: "Muere con el frío. Dejar florecer al final para recolectar semillas.", water_days: 2, sunlight: "semisombra", zone: ["templada","subtropical"], tags: ["comestible","aromática","compañera"], plant_of_day: false, community_notes: [{ user: "MartaB", date: "2024-01", text: "Pinchar las flores para que produzca más hojas durante más tiempo." }] }
];

const SEED_GARDENS = [
  { id: "g1", name: "Mi jardín principal", location: "Buenos Aires", zone: "templada", beds: [{ id: "b1", name: "Cantero frontal", shape: "rect", w: 4, h: 1.5, plantIds: ["p1","p3"] },{ id: "b2", name: "Huerta", shape: "rect", w: 3, h: 2, plantIds: ["p2","p4"] }] }
];

const SEED_TASKS = [
  { id: "t1", plant_id: "p1", garden_id: "g1", bed_id: "b1", type: "poda", date: "2024-08-15", note: "Poda post-floración. Quedó muy compacta.", learned_pattern: true },
  { id: "t2", plant_id: "p2", garden_id: "g1", bed_id: "b2", type: "siembra", date: "2024-10-10", note: "Siembra en almácigo. Germinó en 8 días.", learned_pattern: true },
  { id: "t3", plant_id: "p4", garden_id: "g1", bed_id: "b2", type: "poda", date: "2025-01-20", note: "Pinché flores para prolongar cosecha.", learned_pattern: false }
];

const SEED_RECORDS = [
  { id: "r1", plant_id: "p1", garden_id: "g1", date: "2025-04-01", text: "La lavanda comenzó a brotar con fuerza luego de la poda de agosto.", evolution: "positiva" },
  { id: "r2", plant_id: "p2", garden_id: "g1", date: "2025-01-15", text: "Primera cosecha de cherry, abundante. Unas 300g esta semana.", evolution: "positiva" }
];

const SEED_PESTS = [
  { id: "pe1", plant_id: "p2", name: "Mosca blanca", date: "2024-12-20", treatment: "Jabón potásico + agua. Aplicar cada 5 días x 2 semanas.", resolved: true }
];

const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const TASK_TYPES = ["riego","poda","fertilización","siembra","trasplante","cosecha","tratamiento","observación","limpieza","otro"];
const LIFECYCLE_LABEL = { anual: "🌱 Anual", bianual: "🌿 Bianual", perenne: "🌳 Perenne" };
const BITACORA_CATEGORIES = ["clima", "flora silvestre", "fauna", "comunidad", "observación general", "otro"];
const BITACORA_CATEGORY_ICON = { clima: "🌦", "flora silvestre": "🌼", fauna: "🐝", comunidad: "🏘️", "observación general": "🔎", otro: "📝" };
const BITACORA_TASK_TYPES = ["poda", "riego", "siembra", "trasplante", "fertilización", "raleo", "limpieza", "control de plagas", "cosecha", "observación", "otro"];
const BITACORA_TASK_TYPE_ICON = { poda: "✂️", riego: "💧", siembra: "🌱", trasplante: "🪴", fertilización: "🌾", raleo: "➖", limpieza: "🧹", "control de plagas": "🐛", cosecha: "🧺", observación: "🔍", otro: "📝" };
const PLANT_STATUSES = ["en tierra", "en maceta", "en espera de plantar", "deseada"];
const PLANT_STATUS_ICON = { "en tierra": "🌱", "en maceta": "🪴", "en espera de plantar": "⏳", "deseada": "💭" };
const LEAF_SHAPES = ["acintada", "lobulada", "redondeada", "compuesta", "acicular", "lanceolada"];
const PLANT_HABITS = ["columnar", "esférico", "rastrero", "trepador", "arbustivo", "arborescente"];
const GARDEN_STYLES = ["formal", "naturalista", "pradera/pastizal", "mediterráneo", "huerta", "mixto", "otro"];
const GARDEN_STYLE_ICON = { formal: "🏛️", naturalista: "🌿", "pradera/pastizal": "🌾", mediterráneo: "🫒", huerta: "🥕", mixto: "🎨", otro: "📝" };
const FLOWER_COLOR_FAMILIES = ["blanco", "amarillo", "naranja", "rojo", "rosa", "violeta", "azul", "verde"];
const FLOWER_FAMILY_SWATCH = { blanco: "#ffffff", amarillo: "#f5d020", naranja: "#f08c20", rojo: "#d03030", rosa: "#f090b8", violeta: "#8a5ac8", azul: "#4a80d0", verde: "#7ab850" };
const SEASON_MONTHS = { verano: [11, 0, 1], otoño: [2, 3, 4], invierno: [5, 6, 7], primavera: [8, 9, 10] };

const normalizeText = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

function colorFamily(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (l > 0.88 || (s < 0.15 && l > 0.7)) return "blanco";
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  if (h >= 345 || h < 15) return l > 0.72 ? "rosa" : "rojo";
  if (h < 45) return "naranja";
  if (h < 70) return "amarillo";
  if (h < 170) return "verde";
  if (h < 250) return "azul";
  if (h < 330) return l > 0.75 ? "rosa" : "violeta";
  return "rosa";
}

function plantFloweringMonths(plant) {
  const months = new Set();
  (plant.floweringSeason || []).forEach(entry => {
    const key = normalizeText(entry);
    const idx = MONTHS.findIndex(m => normalizeText(m) === key || normalizeText(m).slice(0, 3) === key);
    if (idx >= 0) months.add(idx);
    if (SEASON_MONTHS[key]) SEASON_MONTHS[key].forEach(i => months.add(i));
  });
  return months;
}

const PHOTO_BUCKET = "plant-photos";

// Reduce fotos grandes (celular) antes de subirlas; si algo falla sube el original.
async function resizeImage(file, maxSide = 1600, quality = 0.85) {
  const draw = async (src, w, h) => {
    const scale = Math.min(1, maxSide / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.getContext("2d").drawImage(src, 0, 0, canvas.width, canvas.height);
    return new Promise(res => canvas.toBlob(res, "image/jpeg", quality));
  };
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    return (await draw(bmp, bmp.width, bmp.height)) || file;
  } catch (e) {
    // Formatos que createImageBitmap no lee: se prueba con un <img> (el navegador sabe decodificarlos).
    try {
      const url = URL.createObjectURL(file);
      const img = await new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = url; });
      const blob = await draw(img, img.naturalWidth, img.naturalHeight);
      URL.revokeObjectURL(url);
      return blob || file;
    } catch (e2) {
      return file;
    }
  }
}

// Atajo de pegado según el sistema, para mostrar en los textos de ayuda.
const PASTE_KEY = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform || "") ? "⌘V" : "Ctrl+V";
// Con mouse o trackpad se ofrecen arrastrar y pegar; en pantallas táctiles alcanza con el selector nativo.
const HAS_POINTER = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(pointer: fine)").matches;

const IMAGE_EXT = /\.(jpe?g|png|gif|webp|heic|heif|tiff?|bmp|avif)$/i;
const isImageFile = (f) => f.type.startsWith("image/") || (!f.type && IMAGE_EXT.test(f.name || ""));
const isFileDrag = (e) => Array.from(e.dataTransfer?.types || []).includes("Files");

// Recibe imágenes pegadas (Cmd+V / Ctrl+V) o arrastradas a la ventana mientras `enabled` sea true.
// Devuelve true mientras se está arrastrando un archivo, para mostrar la zona donde soltar.
function usePhotoIntake(onImages, enabled = true) {
  const cb = useRef(onImages);
  cb.current = onImages;
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!enabled) return undefined;
    let timer = null;
    const stop = () => { clearTimeout(timer); setDragging(false); };

    const onPaste = (e) => {
      const cd = e.clipboardData;
      if (!cd) return;
      let files = Array.from(cd.files || []).filter(isImageFile);
      if (!files.length) {
        files = Array.from(cd.items || []).filter(it => it.kind === "file" && it.type.startsWith("image/")).map(it => it.getAsFile()).filter(Boolean);
      }
      if (!files.length) return;
      const t = e.target;
      const editable = t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && !["file", "checkbox", "radio", "button"].includes(t.type)) || t.isContentEditable);
      // En un campo de texto gana el texto, salvo que sea solo el nombre o la ruta del archivo copiado.
      const text = (cd.getData("text/plain") || "").trim();
      const isFileName = text.split(/\r?\n/).every(line => IMAGE_EXT.test(line) || line.startsWith("file://"));
      if (editable && text && !isFileName) return;
      e.preventDefault();
      cb.current(files);
    };

    // dragover se repite mientras el archivo sigue encima; si deja de llegar, se oculta la zona.
    const onDragOver = (e) => {
      if (!isFileDrag(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      setDragging(true);
      clearTimeout(timer);
      timer = setTimeout(stop, 800);
    };
    const onDragLeave = (e) => { if (!e.relatedTarget) stop(); };
    const onDrop = (e) => {
      if (!isFileDrag(e)) return;
      e.preventDefault();
      stop();
      const files = Array.from(e.dataTransfer.files || []).filter(isImageFile);
      if (files.length) cb.current(files);
      else window.alert("Eso no es una imagen. Arrastrá una foto (JPG, PNG, HEIC…).");
    };

    document.addEventListener("paste", onPaste);
    window.addEventListener("dragenter", onDragOver);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      stop();
      document.removeEventListener("paste", onPaste);
      window.removeEventListener("dragenter", onDragOver);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [enabled]);

  return dragging;
}

// Zona visible para soltar. No captura eventos: soltar en cualquier parte de la ventana funciona.
function DropOverlay({ visible, label }) {
  if (!visible) return null;
  // Se monta en <body> para cubrir toda la ventana aunque la página tenga animaciones con transform.
  return createPortal(
    <div data-drop-overlay style={{ position: "fixed", inset: 0, zIndex: 400, pointerEvents: "none", background: "rgba(44,36,22,0.55)", padding: 20, display: "flex", fontFamily: "'Inter', -apple-system, sans-serif" }}>
      <div style={{ flex: 1, border: "3px dashed #d4f0a8", borderRadius: 18, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: "#fff", textAlign: "center", padding: 20 }}>
        <div style={{ fontSize: 52 }}>📷</div>
        <div style={{ fontSize: 22, fontWeight: 600 }}>Soltá las imágenes acá</div>
        <div style={{ fontSize: 15, opacity: 0.9 }}>{label}</div>
      </div>
    </div>,
    document.body
  );
}

// Sube una foto al bucket y devuelve su URL pública.
async function uploadPhoto(file, folder) {
  const blob = await resizeImage(file);
  if (!/^image\/(jpeg|png|gif|webp)$/.test(blob.type)) {
    throw new Error(`Este navegador no puede leer "${file.name || "la imagen"}" (por ejemplo, un HEIC). Probá con Safari, o exportala como JPG.`);
  }
  const ext = blob.type === "image/jpeg" ? "jpg" : ((file.name || "").split(".").pop() || "jpg").toLowerCase();
  const path = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: blob.type || file.type || "image/jpeg" });
  if (error) throw new Error("No se pudo subir la foto: " + error.message);
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}

async function removePhotoFile(url) {
  const marker = `/${PHOTO_BUCKET}/`;
  const i = (url || "").indexOf(marker);
  if (i < 0) return;
  await supabase.storage.from(PHOTO_BUCKET).remove([decodeURIComponent(url.slice(i + marker.length))]);
}

// Borra el archivo solo si ninguna ficha ni anotación lo sigue usando (una foto puede estar en varias).
// Ante cualquier duda (error de consulta) el archivo se conserva.
async function deletePhotoIfUnused(url) {
  const checks = await Promise.all([
    supabase.from("plants").select("id").contains("photos", [url]).limit(1),
    supabase.from("bitacora").select("id").contains("photo_urls", [url]).limit(1),
    supabase.from("bitacora").select("id").eq("photo_url", url).limit(1),
  ]);
  if (checks.some(r => r.error || r.data.length)) return;
  await removePhotoFile(url);
}

// Sube varias fotos; si una falla, se descartan las que ya habían subido.
async function uploadPhotos(files, folder) {
  const urls = [];
  try {
    for (const f of files) urls.push(await uploadPhoto(f, folder));
  } catch (e) {
    for (const u of urls) await removePhotoFile(u);
    throw e;
  }
  return urls;
}

// ── @menciones ───────────────────────────────────────────────
// En el texto guardado una mención se escribe @[Etiqueta](p:ID) (planta) o @[Etiqueta](b:ID) (cantero).
// En el editor se ve como "@Etiqueta".
const MENTION_SRC = "@\\[([^\\]]+)\\]\\((p|b):([^)]+)\\)";

function decodeMentions(stored) {
  const mentions = [];
  const text = (stored || "").replace(new RegExp(MENTION_SRC, "g"), (m, label, type, id) => {
    if (!mentions.some(x => x.id === id && x.type === type)) mentions.push({ type, id, label });
    return "@" + label;
  });
  return { text, mentions };
}

// Convierte "@Etiqueta" en token solo para las menciones que siguen presentes en el texto.
function encodeMentions(text, mentions) {
  let out = text;
  const used = [];
  [...mentions].sort((a, b) => b.label.length - a.label.length).forEach(m => {
    const needle = "@" + m.label;
    if (out.includes(needle)) {
      out = out.split(needle).join(`@[${m.label}](${m.type}:${m.id})`);
      used.push(m);
    }
  });
  return { stored: out, used };
}

// ── Tareas inferidas del texto ───────────────────────────────
// Para ampliar la detección alcanza con agregar palabras a una lista (o un tipo nuevo).
// Se ignoran tildes y mayúsculas. El tipo debe coincidir con los tipos de tarea de la app.
const TASK_KEYWORDS = {
  riego: ["regué", "regamos", "regó", "riego"],
  poda: ["podé", "podamos", "podó", "poda"],
  trasplante: ["trasplanté", "trasplantamos", "trasplantó", "trasplante"],
  fertilización: ["fertilicé", "fertilizamos", "fertilizó", "fertilización"],
  siembra: ["sembré", "sembramos", "sembró", "siembra"],
  limpieza: ["desherbé", "desherbamos", "desherbado", "desmalezé", "desmalezamos", "desmalezado"],
};
const TASK_KEYWORD_RULES = Object.entries(TASK_KEYWORDS).flatMap(([type, words]) =>
  words.map(w => ({ type, re: new RegExp(`(^|[^a-z0-9])${normalizeText(w)}(?![a-z0-9])`, "g") }))
);

// Recibe el texto guardado (con @[Etiqueta](p:ID)) y devuelve [{ type, plantId, plantLabel, bedId, note }].
// Cada palabra clave se aplica a las plantas mencionadas después de ella en la misma oración (hasta la
// siguiente palabra clave); si no hay, a las mencionadas antes, y si tampoco, a las que vengan después
// en la oración ("regué y desherbé @Tomate"). Una mención de cantero en la oración
// se guarda como cantero de la tarea. "no regué" no cuenta.
function inferTasks(stored) {
  const refs = [];
  const masked = (stored || "").replace(new RegExp(MENTION_SRC, "g"), (m, label, type, id) => {
    refs.push({ type, id, label });
    return `\u0001${refs.length - 1}\u0002`;
  });
  const out = [];
  const seen = new Set();
  masked.split(/[.!?\n;]+/).forEach(sentence => {
    const norm = normalizeText(sentence);
    const holders = [...norm.matchAll(/\u0001(\d+)\u0002/g)].map(m => ({ pos: m.index, ref: refs[Number(m[1])] }));
    if (!holders.length) return;
    const kws = [];
    TASK_KEYWORD_RULES.forEach(rule => {
      for (const m of norm.matchAll(rule.re)) {
        const idx = m.index + m[1].length;
        const before = norm.slice(0, idx);
        if (/(^|[^a-z])(no|nunca|ni)\s+(\S+\s+)?$/.test(before)) continue;
        kws.push({ type: rule.type, idx });
      }
    });
    kws.sort((a, b) => a.idx - b.idx);
    const plain = sentence.replace(/\u0001(\d+)\u0002/g, (m, n) => "@" + refs[Number(n)].label).trim();
    const bedId = (holders.find(h => h.ref.type === "b") || {}).ref?.id || "";
    kws.forEach((kw, i) => {
      const end = i + 1 < kws.length ? kws[i + 1].idx : norm.length;
      let targets = holders.filter(h => h.pos > kw.idx && h.pos < end);
      if (!targets.length) targets = holders.filter(h => h.pos < kw.idx);
      if (!targets.length) targets = holders.filter(h => h.pos > kw.idx);
      targets.filter(h => h.ref.type === "p").forEach(h => {
        const key = h.ref.id + "|" + kw.type;
        if (seen.has(key)) return;
        seen.add(key);
        out.push({ type: kw.type, plantId: h.ref.id, plantLabel: h.ref.label, bedId, note: plain });
      });
    });
  });
  return out;
}

// Muestra el texto de una entrada con las menciones resaltadas (y clickeables si se pasa onPlant).
function renderRichText(stored, { plants = [], onPlant } = {}) {
  const parts = [];
  const re = new RegExp(MENTION_SRC, "g");
  let last = 0, m, k = 0;
  const src = stored || "";
  while ((m = re.exec(src)) !== null) {
    if (m.index > last) parts.push(src.slice(last, m.index));
    const [, label, type, id] = m;
    if (type === "p") {
      const exists = plants.some(pl => pl.id === id);
      parts.push(
        <span key={k++} className={exists && onPlant ? "plant-link" : undefined} onClick={exists && onPlant ? () => onPlant(id) : undefined}
          style={{ fontWeight: 600, color: "#4a7a2a", background: "#eef4e0", borderRadius: 6, padding: "0 4px" }}>@{label}</span>
      );
    } else {
      parts.push(<span key={k++} style={{ fontWeight: 600, color: "#7a5a2a", background: "#f6ecd8", borderRadius: 6, padding: "0 4px" }}>📐 {label}</span>);
    }
    last = m.index + m[0].length;
  }
  if (last < src.length) parts.push(src.slice(last));
  return parts;
}

// Plantas del jardín activo: las de sus canteros + las que no están en ningún cantero.
function plantsOfGarden(plants, gardens, garden) {
  const placedAnywhere = new Set(gardens.flatMap(g => (g.beds || []).flatMap(b => b.plantIds || [])));
  const placedHere = new Set((garden?.beds || []).flatMap(b => b.plantIds || []));
  return plants.filter(p => placedHere.has(p.id) || !placedAnywhere.has(p.id));
}

// Opciones del menú de @: plantas y canteros del jardín activo, con etiquetas que no se repiten.
function buildMentionCandidates(plantsHere, garden) {
  const beds = garden?.beds || [];
  const bedsOf = (pid) => beds.filter(b => (b.plantIds || []).includes(pid)).map(b => b.name);
  const nameCount = {};
  plantsHere.forEach(p => { const k = normalizeText(p.name); nameCount[k] = (nameCount[k] || 0) + 1; });
  const clean = (t) => (t || "").replace(/[\]\n]/g, " ").trim();
  const items = [];
  const seen = new Set();
  const uniqueLabel = (base, fallbackSuffix) => {
    let label = base;
    if (seen.has(normalizeText(label))) label = `${base} (${fallbackSuffix})`;
    let n = 2;
    while (seen.has(normalizeText(label))) label = `${base} (${fallbackSuffix} ${n++})`;
    seen.add(normalizeText(label));
    return label;
  };
  plantsHere.forEach(p => {
    const where = bedsOf(p.id).join(", ");
    const hint = where || (p.status && p.status !== "en tierra" ? p.status : "");
    const dup = nameCount[normalizeText(p.name)] > 1;
    const distinct = where || p.status || clean((p.myObservations || p.description || "").slice(0, 24)) || p.id.slice(-4);
    const base = clean(dup ? `${p.name} — ${distinct}` : p.name);
    items.push({ type: "p", id: p.id, name: p.name, label: uniqueLabel(base, "planta"), hint, icon: p.emoji || "🌿" });
  });
  beds.forEach(b => {
    items.push({ type: "b", id: b.id, name: b.name, label: uniqueLabel(clean(b.name), "cantero"), hint: "cantero", icon: "📐" });
  });
  return items;
}

function weekOfYear(d) {
  const start = new Date(d.getFullYear(), 0, 1);
  return Math.floor((d - start) / (7 * 24 * 3600 * 1000));
}

function plantFacts(p) {
  const facts = [];
  if (p.description) facts.push(p.description);
  const h = Number(p.heightCm?.[1]), w = Number(p.diameterCm?.[1]);
  if (h > 0) facts.push(`Puede llegar a ${h} cm de altura${w > 0 ? ` y ${w} cm de diámetro` : ""}.`);
  if ((p.floweringSeason || []).length) facts.push(`Florece en ${p.floweringSeason.join(", ")}.`);
  if (p.habit || p.leafShape) facts.push(`${p.habit ? `Porte ${p.habit}` : ""}${p.habit && p.leafShape ? ", " : ""}${p.leafShape ? `hojas de forma ${p.leafShape}` : ""}.`);
  if (p.offseason) facts.push(p.offseason);
  return facts;
}

function plantsConflict(a, b) {
  const hits = (p, other) => (p.incompatibleWith || []).some(n => normalizeText(n) === normalizeText(other.name));
  return hits(a, b) || hits(b, a);
}

function findBedConflicts(plantIds, allPlants) {
  const inBed = (plantIds || []).map(id => allPlants.find(p => p.id === id)).filter(Boolean);
  const pairs = [];
  for (let i = 0; i < inBed.length; i++) {
    for (let j = i + 1; j < inBed.length; j++) {
      if (plantsConflict(inBed[i], inBed[j])) pairs.push([inBed[i], inBed[j]]);
    }
  }
  return pairs;
}

function getCurrentSeason() {
  const m = new Date().getMonth();
  if (m >= 11 || m <= 1) return "Verano";
  if (m >= 2 && m <= 4) return "Otoño";
  if (m >= 5 && m <= 7) return "Invierno";
  return "Primavera";
}

// Convertir planta de DB a formato app
function dbToPlant(p) {
  return {
    id: p.id, name: p.name, emoji: p.emoji, family: p.family,
    description: p.description,
    heightCm: [p.height_min, p.height_max],
    diameterCm: [p.diameter_min, p.diameter_max],
    floweringSeason: p.flowering_season || [],
    flowerColor: p.flower_color,
    foliageColor: p.foliage_color || "",
    leafShape: p.leaf_shape || "",
    habit: p.habit || "",
    lifecycle: p.lifecycle, role: p.role || [],
    offseason: p.offseason, waterDays: p.water_days,
    sunlight: p.sunlight, zone: p.zone || [],
    tags: p.tags || [], plantOfDay: p.plant_of_day,
    communityNotes: p.community_notes || [], images: [],
    inGarden: p.in_garden !== false,
    status: p.status || "en tierra",
    aiSuggestedFields: p.ai_suggested_fields || [],
    substrate: p.substrate || "",
    compatibleWith: p.compatible_with || [],
    incompatibleWith: p.incompatible_with || [],
    scientificName: p.scientific_name || "",
    myObservations: p.my_observations || "",
    bloomInGarden: p.bloom_in_garden || "",
    photos: p.photos || []
  };
}

// Convertir planta de app a formato DB
function plantToDb(p) {
  return {
    id: p.id, name: p.name, emoji: p.emoji, family: p.family,
    description: p.description,
    height_min: p.heightCm[0], height_max: p.heightCm[1],
    diameter_min: p.diameterCm[0], diameter_max: p.diameterCm[1],
    flowering_season: p.floweringSeason,
    flower_color: p.flowerColor,
    foliage_color: p.foliageColor || "",
    leaf_shape: p.leafShape || "",
    habit: p.habit || "",
    lifecycle: p.lifecycle, role: p.role,
    offseason: p.offseason, water_days: p.waterDays,
    sunlight: p.sunlight, zone: p.zone,
    tags: p.tags, plant_of_day: p.plantOfDay,
    community_notes: p.communityNotes,
    in_garden: p.inGarden !== false,
    status: p.status || "en tierra",
    ai_suggested_fields: p.aiSuggestedFields || [],
    substrate: p.substrate || "",
    compatible_with: p.compatibleWith || [],
    incompatible_with: p.incompatibleWith || [],
    scientific_name: p.scientificName || "",
    my_observations: p.myObservations || "",
    bloom_in_garden: p.bloomInGarden || ""
  };
}

function dbToTask(t) {
  return { id: t.id, plantId: t.plant_id, gardenId: t.garden_id, bedId: t.bed_id, type: t.type, date: t.date, note: t.note, learnedPattern: t.learned_pattern };
}
function dbToRecord(r) {
  return { id: r.id, plantId: r.plant_id, gardenId: r.garden_id, date: r.date, text: r.text, evolution: r.evolution };
}
function dbToPest(p) {
  return { id: p.id, plantId: p.plant_id, name: p.name, date: p.date, treatment: p.treatment, resolved: p.resolved };
}
function dbToBitacora(b) {
  const plantIds = b.plant_ids && b.plant_ids.length ? b.plant_ids : (b.plant_id ? [b.plant_id] : []);
  // photo_url es la columna anterior (una sola foto); photo_urls la reemplaza.
  const photoUrls = b.photo_urls && b.photo_urls.length ? b.photo_urls : (b.photo_url ? [b.photo_url] : []);
  return { id: b.id, date: b.date, category: b.category, text: b.text, gardenId: b.garden_id || "", plantIds, bedIds: b.bed_ids || [], taskTypes: b.task_types || [], photoUrls };
}

// ─────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────
export default function JardinApp() {
  const [plants, setPlants] = useState([]);
  const [gardens, setGardens] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [records, setRecords] = useState([]);
  const [pests, setPests] = useState([]);
  const [bitacora, setBitacora] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeSection, setActiveSection] = useState("inicio");
  const [activeGarden, setActiveGarden] = useState("");
  const [guruRows, setGuruRows] = useState([]);
  const [selectedPlantId, setSelectedPlantId] = useState(null);
  const [isPublicView, setIsPublicView] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [autoOpenAdd, setAutoOpenAdd] = useState(false);
  const [showNewGarden, setShowNewGarden] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false); // menú "Más" de la barra inferior (celular)

  // Sin esto, soltar una imagen donde no hay campo de foto hace que el navegador la abra y se pierda la pantalla.
  useEffect(() => {
    const guard = (e) => { if (isFileDrag(e)) e.preventDefault(); };
    window.addEventListener("dragover", guard);
    window.addEventListener("drop", guard);
    return () => { window.removeEventListener("dragover", guard); window.removeEventListener("drop", guard); };
  }, []);

  const garden = gardens.find(g => g.id === activeGarden);

  // Cargar datos de Supabase al inicio
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // Verificar si hay datos
        const { data: existingPlants } = await supabase.from("plants").select("id");

        if (!existingPlants || existingPlants.length === 0) {
          // Insertar datos semilla
          await supabase.from("plants").insert(SEED_PLANTS);
          await supabase.from("gardens").insert(SEED_GARDENS);
          await supabase.from("tasks").insert(SEED_TASKS);
          await supabase.from("records").insert(SEED_RECORDS);
          await supabase.from("pests").insert(SEED_PESTS);
        }

        // Cargar todos los datos
        const [p, g, t, r, pe, bt, gu] = await Promise.all([
          supabase.from("plants").select("*"),
          supabase.from("gardens").select("*"),
          supabase.from("tasks").select("*"),
          supabase.from("records").select("*"),
          supabase.from("pests").select("*"),
          supabase.from("bitacora").select("*"),
          supabase.from("guru_calendar").select("*")
        ]);

        setPlants((p.data || []).map(dbToPlant));
        setGardens(g.data || []);
        setTasks((t.data || []).map(dbToTask));
        setRecords((r.data || []).map(dbToRecord));
        setPests((pe.data || []).map(dbToPest));
        setBitacora((bt.data || []).map(dbToBitacora));
        setGuruRows((gu.data || []).filter(row => row.titulo || row.descripcion).sort((a, b) => (Number(a.prioridad) || 99) - (Number(b.prioridad) || 99)));
        if (g.data && g.data.length > 0) {
          const def = g.data.find(x => x.is_default) || g.data[0];
          setActiveGarden(def.id);
        }
      } catch (err) {
        console.error("Error cargando datos:", err);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const getPlantContext = useCallback((plantId) => {
    const plant = plants.find(p => p.id === plantId);
    const plantTasks = tasks.filter(t => t.plantId === plantId);
    const plantRecords = records.filter(r => r.plantId === plantId);
    const plantPests = pests.filter(p => p.plantId === plantId);
    const inBeds = gardens.flatMap(g => (g.beds || []).filter(b => b.plantIds && b.plantIds.includes(plantId)).map(b => ({ ...b, gardenName: g.name })));
    const plantBitacora = bitacora.filter(b => b.plantIds.includes(plantId));
    return { plant, tasks: plantTasks, records: plantRecords, pests: plantPests, inBeds, bitacora: plantBitacora };
  }, [plants, tasks, records, pests, gardens, bitacora]);

  const updatePlantNote = async (plantId, note) => {
    const plant = plants.find(p => p.id === plantId);
    if (!plant) return;
    const newNote = { user: "Yo", date: new Date().toISOString().slice(0, 7), text: note };
    const updatedNotes = [...plant.communityNotes, newNote];
    setSaving(true);
    try {
      await supabase.from("plants").update({ community_notes: updatedNotes }).eq("id", plantId);
      setPlants(prev => prev.map(p => p.id === plantId ? { ...p, communityNotes: updatedNotes } : p));
    } finally { setSaving(false); }
  };

  const addTask = async (task) => {
    const newTask = { id: "t" + Date.now(), plant_id: task.plantId, garden_id: task.gardenId, bed_id: task.bedId || "", type: task.type, date: task.date, note: task.note, learned_pattern: true };
    setSaving(true);
    try {
      await supabase.from("tasks").insert(newTask);
      setTasks(prev => [...prev, dbToTask(newTask)]);
      if (task.note) {
        const newRecord = { id: "r" + Date.now(), plant_id: task.plantId, garden_id: task.gardenId, date: task.date, text: "[" + task.type.toUpperCase() + "] " + task.note, evolution: "neutral" };
        await supabase.from("records").insert(newRecord);
        setRecords(prev => [...prev, dbToRecord(newRecord)]);
      }
    } finally { setSaving(false); }
  };

  const dbError = (res, what) => { if (res && res.error) throw new Error(what + ": " + res.error.message); };

  // Registro de bitácora tipo log. Guarda la entrada completa y además:
  // - crea las plantas nuevas (estado "en tierra") y las ubica en los canteros elegidos
  // - crea los canteros nuevos en el jardín elegido
  // - crea una tarea por cada combinación planta × tipo de tarea
  // Devuelve true si todo se guardó.
  // Suma fotos a la galería de cada planta. Recibe { plantId: [urls] } y parte de lo que hay en la base.
  const addPhotosToGalleries = async (byPlant) => {
    const ids = Object.keys(byPlant).filter(id => byPlant[id].length);
    if (!ids.length) return;
    try {
      const current = await supabase.from("plants").select("id,photos").in("id", ids);
      dbError(current, "No se pudieron leer las galerías");
      for (const row of current.data) {
        const photos = [...new Set([...(row.photos || []), ...byPlant[row.id]])];
        dbError(await supabase.from("plants").update({ photos }).eq("id", row.id), "No se pudo actualizar la galería");
        setPlants(prev => prev.map(pl => pl.id === row.id ? { ...pl, photos } : pl));
      }
    } catch (e) {
      window.alert("La anotación se guardó, pero las fotos no se sumaron a la galería de las plantas.\n\n" + e.message);
    }
  };

  const addBitacoraLogEntry = async ({ text: rawText, date, photoFiles = [], mentions = [], createTasks = true }) => {
    setSaving(true);
    try {
      const stamp = Date.now();
      const gardenId = activeGarden;
      const gardenObj = gardens.find(g => g.id === gardenId);
      const photoUrls = await uploadPhotos(photoFiles, "bitacora");

      // Menciones que siguen en el texto. Las "nuevas" (np / nb) se resuelven acá: si ya existe una
      // planta (p. ej. en la enciclopedia) o un cantero con ese nombre se reutiliza; si no, se crea.
      const present = mentions.filter(m => rawText.includes("@" + m.label));
      const plantsToCreate = [];
      const plantsToPromote = [];
      const createdBeds = [];
      const resolved = present.map((m, i) => {
        if (m.type === "np") {
          const match = plants.find(pl => normalizeText(pl.name) === normalizeText(m.label));
          if (match) {
            if (!match.inGarden) plantsToPromote.push(match.id);
            return { type: "p", id: match.id, label: m.label };
          }
          const id = "p" + stamp + "_" + i;
          plantsToCreate.push({
            id, name: m.label, emoji: "🌿", family: "", description: "", offseason: "", substrate: "",
            lifecycle: "perenne", sunlight: "pleno sol", water_days: 0,
            height_min: 0, height_max: 0, diameter_min: 0, diameter_max: 0,
            flower_color: "#ffffff", foliage_color: "", leaf_shape: "", habit: "",
            flowering_season: [], sowing_season: [], transplant_season: [],
            tags: [], role: [], plant_of_day: false, community_notes: [],
            in_garden: true, status: "en tierra", ai_suggested_fields: []
          });
          return { type: "p", id, label: m.label };
        }
        if (m.type === "nb") {
          const bed = (gardenObj?.beds || []).find(b => normalizeText(b.name) === normalizeText(m.label));
          if (bed) return { type: "b", id: bed.id, label: m.label };
          const id = "b" + stamp + "_" + i;
          createdBeds.push({ id, name: m.label, shape: "rect", w: 3, h: 2, plantIds: [] });
          return { type: "b", id, label: m.label };
        }
        return m;
      });
      const { stored: text, used } = encodeMentions(rawText, resolved);
      const plantIds = used.filter(m => m.type === "p").map(m => m.id);
      const bedIds = used.filter(m => m.type === "b").map(m => m.id);
      const inferred = createTasks ? inferTasks(text) : [];

      // 1) La entrada (primero: si falla, no se crea nada más).
      const entry = {
        id: "bt" + stamp, date, category: "observación general", text,
        garden_id: gardenId || null, plant_id: null,
        plant_ids: plantIds, bed_ids: bedIds, task_types: [...new Set(inferred.map(t => t.type))],
        ...(photoUrls.length ? { photo_urls: photoUrls } : {})
      };
      dbError(await supabase.from("bitacora").insert(entry), "No se pudo guardar la entrada");
      setBitacora(prev => [...prev, dbToBitacora(entry)]);

      // 2) Plantas nuevas / promovidas desde la enciclopedia.
      if (plantsToCreate.length) {
        dbError(await supabase.from("plants").insert(plantsToCreate), "No se pudieron crear las plantas nuevas");
        setPlants(prev => [...prev, ...plantsToCreate.map(dbToPlant)]);
      }
      for (const id of plantsToPromote) {
        dbError(await supabase.from("plants").update({ in_garden: true }).eq("id", id), "No se pudo sumar la planta al jardín");
        setPlants(prev => prev.map(pl => pl.id === id ? { ...pl, inGarden: true } : pl));
      }

      // 3) Canteros nuevos en el jardín activo.
      if (createdBeds.length && gardenObj) {
        const beds = [...(gardenObj.beds || []), ...createdBeds];
        dbError(await supabase.from("gardens").update({ beds }).eq("id", gardenId), "No se pudieron guardar los canteros");
        setGardens(prev => prev.map(g => g.id === gardenId ? { ...g, beds } : g));
      }

      // 4) Las fotos de la anotación pasan a la galería de cada planta mencionada.
      if (photoUrls.length) await addPhotosToGalleries(Object.fromEntries(plantIds.map(id => [id, photoUrls])));

      // 5) Tareas inferidas del texto: alimentan el calendario perpetuo.
      if (inferred.length) {
        const newTasks = inferred.map((t, i) => ({ id: "t" + stamp + "_" + (i + 1), plant_id: t.plantId, garden_id: gardenId || "", bed_id: t.bedId || "", type: t.type, date, note: t.note, learned_pattern: true }));
        dbError(await supabase.from("tasks").insert(newTasks), "No se pudieron crear las tareas");
        setTasks(prev => [...prev, ...newTasks.map(dbToTask)]);
      }
      return true;
    } catch (e) {
      window.alert("No se pudo guardar el registro completo.\n\n" + e.message + "\n\nSi dice que falta una columna o que el bucket no existe, hay que correr el SQL pendiente en Supabase.");
      return false;
    } finally { setSaving(false); }
  };

  // Editar una entrada existente: texto, fecha, categoría y plantas involucradas.
  const updateBitacoraEntry = async (id, { text, date, category, plantIds, bedIds = [], mentions = [], photoUrls = [], newPhotoFiles = [] }) => {
    setSaving(true);
    try {
      const previous = bitacora.find(b => b.id === id) || { plantIds: [], photoUrls: [] };
      const { stored, used } = encodeMentions(text, mentions);
      const allPlantIds = [...new Set([...plantIds, ...used.filter(m => m.type === "p").map(m => m.id)])];
      const allBedIds = [...new Set([...bedIds, ...used.filter(m => m.type === "b").map(m => m.id)])];
      const added = await uploadPhotos(newPhotoFiles, "bitacora");
      const nextPhotos = [...photoUrls, ...added];
      const removed = previous.photoUrls.filter(u => !nextPhotos.includes(u));
      const photosChanged = added.length > 0 || removed.length > 0;
      dbError(await supabase.from("bitacora").update({ text: stored, date, category, plant_ids: allPlantIds, bed_ids: allBedIds, plant_id: null, ...(photosChanged ? { photo_urls: nextPhotos, photo_url: null } : {}) }).eq("id", id), "No se pudo editar la entrada");
      setBitacora(prev => prev.map(b => b.id === id ? { ...b, text: stored, date, category, plantIds: allPlantIds, bedIds: allBedIds, photoUrls: nextPhotos } : b));

      // Solo lo nuevo: fotos nuevas a todas las plantas, y todas las fotos a las plantas recién vinculadas.
      // Así no vuelve a aparecer una foto que se haya quitado a mano de una galería.
      await addPhotosToGalleries(Object.fromEntries(allPlantIds.map(pid => [pid, previous.plantIds.includes(pid) ? added : nextPhotos])));
      for (const u of removed) await deletePhotoIfUnused(u);
      return true;
    } catch (e) {
      window.alert("No se pudo guardar la edición.\n\n" + e.message + "\n\nSi dice que falta una columna o que el bucket no existe, hay que correr el SQL pendiente en Supabase.");
      return false;
    } finally { setSaving(false); }
  };

  const promoteToGarden = async (plantId) => {
    setSaving(true);
    try {
      await supabase.from("plants").update({ in_garden: true }).eq("id", plantId);
      setPlants(prev => prev.map(p => p.id === plantId ? { ...p, inGarden: true } : p));
    } finally { setSaving(false); }
  };

  const deletePlant = async (plantId) => {
    setSaving(true);
    try {
      await supabase.from("plants").delete().eq("id", plantId);
      const affectedGardens = gardens.filter(g => (g.beds || []).some(b => b.plantIds && b.plantIds.includes(plantId)));
      for (const g of affectedGardens) {
        const beds = g.beds.map(b => b.plantIds && b.plantIds.includes(plantId) ? { ...b, plantIds: b.plantIds.filter(id => id !== plantId) } : b);
        await supabase.from("gardens").update({ beds }).eq("id", g.id);
      }
      setGardens(prev => prev.map(g => ({ ...g, beds: (g.beds || []).map(b => b.plantIds && b.plantIds.includes(plantId) ? { ...b, plantIds: b.plantIds.filter(id => id !== plantId) } : b) })));
      setPlants(prev => prev.filter(p => p.id !== plantId));
    } finally { setSaving(false); }
  };

  const addPest = async (pest) => {
    const newPest = { id: "pe" + Date.now(), plant_id: pest.plantId, name: pest.name, date: pest.date, treatment: pest.treatment, resolved: false };
    setSaving(true);
    try {
      await supabase.from("pests").insert(newPest);
      setPests(prev => [...prev, dbToPest(newPest)]);
    } finally { setSaving(false); }
  };

  // "Volver a hacer": registra de nuevo una tarea de años anteriores con fecha de hoy.
  const repeatTask = (t) => addTask({ plantId: t.plantId, gardenId: activeGarden, bedId: t.bedId || "", type: t.type, date: new Date().toISOString().slice(0, 10), note: "" });

  // "No aplica más": saca la tarea de las sugerencias del calendario (learned_pattern = false).
  // El registro histórico en tasks se conserva.
  const dismissCalendarPattern = async (taskIds) => {
    setSaving(true);
    try {
      dbError(await supabase.from("tasks").update({ learned_pattern: false }).in("id", taskIds), "No se pudo sacar la tarea del calendario");
      setTasks(prev => prev.map(t => taskIds.includes(t.id) ? { ...t, learnedPattern: false } : t));
    } catch (e) {
      window.alert(e.message);
    } finally { setSaving(false); }
  };

  const gardenPlants = plants.filter(p => p.inGarden);
  const encyclopediaPlants = plants.filter(p => !p.inGarden);

  // En el celular entran pocas secciones: estas van en la barra y el resto dentro de "Más".
  const MOBILE_NAV = ["inicio", "plantas", "bitacora", "calendario"];
  const goTo = (id) => { setActiveSection(id); setSelectedPlantId(null); setMoreOpen(false); };

  const navItems = [
    { id: "inicio", label: "Inicio", icon: "🏡" },
    { id: "plantas", label: "Plantas", icon: "🌿" },
    { id: "tareas", label: "Tareas", icon: "✅" },
    { id: "calendario", label: "Calendario", icon: "📅" },
    { id: "bitacora", label: "Bitácora", icon: "📓" },
    { id: "diseno", label: "Diseño", icon: "📐" },
    { id: "enciclopedia", label: "Enciclopedia", icon: "📚" },
    { id: "plagas", label: "Plagas", icon: "🐛" },
    { id: "comunidad", label: "Comunidad", icon: "🌍" },
  ];

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#f5f0e8", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', -apple-system, sans-serif" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🌱</div>
        <div style={{ fontSize: 18, color: "#4a7a2a" }}>Cargando Verdanis...</div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f5f0e8", fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", color: "#2c2416" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #b8a882; border-radius: 2px; }
        input, textarea, select { font-family: inherit; }
        h2 { font-family: 'Cormorant Garamond', serif; }
        .plant-name-font { font-family: 'Cormorant Garamond', serif; }
        .logo-font { font-family: 'Libre Baskerville', serif; }
        .plant-link { color: #5a8a3c; text-decoration: underline dotted; cursor: pointer; }
        .plant-link:hover { color: #3a6a20; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner { display: inline-block; width: 12px; height: 12px; border: 2px solid rgba(245,240,232,0.3); border-top-color: #f5f0e8; border-radius: 50%; animation: spin 0.7s linear infinite; }
        .fade-in { animation: fadeIn 0.35s ease; }
        .tag { display: inline-block; background: #e8f0d8; border: 1px solid #c8d8a8; border-radius: 20px; padding: 2px 10px; font-size: 12px; color: #4a6a2a; margin: 2px; }
        .card { background: #fff; border: 1px solid #e0d8c8; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
        .btn-primary { background: #4a7a2a; border: none; color: #fff; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-family: inherit; font-size: 14px; transition: background 0.2s; }
        .btn-primary:hover { background: #3a6a1a; }
        .btn-secondary { background: transparent; border: 1px solid #b8a882; color: #6a5a3a; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-family: inherit; font-size: 13px; transition: all 0.2s; }
        .btn-secondary:hover { background: #f0e8d8; }
        .section-title { font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #9a8a6a; margin-bottom: 12px; }
        .badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; }
        label { display: block; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #8a7a5a; margin-bottom: 5px; }
        input[type=text], input[type=date], select, textarea { width: 100%; background: #faf8f3; border: 1px solid #ddd4c0; border-radius: 8px; padding: 9px 12px; font-size: 14px; color: #2c2416; outline: none; }
        input[type=text]:focus, input[type=date]:focus, select:focus, textarea:focus { border-color: #8ab860; }
        .app-shell { display: flex; flex-direction: column; min-height: 100vh; }
        @media (min-width: 768px) {
          .app-body { display: flex; flex: 1; }
          .sidebar { display: flex; flex-direction: column; width: 200px; background: #2c2416; min-height: calc(100vh - 56px); position: sticky; top: 56px; align-self: flex-start; flex-shrink: 0; padding: 20px 0; }
          .bottom-nav, .more-layer { display: none; }
          .main-content { flex: 1; padding: 24px 28px; overflow-x: hidden; }
        }
        @media (max-width: 767px) {
          .app-body { display: flex; flex: 1; flex-direction: column; }
          .sidebar { display: none; }
          .bottom-nav { display: flex; position: fixed; bottom: 0; left: 0; right: 0; background: #2c2416; border-top: 2px solid #4a7a2a; z-index: 100; padding: 6px 0 10px; }
          .bottom-nav-item { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; background: none; border: none; cursor: pointer; padding: 4px 0; font-family: inherit; }
          .bottom-nav-item .nav-icon { font-size: 20px; line-height: 24px; }
          .bottom-nav-item .nav-label { font-size: 9.5px; letter-spacing: 0; text-transform: uppercase; }
          .main-content { flex: 1; padding: 16px 14px 90px; overflow-x: hidden; }
          .card { padding: 14px; }
          .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr !important; }
          .grid-auto { grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)) !important; }
          h2 { font-size: 20px !important; }
          .hide-mobile { display: none !important; }
        }
      `}</style>

      <header style={{ background: "#2c2416", color: "#f5f0e8", padding: "0 16px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 52, position: "sticky", top: 0, zIndex: 50, borderBottom: "3px solid #4a7a2a", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>🌱</span>
          <span className="logo-font" style={{ fontSize: 17, letterSpacing: 1 }}>Verdanis</span>
          <span style={{ fontSize: 10, opacity: 0.4, letterSpacing: 2 }}>STUDIO</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <select value={activeGarden} onChange={e => setActiveGarden(e.target.value)}
            style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "#f5f0e8", borderRadius: 6, padding: "4px 8px", fontSize: 12, maxWidth: 130 }}>
            {gardens.map(g => <option key={g.id} value={g.id} style={{ color: "#000" }}>{g.name}</option>)}
          </select>
          <button onClick={() => setIsPublicView(v => !v)}
            style={{ background: isPublicView ? "#4a7a2a" : "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "#f5f0e8", borderRadius: 6, padding: "4px 10px", fontSize: 11, cursor: "pointer" }}>
            {isPublicView ? "🌍" : "🔒"}
          </button>
        </div>
      </header>

      <div className="app-shell">
        <div className="app-body">
          <aside className="sidebar">
            {navItems.map(item => (
              <button key={item.id} onClick={() => { setActiveSection(item.id); setSelectedPlantId(null); }}
                style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "11px 22px", background: activeSection === item.id ? "rgba(74,122,42,0.4)" : "transparent", border: "none", borderLeft: activeSection === item.id ? "3px solid #8ab860" : "3px solid transparent", color: activeSection === item.id ? "#d4f0a8" : "#a08870", cursor: "pointer", fontSize: 14, textAlign: "left", transition: "all 0.15s", fontFamily: "inherit" }}>
                <span>{item.icon}</span><span>{item.label}</span>
              </button>
            ))}
            <div style={{ margin: "20px 20px 0", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 16 }}>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "#6a5a3a", marginBottom: 8 }}>MIS JARDINES</div>
              {gardens.map(g => (
                <button key={g.id} onClick={() => setActiveGarden(g.id)}
                  style={{ display: "block", width: "100%", textAlign: "left", padding: "6px 8px", background: activeGarden === g.id ? "rgba(74,122,42,0.2)" : "transparent", border: "none", borderRadius: 6, color: activeGarden === g.id ? "#8ab860" : "#706050", cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>
                  🌿 {g.name}
                </button>
              ))}
              <button onClick={() => setShowNewGarden(true)} style={{ display: "block", width: "100%", textAlign: "left", padding: "6px 8px", background: "transparent", border: "none", color: "#4a6a2a", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>
                ＋ Nuevo jardín
              </button>
            </div>
          </aside>

          <main className="main-content">
            {selectedPlantId
              ? <PlantSheet plantId={selectedPlantId} getPlantContext={getPlantContext} onBack={() => setSelectedPlantId(null)} updatePlantNote={updatePlantNote} addTask={addTask} gardenId={activeGarden} plants={plants} setPlants={setPlants} supabase={supabase} plantToDb={plantToDb} promoteToGarden={promoteToGarden} deletePlant={deletePlant} setSaving={setSaving} />
              : (
                <div className="fade-in">
                  {activeSection === "inicio" && <HomeSection garden={garden} gardens={gardens} plants={gardenPlants} encyclopediaPlants={encyclopediaPlants} tasks={tasks} activeGarden={activeGarden} guruRows={guruRows} repeatTask={repeatTask} dismissCalendarPattern={dismissCalendarPattern} setActiveSection={setActiveSection} setAutoOpenAdd={setAutoOpenAdd} setSelectedPlantId={setSelectedPlantId} />}
                  {activeSection === "plantas" && <PlantsSection plants={gardenPlants} setPlants={setPlants} setSelectedPlantId={setSelectedPlantId} garden={garden} searchQ={searchQ} setSearchQ={setSearchQ} getPlantContext={getPlantContext} supabase={supabase} plantToDb={plantToDb} setSaving={setSaving} autoOpenAdd={autoOpenAdd} setAutoOpenAdd={setAutoOpenAdd} />}
                  {activeSection === "tareas" && <TasksSection tasks={tasks} plants={gardenPlants} gardens={gardens} garden={garden} addTask={addTask} setSelectedPlantId={setSelectedPlantId} />}
                  {activeSection === "calendario" && <CalendarSection tasks={tasks} plants={plants} garden={garden} setSelectedPlantId={setSelectedPlantId} bitacora={bitacora} gardens={gardens} guruRows={guruRows} />}
                  {activeSection === "bitacora" && <BitacoraSection bitacora={bitacora} addBitacoraLogEntry={addBitacoraLogEntry} updateBitacoraEntry={updateBitacoraEntry} gardens={gardens} plants={gardenPlants} setSelectedPlantId={setSelectedPlantId} activeGarden={activeGarden} autoOpenAdd={autoOpenAdd} setAutoOpenAdd={setAutoOpenAdd} />}
                  {activeSection === "diseno" && <DesignSection garden={garden} gardens={gardens} setGardens={setGardens} plants={gardenPlants} encyclopediaPlants={encyclopediaPlants} promoteToGarden={promoteToGarden} setSelectedPlantId={setSelectedPlantId} activeGarden={activeGarden} supabase={supabase} setSaving={setSaving} />}
                  {activeSection === "enciclopedia" && <EncyclopediaSection plants={encyclopediaPlants} setPlants={setPlants} setSelectedPlantId={setSelectedPlantId} supabase={supabase} setSaving={setSaving} />}
                  {activeSection === "plagas" && <PestsSection pests={pests} setPests={setPests} plants={gardenPlants} garden={garden} setSelectedPlantId={setSelectedPlantId} supabase={supabase} addPest={addPest} setSaving={setSaving} autoOpenAdd={autoOpenAdd} setAutoOpenAdd={setAutoOpenAdd} />}
                  {activeSection === "comunidad" && <CommunitySection plants={gardenPlants} updatePlantNote={updatePlantNote} setSelectedPlantId={setSelectedPlantId} />}
                </div>
              )
            }
          </main>
        </div>

        {moreOpen && (
          <div className="more-layer">
            <div onClick={() => setMoreOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(44,36,22,0.35)", zIndex: 90 }} />
            <div className="more-sheet" style={{ position: "fixed", left: 8, right: 8, bottom: 70, zIndex: 101, background: "#2c2416", border: "1px solid #4a7a2a", borderRadius: 14, padding: 6, boxShadow: "0 8px 28px rgba(0,0,0,0.3)" }}>
              {navItems.filter(item => !MOBILE_NAV.includes(item.id)).map(item => (
                <button key={item.id} onClick={() => goTo(item.id)}
                  style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", padding: "13px 14px", background: activeSection === item.id ? "rgba(74,122,42,0.4)" : "transparent", border: "none", borderRadius: 10, color: activeSection === item.id ? "#d4f0a8" : "#e0d4bc", fontSize: 15, fontFamily: "inherit", textAlign: "left", cursor: "pointer" }}>
                  <span style={{ fontSize: 20 }}>{item.icon}</span>{item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <nav className="bottom-nav">
          {MOBILE_NAV.map(id => navItems.find(item => item.id === id)).map(item => (
            <button key={item.id} className="bottom-nav-item"
              onClick={() => goTo(item.id)}
              style={{ color: activeSection === item.id && !moreOpen ? "#8ab860" : "#a08870" }}>
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
          <button className="bottom-nav-item" aria-expanded={moreOpen}
            onClick={() => setMoreOpen(open => !open)}
            style={{ color: moreOpen || !MOBILE_NAV.includes(activeSection) ? "#8ab860" : "#a08870" }}>
            <span className="nav-icon">☰</span>
            <span className="nav-label">Más</span>
          </button>
        </nav>
      </div>

      {saving && (
        <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: 200, background: "#2c2416", color: "#f5f0e8", padding: "10px 18px", borderRadius: 20, fontSize: 13, boxShadow: "0 4px 16px rgba(0,0,0,0.25)", display: "flex", alignItems: "center", gap: 8 }}>
          <span className="spinner" />
          Guardando...
        </div>
      )}

      {showNewGarden && (
        <GardenFormModal
          onClose={() => setShowNewGarden(false)}
          onSave={async (data) => {
            const newG = { id: "g" + Date.now(), name: data.name, style: data.style, location: "", zone: "templada", beds: [] };
            setSaving(true);
            try {
              await supabase.from("gardens").insert(newG);
              setGardens(prev => [...prev, newG]);
              setShowNewGarden(false);
            } finally { setSaving(false); }
          }}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// HOME
// ─────────────────────────────────────────────────────────────
function HomeSection({ garden, gardens, plants, encyclopediaPlants, tasks, activeGarden, guruRows, repeatTask, dismissCalendarPattern, setActiveSection, setAutoOpenAdd, setSelectedPlantId }) {
  const now = new Date();
  const season = getCurrentSeason();
  const monthIdx = now.getMonth();
  const year = now.getFullYear();
  const monthName = MONTHS[monthIdx];
  const week = weekOfYear(now);
  const gardenName = garden?.name || "tu jardín";

  const openRegister = () => {
    setActiveSection("bitacora");
    setAutoOpenAdd(true);
  };

  // Plantas del jardín activo: las de sus canteros + las que no están en ningún cantero.
  const plantsHere = plantsOfGarden(plants, gardens, garden);

  // Bloque A — esta semana en tu jardín (rota por semana).
  const blooming = plantsHere.filter(p => plantFloweringMonths(p).has(monthIdx)).sort((a, b) => a.id.localeCompare(b.id));
  const withFoliage = plantsHere.filter(p => p.foliageColor).sort((a, b) => a.id.localeCompare(b.id));
  const encyclopedia = encyclopediaPlants.slice().sort((a, b) => a.id.localeCompare(b.id));
  let featured = null, featuredKind = "";
  if (blooming.length) { featured = blooming[week % blooming.length]; featuredKind = "bloom"; }
  else if (withFoliage.length) { featured = withFoliage[week % withFoliage.length]; featuredKind = "foliage"; }
  else if (encyclopedia.length) { featured = encyclopedia[week % encyclopedia.length]; featuredKind = "encyclopedia"; }
  const facts = featuredKind === "encyclopedia" ? plantFacts(featured) : [];
  const fact = facts.length ? facts[week % facts.length] : "";

  // Bloque B — este mes en años anteriores (agrupado por planta + tipo).
  const monthPrefix = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
  const groups = {};
  tasks.forEach(t => {
    if (t.gardenId !== activeGarden || t.learnedPattern === false || !t.date) return;
    if (Number(t.date.slice(5, 7)) - 1 !== monthIdx || Number(t.date.slice(0, 4)) >= year) return;
    if (!plants.some(p => p.id === t.plantId)) return;
    const key = t.plantId + "|" + t.type;
    if (!groups[key]) groups[key] = { plantId: t.plantId, type: t.type, years: new Set(), ids: [], note: "", lastDate: "", bedId: t.bedId };
    const g = groups[key];
    g.years.add(t.date.slice(0, 4)); g.ids.push(t.id);
    if (t.date > g.lastDate) { g.lastDate = t.date; g.note = t.note || ""; g.bedId = t.bedId; }
  });
  const pastTasks = Object.values(groups);
  const doneThisMonth = (g) => tasks.some(t => t.plantId === g.plantId && t.type === g.type && t.date?.startsWith(monthPrefix));

  // Bloque C — gurús.
  const gurus = guruRows.filter(row => Number(row.mes) === monthIdx + 1);

  // Bloque D — en flor ahora.
  const bloomingNow = blooming;

  const cardTitle = { fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#9a8a6a", marginBottom: 12 };
  const emptyMsg = { color: "#8a7a5a", fontSize: 14, margin: 0, lineHeight: 1.6 };

  return (
    <div>
      <div style={{ marginBottom: 8 }}>
        <div className="section-title">Panel principal</div>
        <h2 style={{ margin: 0, fontSize: 28, fontWeight: 400 }}>{garden?.name} <span style={{ fontSize: 16, color: "#8a7a5a" }}>— {season}</span></h2>
        <div style={{ color: "#8a7a5a", fontSize: 14, marginTop: 4, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span>{[garden?.location, garden?.zone && `Zona ${garden.zone}`].filter(Boolean).join(" · ")}</span>
          {garden?.style && <span className="badge" style={{ background: "#e8f0d8", color: "#4a7a2a" }}>{GARDEN_STYLE_ICON[garden.style]} {garden.style}</span>}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "center", padding: "22px 0 26px" }}>
        <button className="btn-primary" onClick={openRegister}
          style={{ fontSize: 17, padding: "14px 34px", borderRadius: 40, boxShadow: "0 4px 16px rgba(74,122,42,0.3)" }}>
          ＋ Registrar
        </button>
      </div>

      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
        {/* A */}
        <div className="card" style={{ borderLeft: "4px solid #4a7a2a" }}>
          <div style={cardTitle}>🌟 Esta semana en tu jardín</div>
          {!featured ? (
            <p style={emptyMsg}>Todavía no hay plantas para destacar esta semana. Sumá tu primera planta en "Plantas" y acá vas a ver cuál luce en {gardenName}.</p>
          ) : (
            <div style={{ display: "flex", gap: 14 }}>
              {featured.photos?.[0]
                ? <img src={featured.photos[0]} alt={featured.name} style={{ width: 64, height: 64, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
                : <div style={{ fontSize: 44, lineHeight: 1 }}>{featured.emoji}</div>}
              <div style={{ flex: 1 }}>
                <span className="plant-link plant-name-font" onClick={() => setSelectedPlantId(featured.id)} style={{ fontSize: 22, fontWeight: 600 }}>{featured.name}</span>
                {featuredKind === "bloom" && <div style={{ fontSize: 13, color: "#4a7a2a", marginTop: 4 }}>🌸 En flor en {monthName}{featured.flowerColor && featured.flowerColor !== "#ffffff" ? <span style={{ display: "inline-block", width: 12, height: 12, borderRadius: "50%", background: featured.flowerColor, border: "1px solid #ddd", marginLeft: 6, verticalAlign: "middle" }} /> : null}</div>}
                {featuredKind === "foliage" && <div style={{ fontSize: 13, color: "#4a7a2a", marginTop: 4 }}>🍃 Interés de follaje<span style={{ display: "inline-block", width: 12, height: 12, borderRadius: "50%", background: featured.foliageColor, border: "1px solid #ddd", marginLeft: 6, verticalAlign: "middle" }} /></div>}
                {featuredKind === "encyclopedia" && <div style={{ fontSize: 12, color: "#5a4a8a", marginTop: 4 }}>📚 De la enciclopedia — nada destacado en tu jardín por ahora</div>}
                <p style={{ fontSize: 13, color: "#6a5a3a", lineHeight: 1.6, margin: "8px 0 0" }}>
                  {featuredKind === "encyclopedia" ? (fact || "Ficha sin más datos todavía.") : (featured.description || "")}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* B */}
        <div className="card" style={{ borderLeft: "4px solid #e8a020" }}>
          <div style={cardTitle}>📅 Este mes en años anteriores</div>
          {pastTasks.length === 0 ? (
            <p style={emptyMsg}>Todavía no hay tareas de {monthName} en años anteriores. Todo lo que registres en la Bitácora hoy va a ser tu propia guía de qué hacer en {monthName} el año que viene.</p>
          ) : pastTasks.map(g => {
            const pl = plants.find(p => p.id === g.plantId);
            const done = doneThisMonth(g);
            return (
              <div key={g.plantId + g.type} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 12, paddingBottom: 12, borderBottom: "1px solid #f0e8d8" }}>
                <span style={{ fontSize: 22 }}>{BITACORA_TASK_TYPE_ICON[g.type] || "📝"}</span>
                <div style={{ flex: 1 }}>
                  <div><span className="plant-link" onClick={() => setSelectedPlantId(pl.id)} style={{ fontSize: 14, fontWeight: 600 }}>{pl.emoji} {pl.name}</span> <span style={{ fontSize: 13, color: "#8a7a5a" }}>— {g.type}</span></div>
                  <div style={{ fontSize: 11, color: "#aaa090" }}>{[...g.years].sort().join(", ")}</div>
                  {g.note && <div style={{ fontSize: 12, color: "#6a5a3a", fontStyle: "italic", marginTop: 2 }}>"{g.note}"</div>}
                  <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                    <button className="btn-secondary" disabled={done} onClick={() => repeatTask(g)} style={{ fontSize: 12, padding: "4px 10px" }}>{done ? "✓ Hecha este mes" : "✓ Volver a hacer"}</button>
                    <button className="btn-secondary" onClick={() => { if (window.confirm("¿Sacar esta tarea del calendario?\n\nSolo se elimina la sugerencia: el registro histórico se conserva.")) dismissCalendarPattern(g.ids); }} style={{ fontSize: 12, padding: "4px 10px", color: "#c04020", borderColor: "#e0c8b8" }}>× No aplica más</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* C */}
        <div className="card" style={{ borderLeft: "4px solid #5a8ab0" }}>
          <div style={cardTitle}>🌍 Gurús recomiendan este mes</div>
          {gurus.length === 0 ? (
            <p style={emptyMsg}>Los gurús todavía no cargaron recomendaciones para {monthName}. Mientras tanto, tu Bitácora es la mejor fuente: anotá lo que ves y hacés este mes.</p>
          ) : gurus.map((g, i) => (
            <div key={g.id ?? i} style={{ marginBottom: i < gurus.length - 1 ? 12 : 0 }}>
              {g.titulo && <div style={{ fontWeight: 600, fontSize: 14, color: "#3a5a80" }}>🌿 {g.titulo}{g.categoria && <span className="tag" style={{ marginLeft: 8 }}>{g.categoria}</span>}</div>}
              {g.descripcion && <div style={{ fontSize: 13, marginTop: 2, lineHeight: 1.5 }}>{g.descripcion}</div>}
              {g.fuente && <div style={{ fontSize: 11, color: "#aaa090" }}>Fuente: {g.fuente}</div>}
            </div>
          ))}
        </div>

        {/* D */}
        <div className="card" style={{ borderLeft: "4px solid #c060a0" }}>
          <div style={cardTitle}>🌸 En flor ahora</div>
          {bloomingNow.length === 0 ? (
            <p style={emptyMsg}>Nada en flor por ahora en {gardenName}. Mirá en la Enciclopedia qué plantas florecen en {monthName} y sumá color para la próxima temporada.</p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {bloomingNow.map(p => (
                <div key={p.id} onClick={() => setSelectedPlantId(p.id)} style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid #e8d8e0", borderRadius: 10, padding: "6px 10px", cursor: "pointer", background: "#fff" }}>
                  {p.photos?.[0] ? <img src={p.photos[0]} alt="" style={{ width: 28, height: 28, borderRadius: 6, objectFit: "cover" }} /> : <span style={{ fontSize: 20 }}>{p.emoji}</span>}
                  <span className="plant-name-font" style={{ fontSize: 16, fontWeight: 600 }}>{p.name}</span>
                  {p.flowerColor && p.flowerColor !== "#ffffff" && <span style={{ width: 12, height: 12, borderRadius: "50%", background: p.flowerColor, border: "1px solid #ddd" }} />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COMPAT FIELD — lista de nombres (texto libre o plantas existentes)
// ─────────────────────────────────────────────────────────────
function CompatField({ values, onChange, suggestions, tone, listId }) {
  const [draft, setDraft] = useState("");
  const colors = tone === "good" ? { bg: "#e8f0d8", fg: "#4a7a2a" } : { bg: "#fde4dc", fg: "#c04020" };

  const add = () => {
    const v = draft.trim();
    if (!v) return;
    if (!values.some(x => normalizeText(x) === normalizeText(v))) onChange([...values, v]);
    setDraft("");
  };

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: values.length ? 6 : 0 }}>
        {values.map(v => (
          <span key={v} className="badge" style={{ background: colors.bg, color: colors.fg, display: "inline-flex", alignItems: "center", gap: 4 }}>
            {v}
            <span onClick={() => onChange(values.filter(x => x !== v))} style={{ cursor: "pointer", fontWeight: 700 }}>×</span>
          </span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input list={listId} value={draft} onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder="Buscá una planta o escribí libremente…"
          style={{ width: "100%", background: "#faf8f3", border: "1px solid #ddd4c0", borderRadius: 8, padding: "9px 12px", fontSize: 14, color: "#2c2416", outline: "none", fontFamily: "inherit" }} />
        <button type="button" className="btn-secondary" onClick={add}>＋</button>
      </div>
      <datalist id={listId}>
        {suggestions.map(n => <option key={n} value={n} />)}
      </datalist>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// FOTOS — miniatura, visor y selector de una foto
// ─────────────────────────────────────────────────────────────
function PlantThumb({ plant, size = 56, emojiSize }) {
  const url = plant.photos?.[0];
  if (url) return <img src={url} alt={plant.name} loading="lazy" style={{ width: size, height: size, borderRadius: 12, objectFit: "cover", flexShrink: 0, border: "1px solid #e8e0cc" }} />;
  return <span style={{ fontSize: emojiSize || size * 0.65, lineHeight: 1 }}>{plant.emoji}</span>;
}

function Lightbox({ url, onClose, onDelete }) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(20,16,8,0.85)", zIndex: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <img src={url} alt="" onClick={e => e.stopPropagation()} style={{ maxWidth: "100%", maxHeight: "82vh", borderRadius: 10, objectFit: "contain" }} />
      <div style={{ display: "flex", gap: 10, marginTop: 14 }} onClick={e => e.stopPropagation()}>
        {onDelete && <button className="btn-secondary" style={{ background: "#fff", color: "#c04020" }} onClick={onDelete}>🗑 Borrar foto</button>}
        <button className="btn-secondary" style={{ background: "#fff" }} onClick={onClose}>Cerrar</button>
      </div>
    </div>
  );
}

// En el teléfono "Tomar foto" abre la cámara del equipo (input con capture).
// En la Mac no hay menú nativo para sacar una foto: se abre la cámara dentro de la app.
function CameraButton({ onCapture }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const videoRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    let stream = null;
    let closed = false;
    setReady(false);
    setError("");
    navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } } })
      .then(st => {
        // Si se cerró mientras se pedía permiso, hay que apagar la cámara igual.
        if (closed) { st.getTracks().forEach(t => t.stop()); return; }
        stream = st;
        videoRef.current.srcObject = st;
      })
      .catch(e => setError(e.name === "NotAllowedError" ? "No hay permiso para usar la cámara. Habilitalo en los ajustes del navegador para este sitio." : "No se pudo abrir la cámara."));
    return () => { closed = true; if (stream) stream.getTracks().forEach(t => t.stop()); };
  }, [open]);

  if (!HAS_POINTER) {
    return (
      <label className="btn-secondary" style={{ display: "inline-block", cursor: "pointer", fontSize: 13, textTransform: "none", letterSpacing: 0, margin: 0 }}>
        📸 Tomar foto
        <input type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) onCapture(f); e.target.value = ""; }} />
      </label>
    );
  }
  if (!navigator.mediaDevices?.getUserMedia) return null;

  const capture = () => {
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(blob => {
      if (blob) onCapture(new File([blob], "camara.jpg", { type: "image/jpeg" }));
      setOpen(false);
    }, "image/jpeg", 0.92);
  };

  return (
    <>
      <button type="button" className="btn-secondary" style={{ fontSize: 13 }} onClick={() => setOpen(true)}>📸 Tomar foto</button>
      {open && createPortal(
        <div style={{ position: "fixed", inset: 0, zIndex: 350, background: "rgba(20,16,8,0.88)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 16, gap: 14, fontFamily: "'Inter', -apple-system, sans-serif", color: "#fff" }}>
          {error
            ? <div style={{ maxWidth: 360, textAlign: "center" }}>{error}</div>
            : <video ref={videoRef} autoPlay playsInline muted onLoadedMetadata={() => setReady(true)} style={{ maxWidth: "100%", maxHeight: "75vh", borderRadius: 10 }} />}
          <div style={{ display: "flex", gap: 10 }}>
            {!error && <button type="button" className="btn-primary" disabled={!ready} onClick={capture}>{ready ? "📸 Capturar" : "Abriendo cámara…"}</button>}
            <button type="button" className="btn-secondary" style={{ background: "#fff" }} onClick={() => setOpen(false)}>Cancelar</button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

function FileThumb({ file }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setSrc(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return src ? <img src={src} alt="" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: "1px solid #e8e0cc", display: "block" }} /> : null;
}

// Varias fotos: las ya guardadas (urls) más las nuevas todavía sin subir (files).
function MultiPhotoPicker({ urls = [], files = [], onAdd, onRemoveUrl, onRemoveFile }) {
  const remove = (onClick) => (
    <button type="button" onClick={onClick} title="Quitar foto" style={{ position: "absolute", top: -6, right: -6, width: 22, height: 22, borderRadius: "50%", border: "1px solid #e0c8b8", background: "#fff", color: "#c04020", cursor: "pointer", fontSize: 13, lineHeight: 1, padding: 0 }}>×</button>
  );
  return (
    <div>
      {(urls.length > 0 || files.length > 0) && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
          {urls.map(u => (
            <div key={u} data-photo-saved style={{ position: "relative" }}>
              <img src={u} alt="" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 10, border: "1px solid #e8e0cc", display: "block" }} />
              {remove(() => onRemoveUrl(u))}
            </div>
          ))}
          {files.map((f, i) => (
            <div key={i + f.name + f.size} data-photo-new style={{ position: "relative" }}>
              <FileThumb file={f} />
              {remove(() => onRemoveFile(i))}
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <label className="btn-secondary" style={{ display: "inline-block", cursor: "pointer", fontSize: 13, textTransform: "none", letterSpacing: 0, margin: 0 }}>
          📷 {urls.length + files.length ? "Agregar más" : "Agregar fotos"}
          <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={e => { const picked = Array.from(e.target.files || []); if (picked.length) onAdd(picked); e.target.value = ""; }} />
        </label>
        <CameraButton onCapture={f => onAdd([f])} />
        {HAS_POINTER && <span style={{ fontSize: 12, color: "#9a8a6a" }}>o arrastralas / pegalas con {PASTE_KEY}</span>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MENTION TEXTAREA — texto libre con menú de @menciones
// ─────────────────────────────────────────────────────────────
function MentionTextarea({ value, onChange, mentions, onMentionsChange, candidates, placeholder, rows = 7, allowCreate = false }) {
  const ref = useRef(null);
  const [menu, setMenu] = useState(null); // { start, query }
  const [index, setIndex] = useState(null); // null = posición por defecto

  const detect = (text, caret) => {
    const m = /(^|\s)@([^@\n]{0,30})$/.exec(text.slice(0, caret));
    return m ? { start: caret - m[2].length - 1, query: m[2] } : null;
  };
  const words = menu ? normalizeText(menu.query).split(/\s+/).filter(Boolean) : [];

  // Primero lo que se llama como lo escrito, después lo que solo coincide por su ubicación.
  const rank = (c) => {
    const byName = normalizeText(c.name);
    if (words.length && byName.startsWith(words[0])) return 0;
    if (words.every(w => byName.includes(w))) return 1;
    return 2;
  };
  const real = menu ? candidates
    .filter(c => { const hay = normalizeText(`${c.name} ${c.label} ${c.hint}`); return words.every(w => hay.includes(w)); })
    .map((c, i) => ({ c, i, r: rank(c) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map(x => x.c)
    .slice(0, 8) : [];

  // Opciones para crear lo que no existe (solo con nombre de 2+ letras, sin coincidencia exacta).
  const typed = menu ? menu.query.replace(/[\]\n]/g, " ").trim() : "";
  const exact = typed && candidates.some(c => normalizeText(c.name) === normalizeText(typed));
  const creates = (allowCreate && menu && typed.length >= 2 && !/\s$/.test(menu.query) && !exact) ? [
    { create: "np", name: typed, label: typed, icon: "🌱", text: `Crear "${typed}" como planta nueva` },
    { create: "nb", name: typed, label: typed, icon: "📐", text: `Crear "${typed}" como cantero` },
  ] : [];
  const items = [...real, ...creates];
  const cur = index === null ? (real.length ? 0 : -1) : Math.min(index, items.length - 1);

  const refresh = (text, caret) => {
    const next = detect(text, caret);
    setMenu(prev => (prev && next && prev.start === next.start && prev.query === next.query) ? prev : next);
    if (!next || !menu || next.query !== menu.query) setIndex(null);
  };

  const choose = (item) => {
    const caret = ref.current.selectionStart;
    const before = value.slice(0, menu.start);
    const insert = "@" + item.label + " ";
    onChange(before + insert + value.slice(caret));
    const entry = item.create
      ? { type: item.create, id: "new-" + item.create + "-" + normalizeText(item.label), label: item.label }
      : { type: item.type, id: item.id, label: item.label };
    if (!mentions.some(m => m.id === entry.id && m.type === entry.type)) onMentionsChange([...mentions, entry]);
    setMenu(null);
    setIndex(null);
    setTimeout(() => { if (ref.current) { ref.current.focus(); const pos = (before + insert).length; ref.current.setSelectionRange(pos, pos); } }, 0);
  };

  const onKeyDown = (e) => {
    if (!menu) return;
    if (e.key === "Escape") { e.preventDefault(); setMenu(null); return; }
    if (items.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setIndex((cur + 1) % items.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIndex((cur - 1 + items.length) % items.length); }
    else if ((e.key === "Enter" || e.key === "Tab") && cur >= 0) { e.preventDefault(); choose(items[cur]); }
  };

  return (
    <div style={{ position: "relative" }}>
      <textarea ref={ref} rows={rows} value={value} placeholder={placeholder}
        onChange={e => { onChange(e.target.value); refresh(e.target.value, e.target.selectionStart); }}
        onSelect={e => refresh(e.target.value, e.target.selectionStart)}
        onKeyDown={onKeyDown}
        onBlur={() => setMenu(null)}
        style={{ fontSize: 15, lineHeight: 1.6, resize: "vertical" }} />
      {menu && (
        <div style={{ position: "absolute", left: 0, right: 0, top: "100%", marginTop: 4, zIndex: 80, background: "#fff", border: "1px solid #e0d8c8", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.14)", maxHeight: 300, overflowY: "auto" }}>
          {items.length === 0
            ? <div style={{ padding: "10px 14px", fontSize: 13, color: "#8a7a5a" }}>Sin coincidencias para "@{menu.query}"</div>
            : items.map((it, i) => (
              <div key={(it.create || it.type) + (it.id || it.label)} onMouseDown={e => { e.preventDefault(); choose(it); }} onMouseEnter={() => setIndex(i)}
                style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", cursor: "pointer", background: i === cur ? "#eef4e0" : "#fff", borderBottom: "1px solid #f5f0e8" }}>
                {it.create ? (
                  <>
                    <span style={{ fontSize: 16 }}>➕</span>
                    <span style={{ fontSize: 14, color: "#4a7a2a", fontWeight: 600 }}>{it.text}</span>
                    <span style={{ fontSize: 16, marginLeft: "auto" }}>{it.icon}</span>
                  </>
                ) : (
                  <>
                    <span style={{ fontSize: 18 }}>{it.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#2c2416" }}>{it.name}</span>
                    {it.hint && <span style={{ fontSize: 12, color: "#9a8a6a" }}>— {it.hint}</span>}
                  </>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MULTI PICK — selección múltiple con chips + nombres nuevos escritos a mano
// ─────────────────────────────────────────────────────────────
function MultiPick({ options, selected, onToggle, newNames, onNewNamesChange, placeholder, emptyText, disabledNew, disabledNewText, hideNew }) {
  const [draft, setDraft] = useState("");

  const addNew = () => {
    const v = draft.trim();
    if (!v) return;
    const existing = options.find(o => normalizeText(o.name ?? o.label) === normalizeText(v));
    if (existing) {
      if (!selected.includes(existing.id)) onToggle(existing.id);
    } else if (!newNames.some(n => normalizeText(n) === normalizeText(v))) {
      onNewNamesChange([...newNames, v]);
    }
    setDraft("");
  };

  const on = { background: "#4a7a2a", color: "#fff", borderColor: "#4a7a2a" };

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {options.map(o => (
          <button key={o.id} type="button" onClick={() => onToggle(o.id)} className="btn-secondary"
            style={{ fontSize: 12, padding: "5px 12px", ...(selected.includes(o.id) ? on : {}) }}>
            {o.label}
          </button>
        ))}
        {newNames.map(n => (
          <span key={n} className="btn-secondary" style={{ fontSize: 12, padding: "5px 12px", ...on, borderStyle: "dashed", display: "inline-flex", alignItems: "center", gap: 6, cursor: "default" }}>
            ✨ {n} <span style={{ opacity: 0.8, fontSize: 10 }}>nueva</span>
            <span onClick={() => onNewNamesChange(newNames.filter(x => x !== n))} style={{ cursor: "pointer", fontWeight: 700 }}>×</span>
          </span>
        ))}
        {options.length === 0 && newNames.length === 0 && emptyText && <span style={{ fontSize: 13, color: "#8a7a5a" }}>{emptyText}</span>}
      </div>
      {!hideNew && (
        <div style={{ display: "flex", gap: 8 }}>
          <input type="text" value={draft} disabled={disabledNew} onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addNew(); } }}
            placeholder={disabledNew ? disabledNewText : placeholder} style={{ flex: 1 }} />
          <button type="button" className="btn-secondary" disabled={disabledNew} onClick={addNew}>＋</button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// GARDEN FORM MODAL — crear / editar jardín
// ─────────────────────────────────────────────────────────────
function GardenFormModal({ initial, onSave, onClose }) {
  const [name, setName] = useState(initial?.name || "");
  const [style, setStyle] = useState(initial?.style || "");

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), style });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(44,36,22,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 16 }} onClick={onClose}>
      <div className="card" style={{ maxWidth: 400, width: "100%", borderLeft: "4px solid #4a7a2a" }} onClick={e => e.stopPropagation()}>
        <div className="section-title">{initial ? "Editar jardín" : "Nuevo jardín"}</div>
        <label>Nombre</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Mi jardín principal, Roca..." style={{ marginBottom: 10 }} />
        <label>🎨 Estilo de jardín</label>
        <select value={style} onChange={e => setStyle(e.target.value)} style={{ marginBottom: 10 }}>
          <option value="">— Elegir —</option>
          {GARDEN_STYLES.map(s => <option key={s} value={s}>{GARDEN_STYLE_ICON[s]} {s}</option>)}
        </select>
        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          <button className="btn-primary" onClick={handleSubmit}>Guardar</button>
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PLANT SHEET
// ─────────────────────────────────────────────────────────────
// PLANT SHEET — formulario de edicion completo
function PlantSheet({ plantId, getPlantContext, onBack, updatePlantNote, addTask, gardenId, plants, setPlants, supabase, promoteToGarden, deletePlant, setSaving }) {
  const [newNote, setNewNote] = useState("");
  const [newTaskType, setNewTaskType] = useState("observacion");
  const [newTaskDate, setNewTaskDate] = useState(new Date().toISOString().slice(0, 10));
  const [newTaskNote, setNewTaskNote] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [aiSoon, setAiSoon] = useState(false);
  const [viewPhoto, setViewPhoto] = useState(null);
  const addPhotosRef = useRef(null);
  const photosRef = useRef({ id: null, list: [] });
  const uploadQueue = useRef(Promise.resolve());
  const draggingPhoto = usePhotoIntake(files => addPhotosRef.current && addPhotosRef.current(files), true);
  const showAiSoon = () => { setAiSoon(true); setTimeout(() => setAiSoon(false), 5000); };

  const ctx = getPlantContext(plantId);
  const { plant, tasks: ptasks, records: precords, pests: ppests, inBeds, bitacora: pbitacora } = ctx;

  useEffect(() => {
    if (plant) setEditData({
      name: plant.name || "",
      emoji: plant.emoji || "🌿",
      family: plant.family || "",
      description: plant.description || "",
      offseason: plant.offseason || "",
      substrate: plant.substrate || "",
      compatibleWith: plant.compatibleWith || [],
      incompatibleWith: plant.incompatibleWith || [],
      scientificName: plant.scientificName || "",
      myObservations: plant.myObservations || "",
      bloomInGarden: plant.bloomInGarden || "",
      zone: (plant.zone || []).join(", "),
      lifecycle: plant.lifecycle || "perenne",
      status: plant.status || "en tierra",
      sunlight: plant.sunlight || "pleno sol",
      waterDays: plant.waterDays || 3,
      heightMin: plant.heightCm ? plant.heightCm[0] : 30,
      heightMax: plant.heightCm ? plant.heightCm[1] : 60,
      diameterMin: plant.diameterCm ? plant.diameterCm[0] : 20,
      diameterMax: plant.diameterCm ? plant.diameterCm[1] : 40,
      flowerColor: plant.flowerColor || "#ffffff",
      foliageColor: plant.foliageColor || "#4a7a2a",
      leafShape: plant.leafShape || "",
      habit: plant.habit || "",
      floweringSeason: (plant.floweringSeason || []).join(", "),
      sowingSeason: (plant.sowingSeason || []).join(", "),
      transplantSeason: (plant.transplantSeason || []).join(", "),
      tags: (plant.tags || []).join(", "),
      role: (plant.role || []).join(", "),
    });
  }, [plant]);

  if (!plant) return null;

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    updatePlantNote(plantId, newNote);
    setNewNote("");
  };

  const handleAddTask = () => {
    addTask({ plantId, gardenId, bedId: inBeds[0]?.id || "", type: newTaskType, date: newTaskDate, note: newTaskNote });
    setNewTaskNote("");
  };

  const handleSaveEdit = async () => {
    const updated = {
      ...plant,
      name: editData.name,
      emoji: editData.emoji,
      family: editData.family,
      description: editData.description,
      offseason: editData.offseason,
      substrate: editData.substrate,
      compatibleWith: editData.compatibleWith,
      incompatibleWith: editData.incompatibleWith,
      scientificName: editData.scientificName,
      myObservations: editData.myObservations,
      bloomInGarden: editData.bloomInGarden,
      zone: editData.zone.split(",").map(z => z.trim()).filter(Boolean),
      lifecycle: editData.lifecycle,
      status: editData.status,
      sunlight: editData.sunlight,
      waterDays: Number(editData.waterDays),
      heightCm: [Number(editData.heightMin), Number(editData.heightMax)],
      diameterCm: [Number(editData.diameterMin), Number(editData.diameterMax)],
      flowerColor: editData.flowerColor,
      foliageColor: editData.foliageColor,
      leafShape: editData.leafShape,
      habit: editData.habit,
      floweringSeason: editData.floweringSeason.split(",").map(s => s.trim()).filter(Boolean),
      sowingSeason: editData.sowingSeason.split(",").map(s => s.trim()).filter(Boolean),
      transplantSeason: editData.transplantSeason.split(",").map(s => s.trim()).filter(Boolean),
      tags: editData.tags.split(",").map(s => s.trim()).filter(Boolean),
      role: editData.role.split(",").map(s => s.trim()).filter(Boolean),
    };
    setSaving(true);
    try {
      const res = await supabase.from("plants").update({
        name: updated.name,
        emoji: updated.emoji,
        family: updated.family,
        description: updated.description,
        offseason: updated.offseason,
        substrate: updated.substrate,
        compatible_with: updated.compatibleWith,
        incompatible_with: updated.incompatibleWith,
        scientific_name: updated.scientificName,
        my_observations: updated.myObservations,
        bloom_in_garden: updated.bloomInGarden,
        zone: updated.zone,
        lifecycle: updated.lifecycle,
        status: updated.status,
        sunlight: updated.sunlight,
        water_days: updated.waterDays,
        height_min: updated.heightCm[0],
        height_max: updated.heightCm[1],
        diameter_min: updated.diameterCm[0],
        diameter_max: updated.diameterCm[1],
        flower_color: updated.flowerColor,
        foliage_color: updated.foliageColor,
        leaf_shape: updated.leafShape,
        habit: updated.habit,
        flowering_season: updated.floweringSeason,
        sowing_season: updated.sowingSeason,
        transplant_season: updated.transplantSeason,
        tags: updated.tags,
        role: updated.role,
      }).eq("id", plantId);
      if (res.error) {
        window.alert("No se pudo guardar la planta.\n\n" + res.error.message + "\n\nSi dice que falta una columna, hay que correr el SQL pendiente en Supabase.");
        return;
      }
      setPlants(prev => prev.map(p => p.id === plantId ? updated : p));
      setEditMode(false);
    } finally { setSaving(false); }
  };

  // Lista más reciente de fotos de esta planta, para que dos subidas seguidas no se pisen.
  photosRef.current = { id: plantId, list: plant.photos || [] };

  const savePhotos = async (photos) => {
    const res = await supabase.from("plants").update({ photos }).eq("id", plantId);
    if (res.error) throw new Error("No se pudieron guardar las fotos: " + res.error.message);
    if (photosRef.current.id === plantId) photosRef.current = { id: plantId, list: photos };
    setPlants(prev => prev.map(p => p.id === plantId ? { ...p, photos } : p));
  };

  const handleAddPhotos = (fileList) => {
    const files = Array.from(fileList);
    if (!files.length) return;
    const current = () => (photosRef.current.id === plantId ? photosRef.current.list : plant.photos || []);
    uploadQueue.current = uploadQueue.current.then(async () => {
      setSaving(true);
      try {
        const urls = [];
        for (const f of files) urls.push(await uploadPhoto(f, "plants/" + plantId));
        await savePhotos([...current(), ...urls]);
      } catch (e) {
        window.alert(e.message);
      } finally { setSaving(false); }
    });
  };

  addPhotosRef.current = handleAddPhotos;

  const handleDeletePhoto = async (url) => {
    if (!window.confirm("¿Quitar esta foto de la galería?\n\nSi está en una anotación de Bitácora o en otra planta, ahí se mantiene.")) return;
    setSaving(true);
    try {
      await savePhotos((plant.photos || []).filter(u => u !== url));
      await deletePhotoIfUnused(url);
      setViewPhoto(null);
    } catch (e) {
      window.alert(e.message);
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!window.confirm(`¿Borrar "${plant.name}" definitivamente? Esta acción no se puede deshacer.`)) return;
    await deletePlant(plantId);
    onBack();
  };

  const TASK_TYPES = ["riego", "poda", "fertilizacion", "siembra", "trasplante", "cosecha", "tratamiento", "observacion", "otro"];
  const taskTypes_es = { poda: "✂️", riego: "💧", fertilizacion: "🌾", siembra: "🌱", trasplante: "🪴", cosecha: "🧺", tratamiento: "💊", observacion: "🔍", otro: "📝" };
  const LIFECYCLE_LABEL = { anual: "🌱 Anual", bianual: "🌿 Bianual", perenne: "🌳 Perenne" };
  const inp = { width: "100%", background: "#faf8f3", border: "1px solid #ddd4c0", borderRadius: 8, padding: "9px 12px", fontSize: 14, color: "#2c2416", outline: "none", fontFamily: "inherit" };
  const Lbl = ({ children }) => <div style={{ fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8a7a5a", marginBottom: 5 }}>{children}</div>;
  const Field = ({ label, children }) => <div style={{ marginBottom: 12 }}><Lbl>{label}</Lbl>{children}</div>;
  const SectionHead = ({ title, subtitle, action }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid #eee6d4" }}>
      <div>
        <h3 className="plant-name-font" style={{ margin: 0, fontSize: 24, fontWeight: 600, color: "#2c2416" }}>{title}</h3>
        <div style={{ fontSize: 12, color: "#9a8a6a", marginTop: 2 }}>{subtitle}</div>
      </div>
      {action}
    </div>
  );
  const aiButton = (
    <div style={{ textAlign: "right" }}>
      <button type="button" className="btn-secondary" onClick={showAiSoon} style={{ fontSize: 12, padding: "5px 12px", whiteSpace: "nowrap" }}>🤖 Sugerir con IA</button>
      {aiSoon && <div style={{ fontSize: 11, color: "#8a5a2a", marginTop: 4 }}>Próximamente — requiere activar API</div>}
    </div>
  );
  const sectionBotanica = { title: "Datos botánicos", subtitle: "Información objetiva de la especie" };
  const sectionMiJardin = { title: "En mi jardín", subtitle: "Tu experiencia personal con esta planta" };
  const muted = <span style={{ color: "#b8aa88" }}>—</span>;

  return (
    <div className="fade-in">
      <button onClick={onBack} className="btn-secondary" style={{ marginBottom: 20 }}>← Volver</button>

      <div style={{ display: "flex", alignItems: "flex-start", gap: 20, marginBottom: 28 }}>
        <PlantThumb plant={plant} size={96} emojiSize={64} />
        <div style={{ flex: 1 }}>
          <div className="section-title">{plant.inGarden ? "Ficha de planta" : "Ficha de enciclopedia"}</div>
          <h2 style={{ margin: 0, fontSize: 32, fontWeight: 400 }}>{plant.name}</h2>
          <div style={{ fontSize: 14, color: "#8a7a5a", fontStyle: "italic", marginTop: 2 }}>{plant.family}</div>
          <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 4 }}>
            {!plant.inGarden && <span className="badge" style={{ background: "#e8e0f5", color: "#5a4a8a" }}>📚 Enciclopedia</span>}
            <span className="badge" style={{ background: "#e8f0d8", color: "#4a7a2a" }}>{LIFECYCLE_LABEL[plant.lifecycle]}</span>
            <span className="badge" style={{ background: "#f0e8d8", color: "#7a5a2a" }}>{PLANT_STATUS_ICON[plant.status] || "🌱"} {plant.status || "en tierra"}</span>
            {(plant.role || []).map(r => <span key={r} className="badge" style={{ background: "#f0e8d8", color: "#7a5a2a" }}>{r}</span>)}
            {(plant.tags || []).map(t => <span key={t} className="tag">{t}</span>)}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {!plant.inGarden && <button className="btn-primary" onClick={() => promoteToGarden(plantId)}>🌱 Sumar a mi jardín</button>}
          <button className="btn-secondary" onClick={() => setEditMode(v => !v)}>{editMode ? "Cancelar" : "✏️ Editar"}</button>
          {editMode && <button className="btn-primary" onClick={handleSaveEdit}>💾 Guardar</button>}
          <button className="btn-secondary" onClick={handleDelete} style={{ color: "#c04020", borderColor: "#e0c8b8" }}>🗑 Borrar</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: (plant.photos || []).length ? 12 : 0 }}>
          <div className="section-title" style={{ margin: 0 }}>📷 Fotos ({(plant.photos || []).length})</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
          <CameraButton onCapture={f => handleAddPhotos([f])} />
          <label className="btn-secondary" style={{ display: "inline-block", cursor: "pointer", fontSize: 13, textTransform: "none", letterSpacing: 0, margin: 0 }}>
            ＋ Agregar fotos{HAS_POINTER && <span style={{ fontWeight: 400, color: "#9a8a6a", marginLeft: 4 }}>(o arrastralas / pegalas con {PASTE_KEY})</span>}
            <input type="file" accept="image/*" multiple style={{ display: "none" }} onChange={e => { handleAddPhotos(e.target.files); e.target.value = ""; }} />
          </label>
          </div>
        </div>
        {(plant.photos || []).length === 0
          ? <div style={{ fontSize: 13, color: "#8a7a5a", marginTop: 8 }}>Todavía no hay fotos de esta planta. Sumá la primera: va a ser su miniatura en la lista.</div>
          : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {plant.photos.map(u => (
                <img key={u} src={u} alt="" loading="lazy" onClick={() => setViewPhoto(u)} style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 10, cursor: "pointer", border: "1px solid #e8e0cc" }} />
              ))}
            </div>
          )}
      </div>
      {viewPhoto && <Lightbox url={viewPhoto} onClose={() => setViewPhoto(null)} onDelete={() => handleDeletePhoto(viewPhoto)} />}
      <DropOverlay visible={draggingPhoto} label={`Se agrega a las fotos de ${plant.name}`} />

      {editMode && (
        <div style={{ marginBottom: 24, display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card" style={{ borderLeft: "4px solid #8ab860" }}>
            <SectionHead {...sectionBotanica} action={aiButton} />

            <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr", gap: 12 }}>
              <Field label="Nombre"><input style={inp} value={editData.name} onChange={e => setEditData(d => ({ ...d, name: e.target.value }))} /></Field>
              <Field label="Emoji"><input style={inp} value={editData.emoji} onChange={e => setEditData(d => ({ ...d, emoji: e.target.value }))} /></Field>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="🔬 Nombre científico"><input style={{ ...inp, fontStyle: "italic" }} value={editData.scientificName} onChange={e => setEditData(d => ({ ...d, scientificName: e.target.value }))} placeholder="Lavandula angustifolia" /></Field>
              <Field label="Familia botánica"><input style={inp} value={editData.family} onChange={e => setEditData(d => ({ ...d, family: e.target.value }))} /></Field>
            </div>

            <Field label="Descripción general">
              <textarea style={{ ...inp, resize: "vertical" }} rows={3} value={editData.description} onChange={e => setEditData(d => ({ ...d, description: e.target.value }))} placeholder="Descripción de la planta, usos, características principales..." />
            </Field>

            <Field label="🍂 Contraestación — comportamiento fuera de temporada">
              <textarea style={{ ...inp, resize: "vertical" }} rows={2} value={editData.offseason} onChange={e => setEditData(d => ({ ...d, offseason: e.target.value }))} placeholder="¿Pierde hojas? ¿Descansa? ¿Qué cuidados necesita?" />
            </Field>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
              <Field label="Ciclo de vida">
                <select style={inp} value={editData.lifecycle} onChange={e => setEditData(d => ({ ...d, lifecycle: e.target.value }))}>
                  <option value="anual">🌱 Anual</option>
                  <option value="bianual">🌿 Bianual</option>
                  <option value="perenne">🌳 Perenne</option>
                </select>
              </Field>
              <Field label="☀️ Luz solar">
                <select style={inp} value={editData.sunlight} onChange={e => setEditData(d => ({ ...d, sunlight: e.target.value }))}>
                  {["pleno sol", "semisombra", "sombra", "luz indirecta"].map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="💧 Días entre riego">
                <input style={inp} type="number" min="1" value={editData.waterDays} onChange={e => setEditData(d => ({ ...d, waterDays: e.target.value }))} />
              </Field>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div>
                <Lbl>📏 Altura final (cm) — mínima / máxima</Lbl>
                <div style={{ display: "flex", gap: 8 }}>
                  <input style={inp} type="number" placeholder="Mín" value={editData.heightMin} onChange={e => setEditData(d => ({ ...d, heightMin: e.target.value }))} />
                  <input style={inp} type="number" placeholder="Máx" value={editData.heightMax} onChange={e => setEditData(d => ({ ...d, heightMax: e.target.value }))} />
                </div>
              </div>
              <div>
                <Lbl>⭕ Diámetro final (cm) — mínimo / máximo</Lbl>
                <div style={{ display: "flex", gap: 8 }}>
                  <input style={inp} type="number" placeholder="Mín" value={editData.diameterMin} onChange={e => setEditData(d => ({ ...d, diameterMin: e.target.value }))} />
                  <input style={inp} type="number" placeholder="Máx" value={editData.diameterMax} onChange={e => setEditData(d => ({ ...d, diameterMax: e.target.value }))} />
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <Field label="🌸 Época de floración (meses, separados por coma)">
                <input style={inp} value={editData.floweringSeason} onChange={e => setEditData(d => ({ ...d, floweringSeason: e.target.value }))} placeholder="Agosto, Septiembre, Primavera..." />
              </Field>
              <Field label="🎨 Color de flor">
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input type="color" value={editData.flowerColor} onChange={e => setEditData(d => ({ ...d, flowerColor: e.target.value }))} style={{ width: 46, height: 40, border: "1px solid #ddd4c0", borderRadius: 8, cursor: "pointer", padding: 2 }} />
                  <input style={{ ...inp, flex: 1 }} value={editData.flowerColor} onChange={e => setEditData(d => ({ ...d, flowerColor: e.target.value }))} placeholder="#ffffff" />
                </div>
              </Field>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
              <Field label="🍃 Color de follaje">
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input type="color" value={editData.foliageColor} onChange={e => setEditData(d => ({ ...d, foliageColor: e.target.value }))} style={{ width: 46, height: 40, border: "1px solid #ddd4c0", borderRadius: 8, cursor: "pointer", padding: 2 }} />
                  <input style={{ ...inp, flex: 1 }} value={editData.foliageColor} onChange={e => setEditData(d => ({ ...d, foliageColor: e.target.value }))} placeholder="#4a7a2a" />
                </div>
              </Field>
              <Field label="🍁 Forma de hoja">
                <select style={inp} value={editData.leafShape} onChange={e => setEditData(d => ({ ...d, leafShape: e.target.value }))}>
                  <option value="">— Sin especificar —</option>
                  {LEAF_SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="🌳 Porte">
                <select style={inp} value={editData.habit} onChange={e => setEditData(d => ({ ...d, habit: e.target.value }))}>
                  <option value="">— Sin especificar —</option>
                  {PLANT_HABITS.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </Field>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
              <Field label="🌱 Época de siembra (meses, separados por coma)">
                <input style={inp} value={editData.sowingSeason} onChange={e => setEditData(d => ({ ...d, sowingSeason: e.target.value }))} placeholder="Marzo, Abril, Otoño..." />
              </Field>
              <Field label="🪴 Época de trasplante (meses, separados por coma)">
                <input style={inp} value={editData.transplantSeason} onChange={e => setEditData(d => ({ ...d, transplantSeason: e.target.value }))} placeholder="Septiembre, Octubre..." />
              </Field>
              <Field label="🗺️ Zona (separadas por coma)">
                <input style={inp} value={editData.zone} onChange={e => setEditData(d => ({ ...d, zone: e.target.value }))} placeholder="templada, subtropical..." />
              </Field>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="💚 Va bien con">
                <CompatField tone="good" listId="compat-good-list" values={editData.compatibleWith || []} suggestions={plants.filter(p => p.id !== plantId).map(p => p.name)} onChange={v => setEditData(d => ({ ...d, compatibleWith: v }))} />
              </Field>
              <Field label="⚠️ No combina con">
                <CompatField tone="bad" listId="compat-bad-list" values={editData.incompatibleWith || []} suggestions={plants.filter(p => p.id !== plantId).map(p => p.name)} onChange={v => setEditData(d => ({ ...d, incompatibleWith: v }))} />
              </Field>
            </div>

            <Field label="🏷️ Etiquetas (separadas por coma — para búsqueda y filtros)">
              <input style={inp} value={editData.tags} onChange={e => setEditData(d => ({ ...d, tags: e.target.value }))} placeholder="aromática, comestible, polinizadores, sombra, sequía..." />
            </Field>
            <Field label="🌿 Roles en el jardín (separados por coma)">
              <input style={inp} value={editData.role} onChange={e => setEditData(d => ({ ...d, role: e.target.value }))} placeholder="estructura, floración, producción, aromática, sombra..." />
            </Field>
          </div>

          <div className="card" style={{ borderLeft: "4px solid #c8a060" }}>
            <SectionHead {...sectionMiJardin} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <Field label="🪴 Estado actual">
                <select style={inp} value={editData.status} onChange={e => setEditData(d => ({ ...d, status: e.target.value }))}>
                  {PLANT_STATUSES.map(s => <option key={s} value={s}>{PLANT_STATUS_ICON[s]} {s}</option>)}
                </select>
              </Field>
              <Field label="🪨 Sustrato que uso">
                <input style={inp} value={editData.substrate} onChange={e => setEditData(d => ({ ...d, substrate: e.target.value }))} placeholder="Tierra negra + perlita, compost..." />
              </Field>
            </div>
            <Field label="📝 Observaciones">
              <textarea style={{ ...inp, resize: "vertical" }} rows={3} value={editData.myObservations} onChange={e => setEditData(d => ({ ...d, myObservations: e.target.value }))} placeholder="Cómo se porta en tu jardín, qué le gusta, qué probaste..." />
            </Field>
            <Field label="🌸 Cuándo floreció en mi jardín (real)">
              <input style={inp} value={editData.bloomInGarden} onChange={e => setEditData(d => ({ ...d, bloomInGarden: e.target.value }))} placeholder="Ej: desde principios de agosto 2026, hasta fines de septiembre" />
            </Field>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={handleSaveEdit}>💾 Guardar cambios</button>
            <button className="btn-secondary" onClick={() => setEditMode(false)}>Cancelar</button>
          </div>
        </div>
      )}

      {!editMode && (
        <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card">
              <SectionHead {...sectionBotanica} action={aiButton} />
              {plant.description && <p style={{ margin: "0 0 12px", lineHeight: 1.7, color: "#4a3a2a" }}>{plant.description}</p>}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 13 }}>
                <InfoRow icon="🔬" label="Nombre científico" value={plant.scientificName ? <em>{plant.scientificName}</em> : muted} />
                <InfoRow icon="🧬" label="Familia" value={plant.family || muted} />
                <InfoRow icon="📏" label="Alto final" value={Number(plant.heightCm?.[1]) > 0 ? `${plant.heightCm[0]}–${plant.heightCm[1]} cm` : muted} />
                <InfoRow icon="⭕" label="Diámetro final" value={Number(plant.diameterCm?.[1]) > 0 ? `${plant.diameterCm[0]}–${plant.diameterCm[1]} cm` : muted} />
                <InfoRow icon="🌸" label="Floración" value={(plant.floweringSeason || []).join(", ") || muted} />
                <InfoRow icon="🎨" label="Color flor" value={
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: "50%", background: plant.flowerColor, border: "1px solid #ddd" }} />
                    {plant.flowerColor}
                  </span>
                } />
                <InfoRow icon="🌱" label="Siembra" value={(plant.sowingSeason || []).join(", ") || muted} />
                <InfoRow icon="🪴" label="Trasplante" value={(plant.transplantSeason || []).join(", ") || muted} />
                <InfoRow icon="☀️" label="Luz" value={plant.sunlight || muted} />
                <InfoRow icon="💧" label="Agua" value={plant.waterDays ? `cada ${plant.waterDays} días` : muted} />
                <InfoRow icon="🗺️" label="Zona" value={(plant.zone || []).join(", ") || muted} />
                <InfoRow icon="🌳" label="Porte" value={plant.habit || muted} />
                <InfoRow icon="🍁" label="Forma de hoja" value={plant.leafShape || muted} />
                <InfoRow icon="🍃" label="Color follaje" value={plant.foliageColor ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: "50%", background: plant.foliageColor, border: "1px solid #ddd" }} />
                    {plant.foliageColor}
                  </span>
                ) : muted} />
              </div>
              {((plant.compatibleWith || []).length > 0 || (plant.incompatibleWith || []).length > 0) && (
                <div style={{ marginTop: 12, fontSize: 13 }}>
                  {(plant.compatibleWith || []).length > 0 && (
                    <div style={{ marginBottom: 6 }}>
                      <strong style={{ color: "#4a7a2a" }}>💚 Va bien con:</strong>{" "}
                      {plant.compatibleWith.map(n => <span key={n} className="badge" style={{ background: "#e8f0d8", color: "#4a7a2a", marginRight: 4 }}>{n}</span>)}
                    </div>
                  )}
                  {(plant.incompatibleWith || []).length > 0 && (
                    <div>
                      <strong style={{ color: "#c04020" }}>⚠️ No combina con:</strong>{" "}
                      {plant.incompatibleWith.map(n => <span key={n} className="badge" style={{ background: "#fde4dc", color: "#c04020", marginRight: 4 }}>{n}</span>)}
                    </div>
                  )}
                </div>
              )}
              {plant.offseason && (
                <div style={{ marginTop: 12, padding: "10px 12px", background: "#f8f4ec", borderRadius: 8, fontSize: 13 }}>
                  <strong style={{ color: "#8a5a2a" }}>🍂 Contraestación:</strong>
                  <p style={{ margin: "4px 0 0", color: "#6a5a3a" }}>{plant.offseason}</p>
                </div>
              )}
            </div>

            <div className="card" style={{ borderLeft: "4px solid #c8a060" }}>
              <SectionHead {...sectionMiJardin} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 13 }}>
                <InfoRow icon="🪴" label="Estado actual" value={`${PLANT_STATUS_ICON[plant.status] || "🌱"} ${plant.status || "en tierra"}`} />
                <InfoRow icon="🪨" label="Sustrato que uso" value={plant.substrate || muted} />
              </div>
              <div style={{ marginTop: 10, fontSize: 13 }}>
                <div style={{ fontSize: 11, color: "#8a7a5a", marginBottom: 4 }}>📐 Ubicación en jardines</div>
                {inBeds.length === 0
                  ? <div style={{ color: "#8a7a5a" }}>No está ubicada en ningún cantero todavía.</div>
                  : inBeds.map(b => (
                    <div key={b.id} style={{ marginBottom: 2 }}><strong>{b.name}</strong> <span style={{ fontSize: 12, color: "#8a7a5a" }}>en {b.gardenName}</span></div>
                  ))
                }
              </div>
              <div style={{ marginTop: 12, fontSize: 13 }}>
                <div style={{ fontSize: 11, color: "#8a7a5a", marginBottom: 4 }}>🌸 Cuándo floreció en mi jardín</div>
                <div style={{ color: "#4a3a2a" }}>{plant.bloomInGarden || muted}</div>
              </div>
              <div style={{ marginTop: 12, fontSize: 13 }}>
                <div style={{ fontSize: 11, color: "#8a7a5a", marginBottom: 4 }}>📝 Observaciones</div>
                <div style={{ color: "#4a3a2a", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{plant.myObservations || muted}</div>
              </div>
            </div>

            {pbitacora.length > 0 && (
              <div className="card">
                <div className="section-title">📓 Bitácora relacionada ({pbitacora.length})</div>
                {pbitacora.slice().sort((a, b) => b.date.localeCompare(a.date)).map(b => (
                  <div key={b.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 10, paddingBottom: 10, borderBottom: "1px solid #f0e8d8" }}>
                    <span style={{ fontSize: 18 }}>{BITACORA_CATEGORY_ICON[b.category] || "📝"}</span>
                    <div>
                      <div style={{ fontSize: 13, color: "#4a3a2a", whiteSpace: "pre-wrap" }}>{renderRichText(b.text, { plants })}</div>
                      <div style={{ fontSize: 11, color: "#aaa090", marginTop: 2 }}>{b.date} · {b.category}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {plant.inGarden && (
              <div className="card">
                <div className="section-title">Registrar tarea</div>
                <label>Tipo</label>
                <select value={newTaskType} onChange={e => setNewTaskType(e.target.value)} style={{ width: "100%", background: "#faf8f3", border: "1px solid #ddd4c0", borderRadius: 8, padding: "9px 12px", fontSize: 14, marginBottom: 10, fontFamily: "inherit" }}>
                  {TASK_TYPES.map(t => <option key={t} value={t}>{taskTypes_es[t] || "📝"} {t}</option>)}
                </select>
                <label>Fecha</label>
                <input type="date" value={newTaskDate} onChange={e => setNewTaskDate(e.target.value)} style={{ width: "100%", background: "#faf8f3", border: "1px solid #ddd4c0", borderRadius: 8, padding: "9px 12px", fontSize: 14, marginBottom: 10, fontFamily: "inherit" }} />
                <label>Nota / observación</label>
                <textarea value={newTaskNote} rows={2} onChange={e => setNewTaskNote(e.target.value)} placeholder="¿Qué observaste? ¿Cómo quedó?" style={{ width: "100%", background: "#faf8f3", border: "1px solid #ddd4c0", borderRadius: 8, padding: "9px 12px", fontSize: 14, marginBottom: 10, fontFamily: "inherit", resize: "vertical" }} />
                <button className="btn-primary" onClick={handleAddTask}>Guardar tarea</button>
              </div>
            )}

            {plant.inGarden && (
              <div className="card">
                <div className="section-title">Historial de tareas ({ptasks.length})</div>
                {ptasks.length === 0
                  ? <p style={{ color: "#8a7a5a", fontSize: 14 }}>Sin tareas registradas aún.</p>
                  : ptasks.slice().sort((a, b) => b.date.localeCompare(a.date)).map(t => (
                    <div key={t.id} style={{ display: "flex", gap: 10, marginBottom: 10, paddingBottom: 10, borderBottom: "1px solid #f0e8d8" }}>
                      <span style={{ fontSize: 20 }}>{taskTypes_es[t.type] || "📝"}</span>
                      <div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#4a3a2a" }}>{t.type}</span>
                        <div style={{ fontSize: 11, color: "#aaa090" }}>{t.date}</div>
                        {t.note && <div style={{ fontSize: 13, color: "#6a5a3a", fontStyle: "italic" }}>"{t.note}"</div>}
                      </div>
                    </div>
                  ))
                }
              </div>
            )}

            <div className="card">
              <div className="section-title">📝 Notas ({(plant.communityNotes || []).length})</div>
              {(plant.communityNotes || []).map((n, i) => (
                <div key={i} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: "1px solid #f0e8d8" }}>
                  <strong style={{ fontSize: 13 }}>{n.user}</strong>
                  <span style={{ fontSize: 11, color: "#aaa090", marginLeft: 8 }}>{n.date}</span>
                  <p style={{ margin: "4px 0 0", fontSize: 13, color: "#4a3a2a" }}>{n.text}</p>
                </div>
              ))}
              <label>Agregar nota</label>
              <textarea value={newNote} rows={2} onChange={e => setNewNote(e.target.value)} placeholder="Tu observación sobre esta planta..." style={{ width: "100%", background: "#faf8f3", border: "1px solid #ddd4c0", borderRadius: 8, padding: "9px 12px", fontSize: 14, marginBottom: 8, fontFamily: "inherit", resize: "vertical" }} />
              <button className="btn-primary" onClick={handleAddNote}>Publicar nota</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function InfoRow({ icon, label, value }) {
  return (
    <div style={{ padding: "6px 0", borderBottom: "1px solid #f5f0e8" }}>
      <span style={{ fontSize: 14 }}>{icon}</span>
      <span style={{ fontSize: 11, color: "#8a7a5a", marginLeft: 4 }}>{label}: </span>
      <span style={{ fontSize: 13, color: "#4a3a2a" }}>{value}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PLANTS SECTION
// ─────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
// Sugerencias de IA para el formulario de nueva planta
// ─────────────────────────────────────────────────────────────
function useAiPlantSuggestions(newPlant, setNewPlant, newFloweringSeason, setNewFloweringSeason) {
  const [fieldSource, setFieldSource] = useState({}); // { fieldKey: "ai" | "user" }
  const [aiLoading, setAiLoading] = useState(false);
  const lastFetchedName = useRef("");

  const markUserEdited = (key) => {
    setFieldSource(prev => (prev[key] ? { ...prev, [key]: "user" } : prev));
  };

  const resetAiState = () => {
    setFieldSource({});
    lastFetchedName.current = "";
  };

  const fetchSuggestions = async () => {
    const name = newPlant.name.trim();
    if (!name || aiLoading || name === lastFetchedName.current) return;
    lastFetchedName.current = name;
    setAiLoading(true);
    try {
      const res = await fetch("/api/suggest-plant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) return;
      const s = await res.json();
      const next = { ...newPlant };
      const applied = [];
      const maybeSet = (key, value) => {
        if (value !== undefined && value !== null && value !== "" && !next[key]) {
          next[key] = value;
          applied.push(key);
        }
      };
      maybeSet("description", s.description);
      maybeSet("sunlight", s.sunlight);
      if (!newPlant.waterDays && s.waterDays) { next.waterDays = s.waterDays; applied.push("waterDays"); }
      if (!newPlant.heightCm[0] && !newPlant.heightCm[1] && s.heightMin && s.heightMax) { next.heightCm = [s.heightMin, s.heightMax]; applied.push("heightCm"); }
      if (!newPlant.diameterCm[0] && !newPlant.diameterCm[1] && s.diameterMin && s.diameterMax) { next.diameterCm = [s.diameterMin, s.diameterMax]; applied.push("diameterCm"); }
      maybeSet("leafShape", s.leafShape);
      maybeSet("habit", s.habit);
      maybeSet("flowerColor", s.flowerColor);
      maybeSet("foliageColor", s.foliageColor);
      setNewPlant(next);
      if (s.floweringSeason && s.floweringSeason.length && !newFloweringSeason.trim()) {
        setNewFloweringSeason(s.floweringSeason.join(", "));
        applied.push("floweringSeason");
      }
      if (applied.length) {
        setFieldSource(prev => {
          const merged = { ...prev };
          applied.forEach(k => { merged[k] = "ai"; });
          return merged;
        });
      }
    } catch (e) {
      console.error("Error obteniendo sugerencias de IA", e);
    } finally {
      setAiLoading(false);
    }
  };

  return { fieldSource, aiLoading, markUserEdited, fetchSuggestions, resetAiState };
}

function PlantsSection({ plants, setPlants, setSelectedPlantId, garden, searchQ, setSearchQ, getPlantContext, supabase, plantToDb, setSaving, autoOpenAdd, setAutoOpenAdd }) {
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    if (autoOpenAdd) {
      setShowAdd(true);
      setAutoOpenAdd(false);
    }
  }, [autoOpenAdd, setAutoOpenAdd]);
  const emptyPlant = { name: "", emoji: "", family: "", description: "", heightCm: ["", ""], diameterCm: ["", ""], floweringSeason: [], sowingSeason: [], transplantSeason: [], flowerColor: "", foliageColor: "", leafShape: "", habit: "", lifecycle: "", role: [], offseason: "", substrate: "", waterDays: "", sunlight: "", zone: ["templada"], tags: [], communityNotes: [], plantOfDay: false, images: [], inGarden: true, status: "" };
  const [newPlant, setNewPlant] = useState(emptyPlant);
  const [newFloweringSeason, setNewFloweringSeason] = useState("");
  const [newSowingSeason, setNewSowingSeason] = useState("");
  const [newTransplantSeason, setNewTransplantSeason] = useState("");
  const [newTags, setNewTags] = useState("");
  const [newRole, setNewRole] = useState("");
  const [filterLC, setFilterLC] = useState("todos");
  const [filterSun, setFilterSun] = useState("todos");
  const [filterStatus, setFilterStatus] = useState("todos");
  const { fieldSource: aiFieldSource, aiLoading, markUserEdited, fetchSuggestions: fetchAiSuggestions, resetAiState } = useAiPlantSuggestions(newPlant, setNewPlant, newFloweringSeason, setNewFloweringSeason);

  const filtered = plants.filter(p => {
    const q = searchQ.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || (p.tags || []).join(" ").toLowerCase().includes(q) || (p.role || []).join(" ").toLowerCase().includes(q) || (p.floweringSeason || []).join(" ").toLowerCase().includes(q);
    const matchLC = filterLC === "todos" || p.lifecycle === filterLC;
    const matchSun = filterSun === "todos" || p.sunlight === filterSun;
    const matchStatus = filterStatus === "todos" || p.status === filterStatus;
    return matchQ && matchLC && matchSun && matchStatus;
  });

  const addPlant = async () => {
    if (!newPlant.name.trim()) return;
    const plant = {
      ...newPlant,
      id: "p" + Date.now(),
      emoji: newPlant.emoji || "🌿",
      lifecycle: newPlant.lifecycle || "perenne",
      sunlight: newPlant.sunlight || "pleno sol",
      status: newPlant.status || "en tierra",
      flowerColor: newPlant.flowerColor || "#ffffff",
      foliageColor: newPlant.foliageColor || "",
      leafShape: newPlant.leafShape || "",
      habit: newPlant.habit || "",
      waterDays: Number(newPlant.waterDays) || 3,
      heightCm: [Number(newPlant.heightCm[0]) || 30, Number(newPlant.heightCm[1]) || 60],
      diameterCm: [Number(newPlant.diameterCm[0]) || 20, Number(newPlant.diameterCm[1]) || 40],
      floweringSeason: newFloweringSeason.split(",").map(s => s.trim()).filter(Boolean),
      sowingSeason: newSowingSeason.split(",").map(s => s.trim()).filter(Boolean),
      transplantSeason: newTransplantSeason.split(",").map(s => s.trim()).filter(Boolean),
      tags: newTags.split(",").map(s => s.trim()).filter(Boolean),
      role: newRole.split(",").map(s => s.trim()).filter(Boolean),
    };
    const dbPlant = {
      id: plant.id, name: plant.name, emoji: plant.emoji, family: plant.family,
      description: plant.description, offseason: plant.offseason, substrate: plant.substrate,
      lifecycle: plant.lifecycle, sunlight: plant.sunlight,
      water_days: plant.waterDays,
      height_min: plant.heightCm[0], height_max: plant.heightCm[1],
      diameter_min: plant.diameterCm[0], diameter_max: plant.diameterCm[1],
      flower_color: plant.flowerColor,
      foliage_color: plant.foliageColor,
      leaf_shape: plant.leafShape,
      habit: plant.habit,
      flowering_season: plant.floweringSeason,
      sowing_season: plant.sowingSeason,
      transplant_season: plant.transplantSeason,
      tags: plant.tags, role: plant.role,
      plant_of_day: false, community_notes: [], in_garden: true, status: plant.status,
      ai_suggested_fields: Object.keys(aiFieldSource).filter(k => aiFieldSource[k] === "ai")
    };
    setSaving(true);
    try {
      await supabase.from("plants").insert(dbPlant);
      setPlants(prev => [...prev, { ...plant, aiSuggestedFields: dbPlant.ai_suggested_fields }]);
      setShowAdd(false);
      setNewPlant(emptyPlant);
      setNewFloweringSeason(""); setNewSowingSeason(""); setNewTransplantSeason("");
      setNewTags(""); setNewRole("");
      resetAiState();
    } finally { setSaving(false); }
  };

  const inp = { width: "100%", background: "#faf8f3", border: "1px solid #ddd4c0", borderRadius: 8, padding: "9px 12px", fontSize: 14, color: "#2c2416", outline: "none", fontFamily: "inherit" };
  const AiIcon = ({ field }) => aiFieldSource[field] ? <span title={aiFieldSource[field] === "ai" ? "Sugerido por IA" : "Editado por vos"} style={{ marginLeft: 4 }}>{aiFieldSource[field] === "ai" ? "🤖" : "👤"}</span> : null;
  const Lbl = ({ children, field }) => <div style={{ fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8a7a5a", marginBottom: 5, display: "flex", alignItems: "center" }}>{children}{field && <AiIcon field={field} />}</div>;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <div className="section-title">Base de plantas</div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 400 }}>Mis plantas ({plants.length})</h2>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(v => !v)}>＋ Agregar planta</button>
      </div>

      {/* Búsqueda y filtros */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input type="text" value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Buscar por nombre, etiqueta, rol, floración…" style={{ ...inp, flex: 1, minWidth: 200 }} />
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, color: "#8a7a5a", alignSelf: "center" }}>Ciclo:</span>
        {["todos", "anual", "bianual", "perenne"].map(lc => (
          <button key={lc} onClick={() => setFilterLC(lc)} className="btn-secondary"
            style={{ background: filterLC === lc ? "#4a7a2a" : undefined, color: filterLC === lc ? "#fff" : undefined, borderColor: filterLC === lc ? "#4a7a2a" : undefined, fontSize: 12, padding: "5px 12px" }}>
            {lc}
          </button>
        ))}
        <span style={{ fontSize: 12, color: "#8a7a5a", alignSelf: "center", marginLeft: 8 }}>Luz:</span>
        {["todos", "pleno sol", "semisombra", "sombra"].map(s => (
          <button key={s} onClick={() => setFilterSun(s)} className="btn-secondary"
            style={{ background: filterSun === s ? "#4a7a2a" : undefined, color: filterSun === s ? "#fff" : undefined, borderColor: filterSun === s ? "#4a7a2a" : undefined, fontSize: 12, padding: "5px 12px" }}>
            {s === "todos" ? "todos" : s === "pleno sol" ? "☀️ sol" : s === "semisombra" ? "🌤 semisombra" : "🌑 sombra"}
          </button>
        ))}
        <span style={{ fontSize: 12, color: "#8a7a5a", alignSelf: "center", marginLeft: 8 }}>Estado:</span>
        {["todos", ...PLANT_STATUSES].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className="btn-secondary"
            style={{ background: filterStatus === s ? "#4a7a2a" : undefined, color: filterStatus === s ? "#fff" : undefined, borderColor: filterStatus === s ? "#4a7a2a" : undefined, fontSize: 12, padding: "5px 12px" }}>
            {s === "todos" ? "todos" : `${PLANT_STATUS_ICON[s]} ${s}`}
          </button>
        ))}
      </div>

      {/* Formulario nueva planta */}
      {showAdd && (
        <div className="card" style={{ marginBottom: 20, borderLeft: "4px solid #8ab860" }}>
          <div className="section-title">Nueva planta</div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <Lbl>Nombre</Lbl>
              <input style={inp} value={newPlant.name} onChange={e => setNewPlant(p => ({ ...p, name: e.target.value }))} onBlur={fetchAiSuggestions} placeholder="Magnolia Soulangeana, Lavanda..." />
              {aiLoading && <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 12, color: "#8a7a5a" }}><span className="spinner" style={{ borderColor: "rgba(74,122,42,0.25)", borderTopColor: "#4a7a2a" }} />🤖 Buscando sugerencias...</div>}
            </div>
            <div><Lbl>Emoji</Lbl><input style={inp} value={newPlant.emoji} onChange={e => setNewPlant(p => ({ ...p, emoji: e.target.value }))} /></div>
            <div><Lbl>Familia botánica</Lbl><input style={inp} value={newPlant.family} onChange={e => setNewPlant(p => ({ ...p, family: e.target.value }))} placeholder="Magnoliaceae..." /></div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl>🪴 Estado</Lbl>
            <select style={inp} value={newPlant.status} onChange={e => setNewPlant(p => ({ ...p, status: e.target.value }))}>
              <option value="">— Elegir —</option>
              {PLANT_STATUSES.map(s => <option key={s} value={s}>{PLANT_STATUS_ICON[s]} {s}</option>)}
            </select>
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl field="description">Descripción general</Lbl>
            <textarea style={{ ...inp, resize: "vertical" }} rows={2} value={newPlant.description} onChange={e => { setNewPlant(p => ({ ...p, description: e.target.value })); markUserEdited("description"); }} placeholder="Características principales, origen, usos..." />
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl>🍂 Contraestación</Lbl>
            <textarea style={{ ...inp, resize: "vertical" }} rows={2} value={newPlant.offseason} onChange={e => setNewPlant(p => ({ ...p, offseason: e.target.value }))} placeholder="¿Pierde hojas? ¿Descansa? ¿Qué cuidados necesita fuera de temporada?" />
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl>🪨 Sustrato ideal</Lbl>
            <input style={inp} value={newPlant.substrate} onChange={e => setNewPlant(p => ({ ...p, substrate: e.target.value }))} placeholder="Bien drenado, arenoso, rico en materia orgánica..." />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div><Lbl>Ciclo de vida</Lbl>
              <select style={inp} value={newPlant.lifecycle} onChange={e => setNewPlant(p => ({ ...p, lifecycle: e.target.value }))}>
                <option value="">— Elegir —</option>
                <option value="anual">🌱 Anual</option>
                <option value="bianual">🌿 Bianual</option>
                <option value="perenne">🌳 Perenne</option>
              </select>
            </div>
            <div><Lbl field="sunlight">☀️ Luz solar</Lbl>
              <select style={inp} value={newPlant.sunlight} onChange={e => { setNewPlant(p => ({ ...p, sunlight: e.target.value })); markUserEdited("sunlight"); }}>
                <option value="">— Elegir —</option>
                {["pleno sol", "semisombra", "sombra", "luz indirecta"].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div><Lbl field="waterDays">💧 Días entre riego</Lbl>
              <input style={inp} type="number" min="1" value={newPlant.waterDays} onChange={e => { setNewPlant(p => ({ ...p, waterDays: e.target.value === "" ? "" : Number(e.target.value) })); markUserEdited("waterDays"); }} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div><Lbl field="leafShape">🍁 Forma de hoja</Lbl>
              <select style={inp} value={newPlant.leafShape} onChange={e => { setNewPlant(p => ({ ...p, leafShape: e.target.value })); markUserEdited("leafShape"); }}>
                <option value="">— Sin especificar —</option>
                {LEAF_SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div><Lbl field="habit">🌳 Porte</Lbl>
              <select style={inp} value={newPlant.habit} onChange={e => { setNewPlant(p => ({ ...p, habit: e.target.value })); markUserEdited("habit"); }}>
                <option value="">— Sin especificar —</option>
                {PLANT_HABITS.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div><Lbl field="foliageColor">🍃 Color de follaje</Lbl>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="color" value={newPlant.foliageColor || "#4a7a2a"} onChange={e => { setNewPlant(p => ({ ...p, foliageColor: e.target.value })); markUserEdited("foliageColor"); }} style={{ width: 46, height: 40, border: "1px solid #ddd4c0", borderRadius: 8, cursor: "pointer", padding: 2 }} />
                <input style={{ ...inp, flex: 1 }} value={newPlant.foliageColor} onChange={e => { setNewPlant(p => ({ ...p, foliageColor: e.target.value })); markUserEdited("foliageColor"); }} placeholder="#4a7a2a" />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <Lbl field="heightCm">📏 Altura final (cm) — mínima / máxima</Lbl>
              <div style={{ display: "flex", gap: 8 }}>
                <input style={inp} type="number" placeholder="Mín" value={newPlant.heightCm[0]} onChange={e => { setNewPlant(p => ({ ...p, heightCm: [e.target.value === "" ? "" : Number(e.target.value), p.heightCm[1]] })); markUserEdited("heightCm"); }} />
                <input style={inp} type="number" placeholder="Máx" value={newPlant.heightCm[1]} onChange={e => { setNewPlant(p => ({ ...p, heightCm: [p.heightCm[0], e.target.value === "" ? "" : Number(e.target.value)] })); markUserEdited("heightCm"); }} />
              </div>
            </div>
            <div>
              <Lbl field="diameterCm">⭕ Diámetro final (cm) — mínimo / máximo</Lbl>
              <div style={{ display: "flex", gap: 8 }}>
                <input style={inp} type="number" placeholder="Mín" value={newPlant.diameterCm[0]} onChange={e => { setNewPlant(p => ({ ...p, diameterCm: [e.target.value === "" ? "" : Number(e.target.value), p.diameterCm[1]] })); markUserEdited("diameterCm"); }} />
                <input style={inp} type="number" placeholder="Máx" value={newPlant.diameterCm[1]} onChange={e => { setNewPlant(p => ({ ...p, diameterCm: [p.diameterCm[0], e.target.value === "" ? "" : Number(e.target.value)] })); markUserEdited("diameterCm"); }} />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <Lbl field="floweringSeason">🌸 Época de floración (separadas por coma)</Lbl>
              <input style={inp} value={newFloweringSeason} onChange={e => { setNewFloweringSeason(e.target.value); markUserEdited("floweringSeason"); }} placeholder="Agosto, Septiembre, Primavera..." />
            </div>
            <div>
              <Lbl field="flowerColor">🎨 Color de flor</Lbl>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="color" value={newPlant.flowerColor} onChange={e => { setNewPlant(p => ({ ...p, flowerColor: e.target.value })); markUserEdited("flowerColor"); }} style={{ width: 46, height: 40, border: "1px solid #ddd4c0", borderRadius: 8, cursor: "pointer", padding: 2 }} />
                <input style={{ ...inp, flex: 1 }} value={newPlant.flowerColor} onChange={e => { setNewPlant(p => ({ ...p, flowerColor: e.target.value })); markUserEdited("flowerColor"); }} />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <Lbl>🌱 Época de siembra (separadas por coma)</Lbl>
              <input style={inp} value={newSowingSeason} onChange={e => setNewSowingSeason(e.target.value)} placeholder="Marzo, Abril, Otoño..." />
            </div>
            <div>
              <Lbl>🪴 Época de trasplante (separadas por coma)</Lbl>
              <input style={inp} value={newTransplantSeason} onChange={e => setNewTransplantSeason(e.target.value)} placeholder="Septiembre, Octubre..." />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl>🏷️ Etiquetas (separadas por coma)</Lbl>
            <input style={inp} value={newTags} onChange={e => setNewTags(e.target.value)} placeholder="aromática, comestible, polinizadores, sequía, sombra..." />
          </div>

          <div style={{ marginBottom: 16 }}>
            <Lbl>🌿 Roles en el jardín (separados por coma)</Lbl>
            <input style={inp} value={newRole} onChange={e => setNewRole(e.target.value)} placeholder="estructura, floración, producción, aromática, cobertura..." />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={addPlant}>＋ Agregar planta</button>
            <button className="btn-secondary" onClick={() => { setShowAdd(false); resetAiState(); }}>Cancelar</button>
          </div>
        </div>
      )}

      {/* Grid de plantas */}
      <div className="grid-auto" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
        {filtered.map(plant => {
          const ctx = getPlantContext(plant.id);
          return (
            <div key={plant.id} className="card" style={{ cursor: "pointer", transition: "box-shadow 0.2s" }}
              onClick={() => setSelectedPlantId(plant.id)}
              onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 20px rgba(74,122,42,0.2)"}
              onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <PlantThumb plant={plant} size={56} emojiSize={36} />
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <span className="badge" style={{ background: "#f0e8d8", color: "#7a5a2a", fontSize: 11 }}>{plant.lifecycle}</span>
                  {plant.flowerColor && plant.flowerColor !== "#ffffff" && (
                    <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: "50%", background: plant.flowerColor, border: "1px solid #ddd" }} title="Color de flor" />
                  )}
                </div>
              </div>
              <div className="plant-name-font" style={{ fontSize: 19, fontWeight: 600, marginTop: 8 }}>{plant.name}</div>
              <div style={{ fontSize: 12, color: "#8a7a5a", fontStyle: "italic" }}>{plant.family}</div>
              <div style={{ marginTop: 6 }}>
                <span className="badge" style={{ background: "#e8f0d8", color: "#4a7a2a" }}>{PLANT_STATUS_ICON[plant.status] || "🌱"} {plant.status || "en tierra"}</span>
              </div>
              {(plant.floweringSeason || []).length > 0 && (
                <div style={{ fontSize: 12, color: "#6a8a4a", marginTop: 4 }}>🌸 {plant.floweringSeason.join(", ")}</div>
              )}
              <div style={{ fontSize: 13, color: "#6a5a3a", marginTop: 4, lineHeight: 1.5 }}>{(plant.description || "").slice(0, 70)}{plant.description?.length > 70 ? "…" : ""}</div>
              <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 3 }}>
                {(plant.role || []).slice(0, 2).map(r => <span key={r} className="tag">{r}</span>)}
              </div>
              <div style={{ marginTop: 8, display: "flex", gap: 8, fontSize: 12, color: "#aaa090" }}>
                <span>☀️ {plant.sunlight || "—"}</span>
                {plant.heightCm && <span>📏 {plant.heightCm[1]}cm</span>}
              </div>
              <div style={{ marginTop: 6, fontSize: 12, color: "#aaa090", display: "flex", gap: 12 }}>
                <span>✅ {ctx.tasks.length} tareas</span>
                <span>💬 {(plant.communityNotes || []).length} notas</span>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "#8a7a5a", padding: 40 }}>
            🌿 No hay plantas que coincidan con tu búsqueda.
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ENCYCLOPEDIA SECTION — fichas de plantas que no están en el jardín
// ─────────────────────────────────────────────────────────────
function EncyclopediaSection({ plants, setPlants, setSelectedPlantId, supabase, setSaving }) {
  const [showAdd, setShowAdd] = useState(false);
  const emptyPlant = { name: "", emoji: "", family: "", description: "", heightCm: ["", ""], diameterCm: ["", ""], floweringSeason: [], sowingSeason: [], transplantSeason: [], flowerColor: "", foliageColor: "", leafShape: "", habit: "", lifecycle: "", role: [], offseason: "", substrate: "", waterDays: "", sunlight: "", zone: ["templada"], tags: [], communityNotes: [], plantOfDay: false, images: [], inGarden: false, status: "" };
  const [newPlant, setNewPlant] = useState(emptyPlant);
  const [newFloweringSeason, setNewFloweringSeason] = useState("");
  const [newSowingSeason, setNewSowingSeason] = useState("");
  const [newTransplantSeason, setNewTransplantSeason] = useState("");
  const [newTags, setNewTags] = useState("");
  const [newRole, setNewRole] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [filterLC, setFilterLC] = useState("todos");
  const [filterSun, setFilterSun] = useState("todos");
  const [filterStatus, setFilterStatus] = useState("todos");
  const { fieldSource: aiFieldSource, aiLoading, markUserEdited, fetchSuggestions: fetchAiSuggestions, resetAiState } = useAiPlantSuggestions(newPlant, setNewPlant, newFloweringSeason, setNewFloweringSeason);

  const filtered = plants.filter(p => {
    const q = searchQ.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || (p.tags || []).join(" ").toLowerCase().includes(q) || (p.role || []).join(" ").toLowerCase().includes(q) || (p.floweringSeason || []).join(" ").toLowerCase().includes(q);
    const matchLC = filterLC === "todos" || p.lifecycle === filterLC;
    const matchSun = filterSun === "todos" || p.sunlight === filterSun;
    const matchStatus = filterStatus === "todos" || p.status === filterStatus;
    return matchQ && matchLC && matchSun && matchStatus;
  });

  const addPlant = async () => {
    if (!newPlant.name.trim()) return;
    const plant = {
      ...newPlant,
      id: "p" + Date.now(),
      emoji: newPlant.emoji || "🌿",
      lifecycle: newPlant.lifecycle || "perenne",
      sunlight: newPlant.sunlight || "pleno sol",
      status: newPlant.status || "deseada",
      flowerColor: newPlant.flowerColor || "#ffffff",
      foliageColor: newPlant.foliageColor || "",
      leafShape: newPlant.leafShape || "",
      habit: newPlant.habit || "",
      waterDays: Number(newPlant.waterDays) || 3,
      heightCm: [Number(newPlant.heightCm[0]) || 30, Number(newPlant.heightCm[1]) || 60],
      diameterCm: [Number(newPlant.diameterCm[0]) || 20, Number(newPlant.diameterCm[1]) || 40],
      floweringSeason: newFloweringSeason.split(",").map(s => s.trim()).filter(Boolean),
      sowingSeason: newSowingSeason.split(",").map(s => s.trim()).filter(Boolean),
      transplantSeason: newTransplantSeason.split(",").map(s => s.trim()).filter(Boolean),
      tags: newTags.split(",").map(s => s.trim()).filter(Boolean),
      role: newRole.split(",").map(s => s.trim()).filter(Boolean),
    };
    const dbPlant = {
      id: plant.id, name: plant.name, emoji: plant.emoji, family: plant.family,
      description: plant.description, offseason: plant.offseason, substrate: plant.substrate,
      lifecycle: plant.lifecycle, sunlight: plant.sunlight,
      water_days: plant.waterDays,
      height_min: plant.heightCm[0], height_max: plant.heightCm[1],
      diameter_min: plant.diameterCm[0], diameter_max: plant.diameterCm[1],
      flower_color: plant.flowerColor,
      foliage_color: plant.foliageColor,
      leaf_shape: plant.leafShape,
      habit: plant.habit,
      flowering_season: plant.floweringSeason,
      sowing_season: plant.sowingSeason,
      transplant_season: plant.transplantSeason,
      tags: plant.tags, role: plant.role,
      plant_of_day: false, community_notes: [], in_garden: false, status: plant.status,
      ai_suggested_fields: Object.keys(aiFieldSource).filter(k => aiFieldSource[k] === "ai")
    };
    setSaving(true);
    try {
      await supabase.from("plants").insert(dbPlant);
      setPlants(prev => [...prev, { ...plant, aiSuggestedFields: dbPlant.ai_suggested_fields }]);
      setShowAdd(false);
      setNewPlant(emptyPlant);
      setNewFloweringSeason(""); setNewSowingSeason(""); setNewTransplantSeason("");
      setNewTags(""); setNewRole("");
      resetAiState();
    } finally { setSaving(false); }
  };

  const inp = { width: "100%", background: "#faf8f3", border: "1px solid #ddd4c0", borderRadius: 8, padding: "9px 12px", fontSize: 14, color: "#2c2416", outline: "none", fontFamily: "inherit" };
  const AiIcon = ({ field }) => aiFieldSource[field] ? <span title={aiFieldSource[field] === "ai" ? "Sugerido por IA" : "Editado por vos"} style={{ marginLeft: 4 }}>{aiFieldSource[field] === "ai" ? "🤖" : "👤"}</span> : null;
  const Lbl = ({ children, field }) => <div style={{ fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#8a7a5a", marginBottom: 5, display: "flex", alignItems: "center" }}>{children}{field && <AiIcon field={field} />}</div>;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <div className="section-title">Fichas botánicas de referencia</div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 400 }}>Enciclopedia ({plants.length})</h2>
          <div style={{ fontSize: 13, color: "#8a7a5a", marginTop: 4 }}>Plantas que no tenés todavía, guardadas para diseño futuro.</div>
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(v => !v)}>＋ Nueva ficha</button>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input type="text" value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Buscar por nombre, etiqueta, rol, floración…" style={{ ...inp, flex: 1, minWidth: 200 }} />
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, color: "#8a7a5a", alignSelf: "center" }}>Ciclo:</span>
        {["todos", "anual", "bianual", "perenne"].map(lc => (
          <button key={lc} onClick={() => setFilterLC(lc)} className="btn-secondary"
            style={{ background: filterLC === lc ? "#5a4a8a" : undefined, color: filterLC === lc ? "#fff" : undefined, borderColor: filterLC === lc ? "#5a4a8a" : undefined, fontSize: 12, padding: "5px 12px" }}>
            {lc}
          </button>
        ))}
        <span style={{ fontSize: 12, color: "#8a7a5a", alignSelf: "center", marginLeft: 8 }}>Luz:</span>
        {["todos", "pleno sol", "semisombra", "sombra"].map(s => (
          <button key={s} onClick={() => setFilterSun(s)} className="btn-secondary"
            style={{ background: filterSun === s ? "#5a4a8a" : undefined, color: filterSun === s ? "#fff" : undefined, borderColor: filterSun === s ? "#5a4a8a" : undefined, fontSize: 12, padding: "5px 12px" }}>
            {s === "todos" ? "todos" : s === "pleno sol" ? "☀️ sol" : s === "semisombra" ? "🌤 semisombra" : "🌑 sombra"}
          </button>
        ))}
        <span style={{ fontSize: 12, color: "#8a7a5a", alignSelf: "center", marginLeft: 8 }}>Estado:</span>
        {["todos", ...PLANT_STATUSES].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className="btn-secondary"
            style={{ background: filterStatus === s ? "#5a4a8a" : undefined, color: filterStatus === s ? "#fff" : undefined, borderColor: filterStatus === s ? "#5a4a8a" : undefined, fontSize: 12, padding: "5px 12px" }}>
            {s === "todos" ? "todos" : `${PLANT_STATUS_ICON[s]} ${s}`}
          </button>
        ))}
      </div>

      {showAdd && (
        <div className="card" style={{ marginBottom: 20, borderLeft: "4px solid #5a4a8a" }}>
          <div className="section-title">Nueva ficha de enciclopedia</div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <Lbl>Nombre</Lbl>
              <input style={inp} value={newPlant.name} onChange={e => setNewPlant(p => ({ ...p, name: e.target.value }))} onBlur={fetchAiSuggestions} placeholder="Magnolia Soulangeana, Salvia..." />
              {aiLoading && <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 12, color: "#8a7a5a" }}><span className="spinner" style={{ borderColor: "rgba(90,74,138,0.25)", borderTopColor: "#5a4a8a" }} />🤖 Buscando sugerencias...</div>}
            </div>
            <div><Lbl>Emoji</Lbl><input style={inp} value={newPlant.emoji} onChange={e => setNewPlant(p => ({ ...p, emoji: e.target.value }))} /></div>
            <div><Lbl>Familia botánica</Lbl><input style={inp} value={newPlant.family} onChange={e => setNewPlant(p => ({ ...p, family: e.target.value }))} placeholder="Magnoliaceae..." /></div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl>🪴 Estado</Lbl>
            <select style={inp} value={newPlant.status} onChange={e => setNewPlant(p => ({ ...p, status: e.target.value }))}>
              <option value="">— Elegir —</option>
              {PLANT_STATUSES.map(s => <option key={s} value={s}>{PLANT_STATUS_ICON[s]} {s}</option>)}
            </select>
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl field="description">Descripción general</Lbl>
            <textarea style={{ ...inp, resize: "vertical" }} rows={2} value={newPlant.description} onChange={e => { setNewPlant(p => ({ ...p, description: e.target.value })); markUserEdited("description"); }} placeholder="Características principales, origen, usos..." />
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl>🍂 Contraestación</Lbl>
            <textarea style={{ ...inp, resize: "vertical" }} rows={2} value={newPlant.offseason} onChange={e => setNewPlant(p => ({ ...p, offseason: e.target.value }))} placeholder="¿Pierde hojas? ¿Descansa? ¿Qué cuidados necesita fuera de temporada?" />
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl>🪨 Sustrato ideal</Lbl>
            <input style={inp} value={newPlant.substrate} onChange={e => setNewPlant(p => ({ ...p, substrate: e.target.value }))} placeholder="Bien drenado, arenoso, rico en materia orgánica..." />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div><Lbl>Ciclo de vida</Lbl>
              <select style={inp} value={newPlant.lifecycle} onChange={e => setNewPlant(p => ({ ...p, lifecycle: e.target.value }))}>
                <option value="">— Elegir —</option>
                <option value="anual">🌱 Anual</option>
                <option value="bianual">🌿 Bianual</option>
                <option value="perenne">🌳 Perenne</option>
              </select>
            </div>
            <div><Lbl field="sunlight">☀️ Luz solar</Lbl>
              <select style={inp} value={newPlant.sunlight} onChange={e => { setNewPlant(p => ({ ...p, sunlight: e.target.value })); markUserEdited("sunlight"); }}>
                <option value="">— Elegir —</option>
                {["pleno sol", "semisombra", "sombra", "luz indirecta"].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div><Lbl field="waterDays">💧 Días entre riego</Lbl>
              <input style={inp} type="number" min="1" value={newPlant.waterDays} onChange={e => { setNewPlant(p => ({ ...p, waterDays: e.target.value === "" ? "" : Number(e.target.value) })); markUserEdited("waterDays"); }} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div><Lbl field="leafShape">🍁 Forma de hoja</Lbl>
              <select style={inp} value={newPlant.leafShape} onChange={e => { setNewPlant(p => ({ ...p, leafShape: e.target.value })); markUserEdited("leafShape"); }}>
                <option value="">— Sin especificar —</option>
                {LEAF_SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div><Lbl field="habit">🌳 Porte</Lbl>
              <select style={inp} value={newPlant.habit} onChange={e => { setNewPlant(p => ({ ...p, habit: e.target.value })); markUserEdited("habit"); }}>
                <option value="">— Sin especificar —</option>
                {PLANT_HABITS.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div><Lbl field="foliageColor">🍃 Color de follaje</Lbl>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="color" value={newPlant.foliageColor || "#4a7a2a"} onChange={e => { setNewPlant(p => ({ ...p, foliageColor: e.target.value })); markUserEdited("foliageColor"); }} style={{ width: 46, height: 40, border: "1px solid #ddd4c0", borderRadius: 8, cursor: "pointer", padding: 2 }} />
                <input style={{ ...inp, flex: 1 }} value={newPlant.foliageColor} onChange={e => { setNewPlant(p => ({ ...p, foliageColor: e.target.value })); markUserEdited("foliageColor"); }} placeholder="#4a7a2a" />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <Lbl field="heightCm">📏 Altura final (cm) — mínima / máxima</Lbl>
              <div style={{ display: "flex", gap: 8 }}>
                <input style={inp} type="number" placeholder="Mín" value={newPlant.heightCm[0]} onChange={e => { setNewPlant(p => ({ ...p, heightCm: [e.target.value === "" ? "" : Number(e.target.value), p.heightCm[1]] })); markUserEdited("heightCm"); }} />
                <input style={inp} type="number" placeholder="Máx" value={newPlant.heightCm[1]} onChange={e => { setNewPlant(p => ({ ...p, heightCm: [p.heightCm[0], e.target.value === "" ? "" : Number(e.target.value)] })); markUserEdited("heightCm"); }} />
              </div>
            </div>
            <div>
              <Lbl field="diameterCm">⭕ Diámetro final (cm) — mínimo / máximo</Lbl>
              <div style={{ display: "flex", gap: 8 }}>
                <input style={inp} type="number" placeholder="Mín" value={newPlant.diameterCm[0]} onChange={e => { setNewPlant(p => ({ ...p, diameterCm: [e.target.value === "" ? "" : Number(e.target.value), p.diameterCm[1]] })); markUserEdited("diameterCm"); }} />
                <input style={inp} type="number" placeholder="Máx" value={newPlant.diameterCm[1]} onChange={e => { setNewPlant(p => ({ ...p, diameterCm: [p.diameterCm[0], e.target.value === "" ? "" : Number(e.target.value)] })); markUserEdited("diameterCm"); }} />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <Lbl field="floweringSeason">🌸 Época de floración (separadas por coma)</Lbl>
              <input style={inp} value={newFloweringSeason} onChange={e => { setNewFloweringSeason(e.target.value); markUserEdited("floweringSeason"); }} placeholder="Agosto, Septiembre, Primavera..." />
            </div>
            <div>
              <Lbl field="flowerColor">🎨 Color de flor</Lbl>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input type="color" value={newPlant.flowerColor} onChange={e => { setNewPlant(p => ({ ...p, flowerColor: e.target.value })); markUserEdited("flowerColor"); }} style={{ width: 46, height: 40, border: "1px solid #ddd4c0", borderRadius: 8, cursor: "pointer", padding: 2 }} />
                <input style={{ ...inp, flex: 1 }} value={newPlant.flowerColor} onChange={e => { setNewPlant(p => ({ ...p, flowerColor: e.target.value })); markUserEdited("flowerColor"); }} />
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <Lbl>🌱 Época de siembra (separadas por coma)</Lbl>
              <input style={inp} value={newSowingSeason} onChange={e => setNewSowingSeason(e.target.value)} placeholder="Marzo, Abril, Otoño..." />
            </div>
            <div>
              <Lbl>🪴 Época de trasplante (separadas por coma)</Lbl>
              <input style={inp} value={newTransplantSeason} onChange={e => setNewTransplantSeason(e.target.value)} placeholder="Septiembre, Octubre..." />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <Lbl>🏷️ Etiquetas (separadas por coma)</Lbl>
            <input style={inp} value={newTags} onChange={e => setNewTags(e.target.value)} placeholder="aromática, comestible, polinizadores, sequía, sombra..." />
          </div>

          <div style={{ marginBottom: 16 }}>
            <Lbl>🌿 Roles en el jardín (separados por coma)</Lbl>
            <input style={inp} value={newRole} onChange={e => setNewRole(e.target.value)} placeholder="estructura, floración, producción, aromática, cobertura..." />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={addPlant}>＋ Agregar ficha</button>
            <button className="btn-secondary" onClick={() => { setShowAdd(false); resetAiState(); }}>Cancelar</button>
          </div>
        </div>
      )}

      <div className="grid-auto" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
        {filtered.map(plant => (
          <div key={plant.id} className="card" style={{ cursor: "pointer", transition: "box-shadow 0.2s", borderTop: "3px solid #5a4a8a" }}
            onClick={() => setSelectedPlantId(plant.id)}
            onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 20px rgba(90,74,138,0.2)"}
            onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)"}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <PlantThumb plant={plant} size={56} emojiSize={36} />
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                <span className="badge" style={{ background: "#e8e0f5", color: "#5a4a8a", fontSize: 11 }}>📚 enciclopedia</span>
                {plant.flowerColor && plant.flowerColor !== "#ffffff" && (
                  <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: "50%", background: plant.flowerColor, border: "1px solid #ddd" }} title="Color de flor" />
                )}
              </div>
            </div>
            <div style={{ fontSize: 17, fontWeight: 600, marginTop: 8 }}>{plant.name}</div>
            <div style={{ fontSize: 12, color: "#8a7a5a", fontStyle: "italic" }}>{plant.family}</div>
            <div style={{ marginTop: 6 }}>
              <span className="badge" style={{ background: "#e8f0d8", color: "#4a7a2a" }}>{PLANT_STATUS_ICON[plant.status] || "💭"} {plant.status || "deseada"}</span>
            </div>
            {(plant.floweringSeason || []).length > 0 && (
              <div style={{ fontSize: 12, color: "#6a8a4a", marginTop: 4 }}>🌸 {plant.floweringSeason.join(", ")}</div>
            )}
            <div style={{ fontSize: 13, color: "#6a5a3a", marginTop: 4, lineHeight: 1.5 }}>{(plant.description || "").slice(0, 70)}{plant.description?.length > 70 ? "…" : ""}</div>
            <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 3 }}>
              {(plant.role || []).slice(0, 2).map(r => <span key={r} className="tag">{r}</span>)}
            </div>
            <div style={{ marginTop: 8, display: "flex", gap: 8, fontSize: 12, color: "#aaa090" }}>
              <span>☀️ {plant.sunlight || "—"}</span>
              {plant.heightCm && <span>📏 {plant.heightCm[1]}cm</span>}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "#8a7a5a", padding: 40 }}>
            📚 Sin fichas que coincidan con tu búsqueda.
          </div>
        )}
      </div>
    </div>
  );
}

function TasksSection({ tasks, plants, gardens, garden, addTask, setSelectedPlantId }) {
  const [filterType, setFilterType] = useState("todos");
  const [newT, setNewT] = useState({ plantId: plants[0]?.id || "", gardenId: garden?.id || "", bedId: "", type: "poda", date: new Date().toISOString().slice(0, 10), note: "" });
  const [showAdd, setShowAdd] = useState(false);
  const taskTypes_es = { poda: "✂️", riego: "💧", fertilización: "🌾", siembra: "🌱", trasplante: "🪴", cosecha: "🧺", tratamiento: "💊", observación: "🔍", otro: "📝", raleo: "➖", limpieza: "🧹", plantación: "🌳", "control de plagas": "🐛" };
  const gardenTasks = tasks.filter(t => t.gardenId === garden?.id);
  const filtered = filterType === "todos" ? gardenTasks : gardenTasks.filter(t => t.type === filterType);
  const grouped = {};
  filtered.forEach(t => { const m = t.date.slice(0, 7); if (!grouped[m]) grouped[m] = []; grouped[m].push(t); });
  const months = Object.keys(grouped).sort().reverse();

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div><div className="section-title">Gestión de tareas</div><h2 style={{ margin: 0, fontSize: 24, fontWeight: 400 }}>Tareas — {garden?.name}</h2></div>
        <button className="btn-primary" onClick={() => setShowAdd(v => !v)}>＋ Nueva tarea</button>
      </div>
      {showAdd && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="section-title">Registrar tarea</div>
          <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <div><label>Planta</label>
              <select value={newT.plantId} onChange={e => setNewT(t => ({ ...t, plantId: e.target.value }))}>
                {plants.map(p => <option key={p.id} value={p.id}>{p.emoji} {p.name}</option>)}
              </select>
            </div>
            <div><label>Tipo</label>
              <select value={newT.type} onChange={e => setNewT(t => ({ ...t, type: e.target.value }))}>
                {TASK_TYPES.map(t => <option key={t} value={t}>{taskTypes_es[t]} {t}</option>)}
              </select>
            </div>
            <div><label>Fecha</label><input type="date" value={newT.date} onChange={e => setNewT(t => ({ ...t, date: e.target.value }))} /></div>
            <div style={{ gridColumn: "1 / -1" }}><label>Nota</label><input type="text" value={newT.note} onChange={e => setNewT(t => ({ ...t, note: e.target.value }))} placeholder="Observación, resultado…" /></div>
          </div>
          <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={() => { addTask({ ...newT, gardenId: garden?.id }); setShowAdd(false); }}>Guardar</button>
            <button className="btn-secondary" onClick={() => setShowAdd(false)}>Cancelar</button>
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {["todos", ...TASK_TYPES].map(t => (
          <button key={t} onClick={() => setFilterType(t)} className="btn-secondary"
            style={{ background: filterType === t ? "#4a7a2a" : undefined, color: filterType === t ? "#fff" : undefined, borderColor: filterType === t ? "#4a7a2a" : undefined, fontSize: 12, padding: "5px 12px" }}>
            {taskTypes_es[t] || "🌿"} {t}
          </button>
        ))}
      </div>
      {months.map(m => (
        <div key={m} style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, letterSpacing: 2, color: "#9a8a6a", textTransform: "uppercase", marginBottom: 10, borderBottom: "1px solid #e0d8c8", paddingBottom: 6 }}>
            {MONTHS[parseInt(m.slice(5, 7)) - 1]} {m.slice(0, 4)}
          </div>
          {grouped[m].map(t => {
            const pl = plants.find(p => p.id === t.plantId);
            return (
              <div key={t.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid #f5f0e8" }}>
                <span style={{ fontSize: 22 }}>{taskTypes_es[t.type] || "📝"}</span>
                <div style={{ flex: 1 }}>
                  <span className="plant-link" onClick={() => setSelectedPlantId(t.plantId)} style={{ fontSize: 15, fontWeight: 600 }}>{pl?.emoji} {pl?.name}</span>
                  <span style={{ marginLeft: 8, fontSize: 13, color: "#8a7a5a" }}>{t.type}</span>
                  {t.note && <div style={{ fontSize: 13, color: "#6a5a3a", fontStyle: "italic", marginTop: 3 }}>"{t.note}"</div>}
                </div>
                <div style={{ fontSize: 12, color: "#aaa090", whiteSpace: "nowrap" }}>{t.date}</div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CALENDAR SECTION
// ─────────────────────────────────────────────────────────────
function CalendarSection({ tasks, plants, garden, setSelectedPlantId, bitacora = [], gardens = [], guruRows = [] }) {
  const [viewMonth, setViewMonth] = useState(new Date().getMonth());
  const [showGuru, setShowGuru] = useState(true);
  const monthTasks = tasks.filter(t => parseInt(t.date.slice(5, 7)) - 1 === viewMonth);
  const monthBitacora = bitacora.filter(b => parseInt(b.date.slice(5, 7)) - 1 === viewMonth).slice().sort((a, b) => b.date.localeCompare(a.date));
  const byPlant = {};
  monthTasks.forEach(t => { if (!byPlant[t.plantId]) byPlant[t.plantId] = []; byPlant[t.plantId].push(t); });
  const guruThisMonth = guruRows.filter(row => Number(row.mes) === viewMonth + 1);
  const taskTypes_es = { poda: "✂️", riego: "💧", fertilización: "🌾", siembra: "🌱", trasplante: "🪴", cosecha: "🧺", tratamiento: "💊", observación: "🔍", otro: "📝", raleo: "➖", limpieza: "🧹", plantación: "🌳", "control de plagas": "🐛" };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <div className="section-title">Calendario perpetuo</div>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 400 }}>Actividad por mes</h2>
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
        {MONTHS.map((m, i) => (
          <button key={i} onClick={() => setViewMonth(i)} className="btn-secondary"
            style={{ background: viewMonth === i ? "#4a7a2a" : undefined, color: viewMonth === i ? "#fff" : undefined, borderColor: viewMonth === i ? "#4a7a2a" : undefined, fontSize: 12, padding: "6px 10px" }}>
            {m.slice(0, 3)}
          </button>
        ))}
      </div>
      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="section-title">🔒 Mis registros — {MONTHS[viewMonth]}</div>
          {Object.keys(byPlant).length === 0
            ? <p style={{ color: "#8a7a5a", fontSize: 14 }}>Sin registros para este mes.</p>
            : Object.entries(byPlant).map(([pid, ptasks]) => {
              const pl = plants.find(p => p.id === pid);
              return (
                <div key={pid} style={{ marginBottom: 14 }}>
                  <span className="plant-link" onClick={() => setSelectedPlantId(pid)} style={{ fontSize: 15, fontWeight: 600 }}>{pl?.emoji} {pl?.name}</span>
                  {ptasks.map(t => (
                    <div key={t.id} style={{ marginTop: 4, display: "flex", gap: 8 }}>
                      <span>{taskTypes_es[t.type] || "📝"}</span>
                      <span style={{ fontSize: 13 }}>{t.type}</span>
                    </div>
                  ))}
                </div>
              );
            })
          }
        </div>
        <div className="card" style={{ borderLeft: "4px solid #5a8ab0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <div className="section-title" style={{ margin: 0 }}>🌍 Expertos — {MONTHS[viewMonth]}</div>
            <button className="btn-secondary" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => setShowGuru(v => !v)}>{showGuru ? "Ocultar" : "Mostrar"}</button>
          </div>
          {showGuru && (guruThisMonth.length === 0
            ? <p style={{ color: "#8a7a5a", fontSize: 14 }}>Sin recomendaciones este mes.</p>
            : guruThisMonth.map((g, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                {g.titulo && <div style={{ fontWeight: 600, fontSize: 14, color: "#3a5a80" }}>🌿 {g.titulo}{g.categoria && <span className="tag" style={{ marginLeft: 8 }}>{g.categoria}</span>}</div>}
                {g.descripcion && <div style={{ fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>{g.descripcion}</div>}
                {g.fuente && <div style={{ fontSize: 11, color: "#aaa090" }}>Fuente: {g.fuente}</div>}
              </div>
            ))
          )}
        </div>
        <div className="card" style={{ gridColumn: "1 / -1", borderLeft: "4px solid #8ab860" }}>
          <div className="section-title">📓 Bitácora — {MONTHS[viewMonth]}</div>
          {monthBitacora.length === 0
            ? <p style={{ color: "#8a7a5a", fontSize: 14 }}>Sin anotaciones para este mes.</p>
            : monthBitacora.map(b => {
              const g = gardens.find(gd => gd.id === b.gardenId);
              const linked = (b.plantIds || []).map(id => plants.find(p => p.id === id)).filter(Boolean);
              return (
                <div key={b.id} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 10, paddingBottom: 10, borderBottom: "1px solid #f0e8d8" }}>
                  <span style={{ fontSize: 18 }}>{BITACORA_CATEGORY_ICON[b.category] || "📝"}</span>
                  <div>
                    <div style={{ fontSize: 13, color: "#4a3a2a", whiteSpace: "pre-wrap" }}>{renderRichText(b.text, { plants, onPlant: setSelectedPlantId })}</div>
                    <div style={{ fontSize: 11, color: "#aaa090", marginTop: 2 }}>
                      {b.date} · {g ? `🌿 ${g.name}` : "🌍 General"}
                      {linked.map(pl => <span key={pl.id}> · <span className="plant-link" onClick={() => setSelectedPlantId(pl.id)}>{pl.emoji} {pl.name}</span></span>)}
                    </div>
                  </div>
                </div>
              );
            })
          }
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// BITÁCORA SECTION
// ─────────────────────────────────────────────────────────────
function BitacoraSection({ bitacora, addBitacoraLogEntry, updateBitacoraEntry, gardens, plants = [], setSelectedPlantId, activeGarden, autoOpenAdd, setAutoOpenAdd }) {
  const todayStr = () => new Date().toISOString().slice(0, 10);
  const [showAdd, setShowAdd] = useState(false);
  const [text, setText] = useState("");
  const [date, setDate] = useState(todayStr());
  const [mentions, setMentions] = useState([]);
  const [logPhotos, setLogPhotos] = useState([]);
  const [createTasks, setCreateTasks] = useState(true);
  const [filterCat, setFilterCat] = useState("todas");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [viewPhoto, setViewPhoto] = useState(null);

  useEffect(() => {
    if (autoOpenAdd) {
      setShowAdd(true);
      setAutoOpenAdd(false);
    }
  }, [autoOpenAdd, setAutoOpenAdd]);

  // Imagen pegada o arrastrada: va a la edición si hay una abierta; si no, a la entrada nueva.
  const draggingPhoto = usePhotoIntake(files => {
    if (editingId) setEditForm(f => (f ? { ...f, newPhotoFiles: [...f.newPhotoFiles, ...files] } : f));
    else setLogPhotos(prev => [...prev, ...files]);
  }, showAdd || !!editingId);

  const garden = gardens.find(g => g.id === activeGarden);
  const candidates = buildMentionCandidates(plantsOfGarden(plants, gardens, garden), garden);
  const activeMentions = (txt, list) => list.filter(m => txt.includes("@" + m.label));

  const resetForm = () => { setText(""); setDate(todayStr()); setMentions([]); setLogPhotos([]); setCreateTasks(true); };

  const handleAdd = async () => {
    if (!text.trim()) return;
    const ok = await addBitacoraLogEntry({ text, date, photoFiles: logPhotos, mentions, createTasks });
    if (ok) { resetForm(); setShowAdd(false); }
  };

  const startEdit = (b) => {
    const { text: plain, mentions: ms } = decodeMentions(b.text);
    setEditingId(b.id);
    setEditForm({ text: plain, mentions: ms, date: b.date, category: b.category, plantIds: b.plantIds, bedIds: b.bedIds || [], photoUrls: b.photoUrls, newPhotoFiles: [] });
  };
  const toggleEditPlant = (id) => setEditForm(f => ({ ...f, plantIds: f.plantIds.includes(id) ? f.plantIds.filter(x => x !== id) : [...f.plantIds, id] }));
  const saveEdit = async () => {
    if (!editForm.text.trim()) return;
    const ok = await updateBitacoraEntry(editingId, editForm);
    if (ok) { setEditingId(null); setEditForm(null); }
  };

  const sorted = bitacora.slice().sort((a, b) => b.date.localeCompare(a.date));
  const filtered = filterCat === "todas" ? sorted : sorted.filter(b => b.category === filterCat);
  const linked = activeMentions(text, mentions);
  const newPlants = linked.filter(m => m.type === "np");
  const newBeds = linked.filter(m => m.type === "nb");
  const previewMentions = linked.map((m, i) => m.type === "np" ? { type: "p", id: "new" + i, label: m.label } : m.type === "nb" ? { type: "b", id: "new" + i, label: m.label } : m);
  const inferred = createTasks ? inferTasks(encodeMentions(text, previewMentions).stored) : [];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div><div className="section-title">Diario del jardín</div><h2 style={{ margin: 0, fontSize: 24, fontWeight: 400 }}>Bitácora</h2></div>
        <button className="btn-primary" onClick={() => setShowAdd(v => !v)}>＋ Nueva anotación</button>
      </div>

      {showAdd && (
        <div className="card" style={{ marginBottom: 20, borderLeft: "4px solid #8ab860" }}>
          <div className="section-title">Nueva anotación — {garden?.name}</div>

          <MentionTextarea
            value={text} onChange={setText}
            mentions={mentions} onMentionsChange={setMentions}
            candidates={candidates}
            allowCreate
            placeholder="Contá qué hiciste hoy en el jardín… Escribí @ para mencionar una planta o un cantero."
          />
          <div style={{ fontSize: 12, color: "#9a8a6a", margin: "6px 0 12px", minHeight: 18, lineHeight: 1.9 }}>
            {linked.length === 0
              ? "Tip: escribí @ y elegí del menú para vincular la anotación a plantas y canteros. Si no existe, el menú te deja crearlo."
              : <>Vinculada a: {linked.map(m => (
                <span key={m.type + m.id} className="tag" style={{ marginRight: 4, ...(m.type === "np" || m.type === "nb" ? { background: "#fff3d6", borderColor: "#e8c870", color: "#8a6a10" } : {}) }}>
                  {m.type === "p" ? "🌿" : m.type === "b" ? "📐" : m.type === "np" ? "🌱" : "📐"} {m.label}{m.type === "np" ? " · planta nueva" : m.type === "nb" ? " · cantero nuevo" : ""}
                </span>))}</>}
          </div>

          {(inferred.length > 0 || newPlants.length > 0 || newBeds.length > 0) && (
            <div style={{ background: "#f7faef", border: "1px solid #dde8c4", borderRadius: 10, padding: "10px 12px", marginBottom: 12, fontSize: 13, color: "#3a5a20" }}>
              {(newPlants.length > 0 || newBeds.length > 0) && (
                <div style={{ marginBottom: inferred.length ? 6 : 0 }}>
                  ✨ Se {newPlants.length + newBeds.length === 1 ? "va a crear" : "van a crear"}: {[...newPlants.map(m => `planta "${m.label}" (en tierra)`), ...newBeds.map(m => `cantero "${m.label}" en ${garden?.name}`)].join(" · ")}. Después completás la ficha aparte.
                </div>
              )}
              {inferred.length > 0 && (
                <div>
                  ✅ Tareas detectadas ({inferred.length}):{" "}
                  {inferred.map(t => <span key={t.plantId + t.type} className="tag" style={{ marginRight: 4 }}>{BITACORA_TASK_TYPE_ICON[t.type] || "📝"} {t.type} → {t.plantLabel}</span>)}
                </div>
              )}
            </div>
          )}
          <label style={{ display: "flex", alignItems: "center", gap: 8, textTransform: "none", letterSpacing: 0, fontSize: 13, color: "#6a5a3a", marginBottom: 12, cursor: "pointer" }}>
            <input type="checkbox" checked={createTasks} onChange={e => setCreateTasks(e.target.checked)} style={{ width: "auto" }} />
            Crear tareas automáticamente a partir del texto (regué, podé, sembré…)
          </label>

          <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 12, marginBottom: 14, alignItems: "start" }}>
            <div><label>Fecha</label><input type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
            <div>
              <label>📷 Fotos (opcional)</label>
              <MultiPhotoPicker files={logPhotos} onAdd={f => setLogPhotos(prev => [...prev, ...f])} onRemoveFile={i => setLogPhotos(prev => prev.filter((_, j) => j !== i))} />
              {logPhotos.length > 0 && linked.some(m => m.type === "p" || m.type === "np") && (
                <div style={{ fontSize: 12, color: "#4a7a2a", marginTop: 8 }}>🖼️ {logPhotos.length === 1 ? "La foto también se suma" : "Las fotos también se suman"} a la galería de: {linked.filter(m => m.type === "p" || m.type === "np").map(m => m.label).join(", ")}.</div>
              )}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={handleAdd}>Guardar</button>
            <button className="btn-secondary" onClick={() => { setShowAdd(false); resetForm(); }}>Cancelar</button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {["todas", ...BITACORA_CATEGORIES].map(c => (
          <button key={c} onClick={() => setFilterCat(c)} className="btn-secondary"
            style={{ background: filterCat === c ? "#4a7a2a" : undefined, color: filterCat === c ? "#fff" : undefined, borderColor: filterCat === c ? "#4a7a2a" : undefined, fontSize: 12, padding: "5px 12px" }}>
            {c === "todas" ? "🌿 todas" : `${BITACORA_CATEGORY_ICON[c]} ${c}`}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.map(b => {
          const g = gardens.find(gd => gd.id === b.gardenId);
          const linkedPlants = b.plantIds.map(id => plants.find(p => p.id === id)).filter(Boolean);
          const bedNames = (g?.beds || []).filter(bd => (b.bedIds || []).includes(bd.id)).map(bd => bd.name);

          if (editingId === b.id && editForm) {
            return (
              <div key={b.id} className="card" style={{ borderLeft: "4px solid #8ab860" }}>
                <div className="section-title">Editar anotación</div>
                <div style={{ marginBottom: 12 }}>
                  <MentionTextarea
                    value={editForm.text} onChange={t => setEditForm(f => ({ ...f, text: t }))}
                    mentions={editForm.mentions} onMentionsChange={ms => setEditForm(f => ({ ...f, mentions: ms }))}
                    candidates={candidates} rows={5}
                  />
                </div>
                <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                  <div><label>Fecha</label><input type="date" value={editForm.date} onChange={e => setEditForm(f => ({ ...f, date: e.target.value }))} /></div>
                  <div><label>Categoría</label>
                    <select value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))}>
                      {BITACORA_CATEGORIES.map(c => <option key={c} value={c}>{BITACORA_CATEGORY_ICON[c]} {c}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label>🌿 Plantas vinculadas</label>
                  <MultiPick
                    options={plants.map(p => ({ id: p.id, label: `${p.emoji} ${p.name}`.trim(), name: p.name }))}
                    selected={editForm.plantIds}
                    onToggle={toggleEditPlant}
                    newNames={[]}
                    onNewNamesChange={() => {}}
                    hideNew
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label>📷 Fotos</label>
                  <MultiPhotoPicker
                    urls={editForm.photoUrls}
                    files={editForm.newPhotoFiles}
                    onAdd={f => setEditForm(x => ({ ...x, newPhotoFiles: [...x.newPhotoFiles, ...f] }))}
                    onRemoveUrl={u => setEditForm(x => ({ ...x, photoUrls: x.photoUrls.filter(v => v !== u) }))}
                    onRemoveFile={i => setEditForm(x => ({ ...x, newPhotoFiles: x.newPhotoFiles.filter((_, j) => j !== i) }))}
                  />
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn-primary" onClick={saveEdit}>Guardar cambios</button>
                  <button className="btn-secondary" onClick={() => { setEditingId(null); setEditForm(null); }}>Cancelar</button>
                </div>
              </div>
            );
          }

          return (
            <div key={b.id} className="card">
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{ fontSize: 22 }}>{BITACORA_CATEGORY_ICON[b.category] || "📝"}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <span className="badge" style={{ background: "#e8f0d8", color: "#4a7a2a" }}>{b.category}</span>
                    <span style={{ fontSize: 12, color: "#aaa090" }}>{b.date}</span>
                    <span style={{ fontSize: 12, color: "#8a7a5a" }}>{g ? `🌿 ${g.name}` : "🌍 General"}</span>
                    {bedNames.length > 0 && <span style={{ fontSize: 12, color: "#8a7a5a" }}>📐 {bedNames.join(", ")}</span>}
                    {linkedPlants.map(pl => <span key={pl.id} className="plant-link" onClick={() => setSelectedPlantId(pl.id)} style={{ fontSize: 12 }}>{pl.emoji} {pl.name}</span>)}
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 14, color: "#4a3a2a", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{renderRichText(b.text, { plants, onPlant: setSelectedPlantId })}</p>
                  {b.photoUrls.length > 0 && (
                    <div data-entry-photos style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                      {b.photoUrls.map(u => <img key={u} src={u} alt="" loading="lazy" onClick={() => setViewPhoto(u)} style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 10, cursor: "pointer", border: "1px solid #e8e0cc" }} />)}
                    </div>
                  )}
                  {(b.taskTypes || []).length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
                      {b.taskTypes.map(t => <span key={t} className="tag">{BITACORA_TASK_TYPE_ICON[t] || "📝"} {t}</span>)}
                    </div>
                  )}
                </div>
                <button className="btn-secondary" style={{ fontSize: 12, padding: "4px 10px" }} onClick={() => startEdit(b)}>✏️ Editar</button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <div className="card" style={{ textAlign: "center", color: "#8a7a5a", padding: 40 }}>📓 Sin anotaciones todavía. Empezá a registrar lo que observás.</div>}
      </div>
      {viewPhoto && <Lightbox url={viewPhoto} onClose={() => setViewPhoto(null)} />}
      <DropOverlay visible={draggingPhoto} label={editingId ? "Se suman a la anotación que estás editando" : "Se suman a la anotación nueva"} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DESIGN SECTION
// ─────────────────────────────────────────────────────────────
function DesignSection({ garden, gardens, setGardens, plants, encyclopediaPlants = [], promoteToGarden, setSelectedPlantId, activeGarden, supabase, setSaving }) {
  const [selectedBed, setSelectedBed] = useState(null);
  const [showAddBed, setShowAddBed] = useState(false);
  const [newBed, setNewBed] = useState({ name: "", w: 3, h: 2 });
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);
  const [addPlantQuery, setAddPlantQuery] = useState("");
  const [showEditGarden, setShowEditGarden] = useState(false);
  const [showSearch, setShowSearch] = useState(true);
  const [filters, setFilters] = useState({ flowerColor: "", leafShape: "", habit: "", maxHeight: "", month: "", sunlight: "" });
  const setFilter = (key, value) => setFilters(f => ({ ...f, [key]: value }));
  const hasFilters = Object.values(filters).some(v => v !== "");
  const searchResults = !hasFilters ? [] : [...plants, ...encyclopediaPlants].filter(p => {
    if (filters.flowerColor && colorFamily(p.flowerColor) !== filters.flowerColor) return false;
    if (filters.leafShape && p.leafShape !== filters.leafShape) return false;
    if (filters.habit && p.habit !== filters.habit) return false;
    if (filters.maxHeight !== "" && !(Number(p.heightCm?.[1]) > 0 && Number(p.heightCm[1]) <= Number(filters.maxHeight))) return false;
    if (filters.month !== "" && !plantFloweringMonths(p).has(Number(filters.month))) return false;
    if (filters.sunlight && p.sunlight !== filters.sunlight) return false;
    return true;
  });

  const updateGardenBeds = async (newBeds) => {
    setSaving(true);
    try {
      await supabase.from("gardens").update({ beds: newBeds }).eq("id", activeGarden);
      setGardens(prev => prev.map(g => g.id === activeGarden ? { ...g, beds: newBeds } : g));
    } finally { setSaving(false); }
  };

  const addBed = async () => {
    if (!newBed.name.trim()) return;
    const beds = [...(garden?.beds || []), { id: "b" + Date.now(), name: newBed.name, shape: "rect", w: parseFloat(newBed.w), h: parseFloat(newBed.h), plantIds: [] }];
    await updateGardenBeds(beds);
    setShowAddBed(false);
    setNewBed({ name: "", w: 3, h: 2 });
  };

  const addPlantToBed = async (bedId, plantId, fromEncyclopedia) => {
    if (fromEncyclopedia) await promoteToGarden(plantId);
    const beds = (garden?.beds || []).map(b => b.id === bedId && !b.plantIds.includes(plantId) ? { ...b, plantIds: [...b.plantIds, plantId] } : b);
    await updateGardenBeds(beds);
  };

  const removePlantFromBed = async (bedId, plantId) => {
    const beds = (garden?.beds || []).map(b => b.id === bedId ? { ...b, plantIds: b.plantIds.filter(id => id !== plantId) } : b);
    await updateGardenBeds(beds);
  };

  const bed = (garden?.beds || []).find(b => b.id === selectedBed);
  const allKnownPlants = [...plants, ...encyclopediaPlants];
  const bedConflicts = bed ? findBedConflicts(bed.plantIds, allKnownPlants) : [];
  const bedMembers = bed ? (bed.plantIds || []).map(id => allKnownPlants.find(p => p.id === id)).filter(Boolean) : [];
  const conflictsWithBed = (p) => bedMembers.some(m => m.id !== p.id && plantsConflict(m, p));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <div className="section-title">Diseño del jardín</div>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 400 }}>{garden?.name}</h2>
          {garden?.style && <span className="badge" style={{ background: "#e8f0d8", color: "#4a7a2a", marginTop: 4, display: "inline-block" }}>{GARDEN_STYLE_ICON[garden.style]} {garden.style}</span>}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn-secondary" onClick={() => setShowEditGarden(true)}>✏️ Editar jardín</button>
          <button className="btn-primary" onClick={() => setShowAddBed(v => !v)}>＋ Nuevo cantero</button>
        </div>
      </div>

      {showEditGarden && (
        <GardenFormModal
          initial={garden}
          onClose={() => setShowEditGarden(false)}
          onSave={async (data) => {
            setSaving(true);
            try {
              await supabase.from("gardens").update({ name: data.name, style: data.style }).eq("id", activeGarden);
              setGardens(prev => prev.map(g => g.id === activeGarden ? { ...g, name: data.name, style: data.style } : g));
              setShowEditGarden(false);
            } finally { setSaving(false); }
          }}
        />
      )}
      {showAddBed && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="section-title">Nuevo cantero</div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12 }}>
            <div><label>Nombre</label><input type="text" value={newBed.name} onChange={e => setNewBed(b => ({ ...b, name: e.target.value }))} placeholder="Cantero frontal, huerta…" /></div>
            <div><label>Ancho (m)</label><input type="text" value={newBed.w} onChange={e => setNewBed(b => ({ ...b, w: e.target.value }))} /></div>
            <div><label>Alto (m)</label><input type="text" value={newBed.h} onChange={e => setNewBed(b => ({ ...b, h: e.target.value }))} /></div>
          </div>
          <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={addBed}>Crear cantero</button>
            <button className="btn-secondary" onClick={() => setShowAddBed(false)}>Cancelar</button>
          </div>
        </div>
      )}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="section-title">Plano visual</div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-end" }}>
          {(garden?.beds || []).map(b => (
            <div key={b.id} onClick={() => setSelectedBed(b.id === selectedBed ? null : b.id)}
              style={{ cursor: "pointer", width: b.w * 60, minWidth: 80, minHeight: 50, height: b.h * 60, background: selectedBed === b.id ? "#d4f0a8" : "#e8f5d8", border: `2px solid ${selectedBed === b.id ? "#4a7a2a" : "#a8c890"}`, borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 6 }}>
              <div style={{ fontSize: 10, fontWeight: 600, color: "#4a7a2a", textAlign: "center" }}>{b.name}{findBedConflicts(b.plantIds, allKnownPlants).length > 0 && <span title="Hay plantas incompatibles en este cantero"> ⚠️</span>}</div>
              <div style={{ fontSize: 11, color: "#8a7a5a", marginTop: 2 }}>{b.w}×{b.h}m</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 2, marginTop: 4, justifyContent: "center" }}>
                {(b.plantIds || []).map(pid => { const pl = plants.find(p => p.id === pid); return pl ? <span key={pid} style={{ fontSize: 16 }} title={pl.name}>{pl.emoji}</span> : null; })}
              </div>
            </div>
          ))}
          {!(garden?.beds?.length) && <p style={{ color: "#8a7a5a" }}>Sin canteros. Crea el primero arriba.</p>}
        </div>
      </div>
      <div className="card" style={{ marginBottom: 20, borderLeft: "4px solid #5a4a8a" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="section-title" style={{ margin: 0 }}>🔍 Buscador de plantas</div>
          <button className="btn-secondary" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => setShowSearch(v => !v)}>{showSearch ? "Ocultar" : "Mostrar"}</button>
        </div>
        {showSearch && (
          <div style={{ marginTop: 12 }}>
            <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              <div><label>🎨 Color de flor</label>
                <select value={filters.flowerColor} onChange={e => setFilter("flowerColor", e.target.value)}>
                  <option value="">Cualquiera</option>
                  {FLOWER_COLOR_FAMILIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div><label>🍁 Forma de hoja</label>
                <select value={filters.leafShape} onChange={e => setFilter("leafShape", e.target.value)}>
                  <option value="">Cualquiera</option>
                  {LEAF_SHAPES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div><label>🌳 Porte</label>
                <select value={filters.habit} onChange={e => setFilter("habit", e.target.value)}>
                  <option value="">Cualquiera</option>
                  {PLANT_HABITS.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div><label>📏 Altura máxima (cm)</label>
                <input type="text" inputMode="numeric" value={filters.maxHeight} onChange={e => setFilter("maxHeight", e.target.value.replace(/[^0-9]/g, ""))} placeholder="Ej: 80" />
              </div>
              <div><label>🌸 Mes de floración</label>
                <select value={filters.month} onChange={e => setFilter("month", e.target.value)}>
                  <option value="">Cualquiera</option>
                  {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
                </select>
              </div>
              <div><label>☀️ Luz solar</label>
                <select value={filters.sunlight} onChange={e => setFilter("sunlight", e.target.value)}>
                  <option value="">Cualquiera</option>
                  {["pleno sol", "semisombra", "sombra", "luz indirecta"].map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "12px 0 8px" }}>
              <div style={{ fontSize: 13, color: "#8a7a5a" }}>
                {hasFilters ? `${searchResults.length} planta${searchResults.length === 1 ? "" : "s"} cumple${searchResults.length === 1 ? "" : "n"} todos los criterios` : "Elegí uno o más filtros para ver plantas (incluye tu jardín y la enciclopedia)."}
                {hasFilters && bed && ` · Agregando a: ${bed.name}`}
                {hasFilters && !bed && " · Seleccioná un cantero en el plano para agregarlas directo."}
              </div>
              {hasFilters && <button className="btn-secondary" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => setFilters({ flowerColor: "", leafShape: "", habit: "", maxHeight: "", month: "", sunlight: "" })}>Limpiar filtros</button>}
            </div>
            <div className="grid-auto" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
              {searchResults.map(p => {
                const fam = colorFamily(p.flowerColor);
                const inBed = bed && (bed.plantIds || []).includes(p.id);
                const conflict = bed && !inBed && conflictsWithBed(p);
                return (
                  <div key={p.id} style={{ border: "1px solid #e0d8c8", borderRadius: 10, padding: 10, background: "#fff" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 24 }}>{p.emoji}</span>
                      <span className="plant-link plant-name-font" onClick={() => setSelectedPlantId(p.id)} style={{ fontSize: 16, fontWeight: 600, flex: 1 }}>{p.name}</span>
                      {!p.inGarden && <span className="badge" style={{ background: "#e8e0f5", color: "#5a4a8a", fontSize: 10 }}>📚</span>}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6, fontSize: 11, color: "#8a7a5a", alignItems: "center" }}>
                      {fam && <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><span style={{ width: 10, height: 10, borderRadius: "50%", background: p.flowerColor, border: "1px solid #ddd", display: "inline-block" }} />{fam}</span>}
                      {p.leafShape && <span>🍁 {p.leafShape}</span>}
                      {p.habit && <span>🌳 {p.habit}</span>}
                      {p.heightCm?.[1] > 0 && <span>📏 {p.heightCm[1]}cm</span>}
                      {p.sunlight && <span>☀️ {p.sunlight}</span>}
                    </div>
                    {conflict && <div style={{ marginTop: 6, fontSize: 11, color: "#c04020" }}>⚠️ No combina con plantas de este cantero</div>}
                    {bed && (
                      <button className="btn-secondary" disabled={inBed} onClick={() => addPlantToBed(bed.id, p.id, !p.inGarden)} style={{ marginTop: 8, fontSize: 12, padding: "4px 10px", width: "100%" }}>
                        {inBed ? "Ya está en el cantero" : `＋ Agregar a ${bed.name}`}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {bed && (
        <div className="card">
          <div className="section-title">Cantero: {bed.name}</div>
          <div style={{ fontSize: 13, color: "#8a7a5a", marginBottom: 14 }}>Dimensiones: {bed.w} × {bed.h} m · Área: {(bed.w * bed.h).toFixed(1)} m²</div>
          {bedConflicts.length > 0 && (
            <div style={{ background: "#fde4dc", border: "1px solid #e8b8a8", borderRadius: 8, padding: "10px 12px", marginBottom: 14, fontSize: 13, color: "#c04020" }}>
              <strong>⚠️ Plantas incompatibles en este cantero:</strong>
              {bedConflicts.map(([a, b]) => <div key={a.id + b.id} style={{ marginTop: 4 }}>{a.emoji} {a.name} ✕ {b.emoji} {b.name}</div>)}
            </div>
          )}
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 10 }}>Plantas en este cantero</div>
              {(bed.plantIds || []).length === 0 ? <p style={{ color: "#8a7a5a", fontSize: 13 }}>Vacío.</p>
                : (bed.plantIds || []).map(pid => {
                  const pl = plants.find(p => p.id === pid);
                  return pl ? (
                    <div key={pid} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span style={{ fontSize: 22 }}>{pl.emoji}</span>
                      <span className="plant-link" onClick={() => setSelectedPlantId(pid)} style={{ fontSize: 14, flex: 1 }}>{pl.name}{bedConflicts.some(pair => pair.some(x => x.id === pid)) && <span title="Incompatible con otra planta del cantero"> ⚠️</span>}</span>
                      <button onClick={() => removePlantFromBed(bed.id, pid)} style={{ background: "none", border: "1px solid #e0c8b8", color: "#c06040", borderRadius: 6, padding: "2px 8px", cursor: "pointer", fontSize: 12 }}>✕</button>
                    </div>
                  ) : null;
                })}
            </div>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontWeight: 600 }}>Agregar planta</div>
                <button className="btn-secondary" onClick={() => setShowEncyclopedia(v => !v)} style={{ fontSize: 11, padding: "4px 10px", background: showEncyclopedia ? "#5a4a8a" : undefined, color: showEncyclopedia ? "#fff" : undefined, borderColor: showEncyclopedia ? "#5a4a8a" : undefined }}>
                  📚 {showEncyclopedia ? "Ocultar enciclopedia" : "Incluir enciclopedia"}
                </button>
              </div>
              <input type="text" value={addPlantQuery} onChange={e => setAddPlantQuery(e.target.value)} placeholder="Buscar planta…" style={{ marginBottom: 10 }} />
              {[...plants, ...(showEncyclopedia ? encyclopediaPlants : [])]
                .filter(p => !(bed.plantIds || []).includes(p.id))
                .filter(p => !addPlantQuery || p.name.toLowerCase().includes(addPlantQuery.toLowerCase()))
                .map(p => (
                  <button key={p.id} onClick={() => addPlantToBed(bed.id, p.id, !p.inGarden)}
                    style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", background: "none", border: "1px solid #e0d8c8", borderRadius: 8, padding: "6px 10px", cursor: "pointer", fontSize: 13, marginBottom: 6, fontFamily: "inherit", textAlign: "left" }}>
                    <span>{p.emoji}</span><span style={{ flex: 1 }}>{p.name}</span>
                    {conflictsWithBed(p) && <span title="No combina con plantas de este cantero" style={{ fontSize: 12 }}>⚠️</span>}
                    {!p.inGarden && <span className="badge" style={{ background: "#e8e0f5", color: "#5a4a8a", fontSize: 10 }}>📚</span>}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PESTS SECTION
// ─────────────────────────────────────────────────────────────
function PestsSection({ pests, setPests, plants, garden, setSelectedPlantId, supabase, addPest, setSaving, autoOpenAdd, setAutoOpenAdd }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newPest, setNewPest] = useState({ plantId: plants[0]?.id || "", name: "", date: new Date().toISOString().slice(0, 10), treatment: "", resolved: false });

  useEffect(() => {
    if (autoOpenAdd) {
      setShowAdd(true);
      setAutoOpenAdd(false);
    }
  }, [autoOpenAdd, setAutoOpenAdd]);

  const handleAddPest = async () => {
    if (!newPest.name.trim()) return;
    await addPest(newPest);
    setShowAdd(false);
  };

  const markResolved = async (id) => {
    setSaving(true);
    try {
      await supabase.from("pests").update({ resolved: true }).eq("id", id);
      setPests(prev => prev.map(p => p.id === id ? { ...p, resolved: true } : p));
    } finally { setSaving(false); }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div><div className="section-title">Sanidad vegetal</div><h2 style={{ margin: 0, fontSize: 24, fontWeight: 400 }}>Plagas & tratamientos</h2></div>
        <button className="btn-primary" onClick={() => setShowAdd(v => !v)}>＋ Registrar plaga</button>
      </div>
      {showAdd && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="section-title">Nueva plaga</div>
          <div className="grid-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <div><label>Planta</label>
              <select value={newPest.plantId} onChange={e => setNewPest(p => ({ ...p, plantId: e.target.value }))}>
                {plants.map(p => <option key={p.id} value={p.id}>{p.emoji} {p.name}</option>)}
              </select>
            </div>
            <div><label>Plaga</label><input type="text" value={newPest.name} onChange={e => setNewPest(p => ({ ...p, name: e.target.value }))} placeholder="Mosca blanca, pulgón…" /></div>
            <div><label>Fecha</label><input type="date" value={newPest.date} onChange={e => setNewPest(p => ({ ...p, date: e.target.value }))} /></div>
            <div style={{ gridColumn: "1 / -1" }}><label>Tratamiento</label><textarea value={newPest.treatment} rows={2} onChange={e => setNewPest(p => ({ ...p, treatment: e.target.value }))} /></div>
          </div>
          <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={handleAddPest}>Guardar</button>
            <button className="btn-secondary" onClick={() => setShowAdd(false)}>Cancelar</button>
          </div>
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {pests.map(p => {
          const pl = plants.find(pl => pl.id === p.plantId);
          return (
            <div key={p.id} className="card" style={{ borderLeft: `4px solid ${p.resolved ? "#4a7a2a" : "#c04020"}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ fontSize: 20 }}>🐛</span>
                    <span style={{ fontWeight: 600, fontSize: 16 }}>{p.name}</span>
                    <span className="badge" style={{ background: p.resolved ? "#e8f0d8" : "#ffe0d0", color: p.resolved ? "#4a7a2a" : "#c04020" }}>{p.resolved ? "✓ Resuelto" : "⚠ Activo"}</span>
                  </div>
                  <span className="plant-link" onClick={() => setSelectedPlantId(p.plantId)} style={{ fontSize: 13 }}>{pl?.emoji} {pl?.name}</span>
                  <span style={{ fontSize: 12, color: "#aaa090", marginLeft: 10 }}>{p.date}</span>
                  {p.treatment && <div style={{ fontSize: 13, marginTop: 8, fontStyle: "italic" }}>💊 {p.treatment}</div>}
                </div>
                {!p.resolved && <button className="btn-secondary" style={{ fontSize: 12 }} onClick={() => markResolved(p.id)}>✓ Marcar resuelto</button>}
              </div>
            </div>
          );
        })}
        {pests.length === 0 && <div className="card" style={{ textAlign: "center", color: "#8a7a5a", padding: 40 }}>🌿 Sin plagas registradas. ¡Buen trabajo!</div>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// COMMUNITY SECTION
// ─────────────────────────────────────────────────────────────
function CommunitySection({ plants, updatePlantNote, setSelectedPlantId }) {
  const [search, setSearch] = useState("");
  const allNotes = plants.flatMap(p => (p.communityNotes || []).map(n => ({ ...n, plantId: p.id, plantName: p.name, plantEmoji: p.emoji })));
  const filteredPlants = plants.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <div className="section-title">Espacio público</div>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 400 }}>Comunidad</h2>
      </div>
      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
        <div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar planta…" style={{ marginBottom: 16 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {filteredPlants.map(p => (
              <div key={p.id} className="card">
                <div style={{ display: "flex", gap: 12 }}>
                  <span style={{ fontSize: 32 }}>{p.emoji}</span>
                  <div style={{ flex: 1 }}>
                    <span className="plant-link" onClick={() => setSelectedPlantId(p.id)} style={{ fontSize: 17, fontWeight: 600 }}>{p.name}</span>
                    <span style={{ marginLeft: 8, fontSize: 12, color: "#8a7a5a" }}>{(p.communityNotes || []).length} notas</span>
                    <div style={{ marginTop: 6 }}>
                      {(p.communityNotes || []).slice(0, 2).map((n, i) => (
                        <div key={i} style={{ fontSize: 13, padding: "6px 0", borderBottom: "1px solid #f5f0e8" }}>
                          <strong>{n.user}</strong> <span style={{ color: "#aaa090", fontSize: 11 }}>{n.date}</span>
                          <p style={{ margin: "2px 0 0" }}>{n.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="section-title">Actividad reciente</div>
          {allNotes.slice(-8).reverse().map((n, i) => (
            <div key={i} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: "1px solid #f5f0e8" }}>
              <span className="plant-link" onClick={() => setSelectedPlantId(n.plantId)} style={{ fontSize: 13, fontWeight: 600 }}>{n.plantEmoji} {n.plantName}</span>
              <p style={{ margin: "4px 0 0", fontSize: 12 }}>{n.text}</p>
              <div style={{ fontSize: 11, color: "#aaa090" }}>{n.user} · {n.date}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
