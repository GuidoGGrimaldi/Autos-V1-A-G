<template>
  <VaCard>
      <VaCardTitle class="flex items-center justify-between">
    <span>DAÑOS TIMELINE</span>
      <!-- Filtros por condición -->
      <div class="flex flex-wrap gap-2">
        <VaButton
          size="small"
          :color="condFilter === null ? 'primary' : 'secondary'"
          @click="condFilter = null"
        >
          Todos ({{ items.length }})
        </VaButton>
        <VaButton
          v-for="c in condicionesCount"
          :key="c.value"
          size="small"
          :color="condFilter === c.value ? 'primary' : 'secondary'"
          @click="condFilter = c.value"
        >
          {{ c.value }} ({{ c.count }})
        </VaButton>
      </div>
    </VaCardTitle>

    <VaCardContent>
      <section v-for="(group, dayKey) in groupedByDayAsc" :key="dayKey" class="mb-8">
        <!-- Header del día: fecha + chips de condición -->
        <div
          class="tl-day sticky top-0 z-[1] bg-white/90 backdrop-blur px-2 py-1 rounded border-b border-slate-200 flex items-center gap-2"
        >
          <span class="font-semibold text-slate-800">{{ dayKey }}</span>
          <div class="flex flex-wrap gap-1">
            <VaChip
              v-for="cond in sortConditions(uniqueConditions(group))"
              :key="cond"
              size="small"
              :color="chipColor(cond)"
              outline
            >
              {{ cond }}
            </VaChip>
          </div>
        </div>

        <ol class="tl">
          <li v-for="d in group" :key="d.id" class="tl-item">
            <span :class="['tl-dot', dotClass(d.condicion)]" />
            <div class="tl-card">
              <!-- 1) Tipo de daño — Severidad + hora -->
              <div class="flex flex-wrap items-start justify-between gap-2">
                <div class="flex items-center gap-2">
                  <div class="damage-title">{{ dash(d.tipo) }}</div>
                  <span :class="['sev', sevTone(d.severidad)]">
                    {{ dash(d.severidad) }}
                  </span>
                </div>
                <span class="time-pill">{{ timeOf(d.fecha) }}</span>
              </div>

              <!-- 2) Área — Zonas -->
              <div class="meta">
                <strong>Área:</strong> {{ dash(d.area) }}
                <template v-if="d.zonas?.length">
                  <span class="sep">•</span>
                  <strong>Zonas:</strong> {{ displayZonas(d) }}
                </template>
              </div>

              <!-- 3) Responsabilidad — N° Doc -->
              <div class="meta">
                <strong>Responsabilidad:</strong> {{ respText(d.responsabilidad) }}
                <template v-if="d.n_documento">
                  <span class="sep">•</span>
                  <strong>N° Doc:</strong>
                  <span class="whitespace-nowrap">{{ dash(d.n_documento) }}</span>
                </template>
              </div>
                <br>
              <!-- Imágenes del daño -->
              <SmartGallery
                v-if="(d.imagenes?.length || 0) > 0"
                class="mt-3"
                :items="toGalleryFromDamage(d.imagenes, d)"
                :showChipThumb="false"    
                :showChipViewer="true"    
                :hideThumbStamp="true"   
                :hideViewerStamp="true"   
                :thumbW="300"   
                :thumbH="260"  
                viewerMaxW="92vw"
                viewerMaxH="88vh"
                dense
              />

            </div>
          </li>
        </ol>
      </section>

      <div v-if="filtered.length === 0" class="text-sm text-slate-600">
        No se han registrado daños en esta unidad.
      </div>
    </VaCardContent>
  </VaCard>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import SmartGallery from '@/components/SmartGallery.vue'

type Foto = {
  id?: number
  imagen_url?: string | null
  imagen_thumbnail_url?: string | null
  imagen?: { url?: string }
  imagen_thumbnail?: { url?: string }
}
type Row = {
  id: number
  tipo: string
  area: string
  severidad: string
  condicion: string
  fecha: string | null         // "DD/MM/YYYY HH:mm"
  descripcion?: string | null
  zonas: ZonaApi[]
  n_documento: string | null
  responsabilidad: string | null
  imagenes?: Foto[]
}
type ZonaApi = { id: number | string; zona: string }

const props = defineProps<{ items: Row[] }>()

/* ========== Filtro por condición ========== */
const condFilter = ref<string | null>(null)

const filtered = computed<Row[]>(() => {
  if (!condFilter.value) return props.items
  const sel = condFilter.value.toLowerCase().trim()
  return props.items.filter(d => (d.condicion || '').toLowerCase().trim() === sel)
})

const condicionesCount = computed(() => {
  const m = new Map<string, number>()
  props.items.forEach(d => {
    const key = (d.condicion || 'Sin condición').trim()
    m.set(key, (m.get(key) || 0) + 1)
  })
  return Array.from(m.entries()).map(([value, count]) => ({ value, count }))
})

/* ========== Orden y agrupación (ASC) ========== */
function parseDateTime(raw?: string | null): number {
  if (!raw) return 0
  // Soporta "DD/MM/YYYY HH:mm"
  const m = String(raw).match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/)
  if (m) {
    const [, dd, mm, yyyy, HH = '00', MM = '00'] = m
    return new Date(+yyyy, +mm - 1, +dd, +HH, +MM).getTime()
  }
  const t = Date.parse(raw)
  return isNaN(t) ? 0 : t
}
function dayKeyOf(s?: string | null) {
  if (!s) return 'Sin fecha'
  return String(s).split(' ')[0] || 'Sin fecha'
}
function timeOf(s?: string | null) {
  if (!s) return '—'
  const p = String(s).split(' ')[1]
  return p || '—'
}

const groupedByDayAsc = computed<Record<string, Row[]>>(() => {
  // Global ascendente (más antiguo primero)
  const sorted = [...filtered.value].sort((a, b) => parseDateTime(a.fecha) - parseDateTime(b.fecha))
  const bucket: Record<string, Row[]> = {}
  for (const d of sorted) {
    const k = dayKeyOf(d.fecha)
    ;(bucket[k] ||= []).push(d)
  }
  // Dentro del día también ascendente por hora
  for (const k in bucket) {
    bucket[k].sort((a, b) => parseDateTime(a.fecha) - parseDateTime(b.fecha))
  }
  return bucket
})

/* ========== Chips de condición por día ========== */
function uniqueConditions(list: Row[]): string[] {
  const set = new Set(list.map(d => (d.condicion || 'Sin condición').trim()))
  return Array.from(set)
}
function sortConditions(conds: string[]): string[] {
  const PRIORITY = ['PUERTO'] // PUERTO primero
  return [...conds].sort((a, b) => {
    const ia = PRIORITY.indexOf(a), ib = PRIORITY.indexOf(b)
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib)
    return a.localeCompare(b)
  })
}

/* ========== UI helpers ========== */
function dash(v: any) {
  if (v == null) return '-'
  const s = typeof v === 'string' ? v.trim() : String(v)
  return s === '' || s === 'null' || s === 'undefined' ? '-' : s
}
function respText(v: any) {
  const s = dash(v)
  return s === '-' ? 'SIN DEFINIR' : s
}
function chipColor(cond?: string | null) {
  const c = (cond || '').toLowerCase()
  if (c.includes('puerto')) return 'info'
  if (c.includes('pdi')) return 'secondary'
  return 'primary'
}
function dotClass(cond?: string | null) {
  const c = (cond || '').toLowerCase()
  if (c.includes('puerto')) return 'tl-dot--puerto'
  if (c.includes('pdi')) return 'tl-dot--pdi'
  return 'tl-dot--default'
}
function sevTone(sev?: string | null) {
  const s = (sev || '').toLowerCase()
  if (s.includes('grave') || s.includes('v1+')) return 'sev--danger'
  if (s.includes('moderado') || s.includes('v1')) return 'sev--warn'
  return 'sev--ok'
}
// === ZONAS (desde API) ===
function normalizeZonaLabel(raw: string): string | null {
  if (!raw) return null
  const t = String(raw).trim()
  if (!t) return null

  const U = t.toUpperCase()

  // A) Normaliza Z01..Z09 -> Z1 (códigos válidos)
  const mZ1 = U.match(/^Z0?([1-9])$/)
  if (mZ1) return `Z${Number(mZ1[1])}`

  // B) Si viene Z10..Z99: remapear a etiqueta textual si está en catálogo
  const mZnn = U.match(/^Z(\d{2,})$/)
  if (mZnn) {
    const n = Number(mZnn[1])
    if (Z_NUM_TO_TEXT[n]) return Z_NUM_TO_TEXT[n]     // ej. Z11 -> DELANTERO
    return null                                       // ocultar si no está en el catálogo
  }

  // C) Si ya viene textual desde el API (DELANTERO, POSTERIOR, etc.)
  return U
}


function formatZonasFromApi(zs?: ZonaApi[] | null): string[] {
  if (!zs || !Array.isArray(zs)) return []
  const norm = zs
    .map(z => normalizeZonaLabel(z?.zona || ''))
    .filter((x): x is string => !!x)

  const uniq = Array.from(new Set(norm))
  const zCodes = uniq
    .filter(v => /^Z[1-9]$/.test(v))
    .sort((a, b) => +a.slice(1) - +b.slice(1))
  const texts = uniq
    .filter(v => !/^Z[1-9]$/.test(v))
    .sort((a, b) => a.localeCompare(b, 'es'))

  return [...zCodes, ...texts]
}

// === ZONAS (desde API, tolerante a distintas formas) ===

// Mapa de Z10+ a etiquetas textuales según tu catálogo actual.
const Z_NUM_TO_TEXT: Record<number, string> = {
  10: 'BASE',
  11: 'DELANTERO',
  12: 'MANIJA',
  13: 'POSTERIOR',
  14: 'DERECHO',
  15: 'IZQUIERDO',
  16: 'BISEL',
  17: 'CROMO',
  18: 'INTERNO',
  20: 'LUNA',
  21: 'ONDULACION',
  22: 'PERILLA',
  23: 'EXTERNO',
  24: 'CODERA',
  25: 'LAME LUNA',
  26: 'ARO',
}

// Acepta string | number | { zona?: string; id?: number|string; label/name/code? }
function pickZonaRaw(z: any): string {
  if (z == null) return ''
  if (typeof z === 'string' || typeof z === 'number') return String(z)
  // objetos del API
  return (
    String(z.zona ?? z.label ?? z.name ?? z.code ?? z.id ?? '').trim()
  )
}

// Normaliza un token individual a "Z1..Z9" o a texto del catálogo.
function normalizeZonaToken(raw: string): string | null {
  const t = String(raw || '').trim()
  if (!t) return null

  const U = t.toUpperCase()

  // Z01..Z09 o Z1..Z9  -> códigos válidos
  const mZ1 = U.match(/^Z0?([1-9])$/)
  if (mZ1) return `Z${Number(mZ1[1])}`

  // Z10..Z99 -> remapear con catálogo; si no existe, mostrar textual tal cual ("Z11")
  const mZnn = U.match(/^Z(\d{2,})$/)
  if (mZnn) {
    const n = Number(mZnn[1])
    return Z_NUM_TO_TEXT[n] ?? U
  }

  // IDs numéricos puros: 1..9 => Zx; 10+ => catálogo o número como texto
  if (/^\d+$/.test(U)) {
    const n = Number(U)
    if (n >= 1 && n <= 9) return `Z${n}`
    return Z_NUM_TO_TEXT[n] ?? String(n)
  }

  // Texto libre (DELANTERO, etc.)
  return U
}

function formatZonasFromAny(zs?: any[] | null): string[] {
  if (!zs || !Array.isArray(zs)) return []

  const norm = zs
    .map(pickZonaRaw)            // extrae string base desde cualquier forma
    .filter(Boolean)
    .map(normalizeZonaToken)     // normaliza a Zx o texto
    .filter((x): x is string => !!x)

  // Dedup
  const uniq = Array.from(new Set(norm))

  // Orden: Z1..Z9 por número; luego textuales A–Z
  const zCodes = uniq.filter(v => /^Z[1-9]$/.test(v)).sort((a, b) => +a.slice(1) - +b.slice(1))
  const texts  = uniq.filter(v => !/^Z[1-9]$/.test(v)).sort((a, b) => a.localeCompare(b, 'es'))

  return [...zCodes, ...texts]
}

function displayZonas(d: Row): string {
  const out = formatZonasFromAny(d.zonas)
  // fallback defensivo para no dejar "Zonas:" vacío
  if (!out.length) {
    const raw = (Array.isArray(d.zonas) ? d.zonas.map(pickZonaRaw) : []).filter(Boolean)
    return raw.join(', ') || '—'
  }
  return out.join(', ')
}


/* ========== Map imágenes → SmartGallery items ========== */
function toGalleryFromDamage(imgs: Foto[] = [], d: Row) {
  return imgs.map((img) => ({
    src: img.imagen_url || img.imagen?.url || '',
    thumb: img.imagen_thumbnail_url || img.imagen_thumbnail?.url || img.imagen_url || img.imagen?.url || '',
    tag: null,
    cond: d.condicion || null,
    time: d.fecha || null,
    alt: `${d.tipo || ''} — ${d.area || ''}`.trim(),
  }))
}
</script>

<style scoped>
/* ===== Timeline base ===== */
.tl{ position:relative; margin:12px 0 0 12px; padding-left:16px }
.tl::before{
  content:""; position:absolute; left:0; top:0; bottom:0;
  width:2px; background:#e5e7eb;
}
.tl-item{ position:relative; margin:18px 0 0 0 }
.tl-dot{
  position:absolute; left:-13px; top:14px;
  width:10px; height:10px; border-radius:999px;
  box-shadow:0 0 0 2px #fff; border:1px solid #cbd5e1;
}
.tl-dot--puerto{ background:#0ea5e9 }   /* info */
.tl-dot--pdi{ background:#6b7280 }      /* secondary */
.tl-dot--default{ background:#94a3b8 }  /* slate */

.tl-card{
  background:#fff;
  border:1px solid #e5e7eb;
  border-radius:12px;
  padding:12px 14px;
  box-shadow:0 1px 0 rgba(0,0,0,.02);
}

/* Header del día */
.tl-day{ font-size:13.5px }

/* Título y severidad */
.damage-title{
  font-size:15px;
  font-weight:600;
  color:#0f172a;
}
.sev{
  display:inline-flex; align-items:center; gap:6px;
  font-size:12px; font-weight:600;
  padding:4px 8px; border-radius:999px;
  border:1px solid transparent;
}
.sev--ok{ color:#166534; background:#ecfdf5; border-color:#a7f3d0 }       /* verde suave */
.sev--warn{ color:#92400e; background:#fffbeb; border-color:#fde68a }    /* ámbar suave */
.sev--danger{ color:#991b1b; background:#fef2f2; border-color:#fecaca }  /* rojo suave */

/* Hora */
.time-pill{
  display:inline-block; font-size:11.5px; line-height:1; padding:6px 8px;
  background:#f1f5f9; color:#0f172a; border:1px solid #e2e8f0; border-radius:999px;
}

/* Metadatos */
.meta{
  font-size:12.5px; color:#475569; margin-top:6px;
}
.sep{ margin:0 .35rem; color:#94a3b8 }
</style>
