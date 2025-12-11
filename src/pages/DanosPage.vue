<template>
  <VaCard class="danos-root" ref="rootEl">
    <VaCardTitle class="flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4 w-full">
      <h1 class="card-title text-secondary font-bold uppercase">Damage Timeline</h1>

      <!-- Filtros -->
      <div class="flex flex-col sm:flex-row flex-wrap gap-2 w-full sm:w-auto">
        <va-switch
          v-model="showThumbs"
          true-inner-label="Miniaturas"
          false-inner-label="Miniaturas"
          class="ml-auto"
          :aria-label="'Mostrar miniaturas'"
        />

        <va-select
          v-model="selectedTipo"
          :options="tiposDisponibles"
          label="Tipo de daño"
          track-by="value"
          text-by="label"
          clearable
          searchable
          class="w-full sm:w-[18rem] md:w-[22rem]"
        />

        <va-select
          v-model="selectedArea"
          :options="areasDisponibles"
          label="Área de daño"
          track-by="value"
          text-by="label"
          clearable
          searchable
          class="w-full sm:w-[22rem] md:w-[28rem]"
        />

        <va-select
          v-model="selectedSeveridad"
          :options="severidadesDisponibles"
          label="Severidad"
          track-by="value"
          text-by="label"
          clearable
          searchable
          class="w-full sm:w-48"
        />

        <div class="flex items-end gap-2">
          <va-input
            v-model.trim="serieQuery"
            label="Buscar VIN"
            class="w-full sm:w-48"
            size="small"
            clearable
            autocomplete="off"
            spellcheck="false"
            @keyup.enter="applyVinSerieFilter"
          />
          <VaButton
            :aria-label="'Aplicar filtro VIN'"
            @click="applyVinSerieFilter"
            :loading="loadingVins"
            size="small"
            class="h-9 px-3 text-sm leading-none"
          >
            Ir
          </VaButton>
        </div>
      </div>
    </VaCardTitle>

    <VaCardContent class="flex flex-col gap-1">
      <VaAlert v-if="error" color="danger" class="mb-2">{{ error }}</VaAlert>

      <div class="flex items-center justify-between text-sm text-gray-600 mb-1">
        <div>
          Mostrando <strong>{{ firstIndex }}</strong>–<strong>{{ lastIndex }}</strong>
          de <strong>{{ total }}</strong>
          <span class="opacity-70">({{ pageItemsCount }} daños en esta página)</span>
        </div>

      </div>

        <VaDataTable
          :columns="visibleColumns"
          :items="items"
          :per-page="perPage"
          :current-page="page"
          class="region-revenue-table"
          :hoverable="true"
          :striped="false"
          :sticky-header="true"
          :height="tableHeight"
          @row:click.stop.prevent="noop"
          @cell:click.stop.prevent="noop"
        >
          <!-- UNIDAD -->
          <template #cell(unidad)="{ rowData }">
            <div class="unidad-cell">
              <div class="unidad-top">
                <RouterLink
                  :to="vinPath(rowData.vin)"
                  class="text-primary hover:underline font-medium mono"
                  :title="safeVin(rowData).toUpperCase()"
                >
                  {{ safeVin(rowData).toUpperCase() }}
                </RouterLink>

                <button
                  type="button"
                  class="copy-btn"
                  @click.stop="copyVin(safeVin(rowData))"
                  @keyup.enter.stop="copyVin(safeVin(rowData))"
                  title="Copiar VIN"
                  aria-label="Copiar VIN"
                >
                  ⧉
                </button>
              </div>

              <div class="unidad-meta">
                <span v-if="condicionText(rowData.condicion) !== '—'" class="modelo">
                  {{ condicionText(rowData.condicion) }}
                </span>
              </div>

              <div class="unidad-chips">
                <span v-if="rowData.marca" class="chip chip-muted">{{ rowData.marca }}</span>
                <span class="chip" :title="rowData.modelo || '—'">{{ rowData.modelo || '—' }}</span>
              </div>
            </div>
          </template>

          <!-- DAÑO -->
          <template #cell(dano)="{ rowData }">
            <div class="dano-cell">
              <!-- Tipo -->
              <div class="dano-title">
                <span v-if="codeFromTipoDano(rowData.tipo_dano)" class="code-badge ag-badge">
                  {{ codeFromTipoDano(rowData.tipo_dano) }}
                </span>
                <span class="dano-name">{{ nameFromTipoDano(rowData.tipo_dano) }}</span>
              </div>

              <!-- Área -->
              <div v-if="areaNameFromArea(rowData.area_dano ?? rowData.area)" class="dano-meta">
                <span v-if="codeFromAreaDano(rowData.area_dano ?? rowData.area)" class="code-badge ag-badge">
                  {{ codeFromAreaDano(rowData.area_dano ?? rowData.area) }}
                </span>
                <span class="dano-area">{{ areaNameFromArea(rowData.area_dano ?? rowData.area) }}</span>
              </div>

              <!-- Severidad -->
              <div v-if="sevKey(rowData.severidad)" class="dano-meta">
                <span
                  class="sev-chip"
                  :style="{ backgroundColor: sevColor(sevKey(rowData.severidad)), color: sevTextColor(sevKey(rowData.severidad)) }"
                  :title="sevTitle(rowData.severidad)"
                >
                  {{ sevTag(sevKey(rowData.severidad)) }}
                </span>
                <span v-if="sevLabelOnly(rowData.severidad)" class="sev-label">{{ sevLabelOnly(rowData.severidad) }}</span>
              </div>
            </div>
          </template>

          <!-- ZONA / DESCRIPCIÓN -->
          <template #cell(zona)="{ rowData }">
            <div v-if="hasZonaRow(rowData) || rowData.descripcion" class="meta-stack">
              <div v-if="hasZonaRow(rowData)" class="meta-line">
                <span class="meta-icn">📍</span>
                <span class="meta-text">
                  <span class="zones-wrap">
                    <span v-for="(z, i) in zonasFromRow(rowData)" :key="i" class="zone-chip">{{ z }}</span>
                  </span>
                </span>
              </div>
              <div v-if="rowData.descripcion" class="meta-line">
                <span class="meta-icn">📝</span>
                <span class="meta-text meta-italic">{{ rowData.descripcion }}</span>
              </div>
            </div>
            <span v-else>—</span>
          </template>

          <!-- RESPONSABLE / DOC -->
          <template #cell(resp)="{ rowData }">
            <div v-if="rowData.responsabilidad || docsFromRow(rowData).length" class="meta-stack">
              <div v-if="rowData.responsabilidad" class="meta-line">
                <span class="meta-icn">👤</span>
                <span class="chip">{{ respText(rowData.responsabilidad) }}</span>
              </div>

              <div v-for="(d, i) in docsFromRow(rowData)" :key="i" class="meta-line">
                <span class="meta-icn">🧾</span>
                <span class="chip chip-muted mono">{{ docText(d) }}</span>
              </div>
            </div>
            <span v-else>—</span>
          </template>

          <!-- FECHA -->
          <template #cell(fecha)="{ rowData }">
            {{ formatDate(rowData.create_at || rowData.fecha) }}
          </template>

          <!-- FOTOS (opcional) -->
          <template v-if="showThumbs" #cell(fotos)="{ rowData }">
            <div class="thumbs" v-if="thumbsFrom(rowData).length">
              <button
                v-for="(src, i) in thumbsFrom(rowData)"
                :key="i"
                type="button"
                class="thumb-btn"
                @click.capture.stop.prevent="onThumbClick($event, rowData, i)"
                @mousedown.prevent
                @touchstart.prevent
                :aria-label="`Abrir foto ${i+1}`"
              >
                <img :src="src" class="thumb-img" alt="foto" draggable="false" loading="lazy" decoding="async" />
              </button>

              <button
                v-if="extraCount(rowData) > 0"
                type="button"
                class="thumb more"
                @click.capture.stop.prevent="onThumbClick($event, rowData, 0)"
                title="Ver todas"
                :aria-label="'Ver todas las fotos'"
              >
                +{{ extraCount(rowData) }}
              </button>
            </div>
            <span v-else>—</span>
          </template>
        </VaDataTable>

      <!-- Galería -->
      <SmartGallery
        v-model:visible="gallery.open"
        :items="gallery.items"
        :start-index="gallery.index"
      />

      <!-- Paginación -->
      <VaPagination
        v-model="page"
        :pages="pageCount"
        :visible-pages="7"
        class="mt-4 justify-center"
      />
      <p class="text-center text-sm text-gray-600 mt-1">
        Página {{ page }} de {{ pageCount }}
      </p>
    </VaCardContent>
  </VaCard>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount, watch, nextTick, defineExpose, computed } from 'vue'
import { RouterLink } from 'vue-router'
import fetchDanos, { fetchDanosOptions } from '@/services/danos'
import SmartGallery from '@/components/SmartGalleryDanos.vue'

/* ====== Refs base ====== */
const rootEl = ref<HTMLElement | null>(null)
const items   = ref<any[]>([])
const loading = ref(false)
const error   = ref('')
const page    = ref(1)
const perPage = 25
const total   = ref(0)

/* ====== UI ====== */
const showThumbs = ref(false)
const tableHeight = '70vh' // header pegajoso con alto controlado

/* ====== Filtros y opciones ====== */
const marcasDisponibles       = ref<{ label: string; value: string | number }[]>([])
const tiposDisponibles        = ref<{ label: string; value: number }[]>([])
const areasDisponibles        = ref<{ label: string; value: number }[]>([])
const severidadesDisponibles  = ref<{ label: string; value: number }[]>([])

const selectedMarca      = ref<{ label: string; value: string | number } | null>(null)
const selectedTipo       = ref<{ label: string; value: number } | null>(null)
const selectedArea       = ref<{ label: string; value: number } | null>(null)
const selectedSeveridad  = ref<{ label: string; value: number } | null>(null)

const search      = ref('')
const serieQuery  = ref('')
const loadingVins = ref(false)

/* ====== Columnas (control condicional de 'fotos') ====== */
const baseColumns = [
  { key: 'unidad', label: 'Unidad', width: 260 },
  { key: 'dano', label: 'Daño' },
  { key: 'zona', label: 'Zona / Descripción', width: 300 },
  { key: 'resp', label: 'Responsable / Doc.', width: 240 },
  { key: 'fecha', label: 'Fecha', width: 160 },
  { key: 'fotos', label: 'Fotos', width: 140 },
] as const

const visibleColumns = computed(() => {
  return showThumbs.value
    ? baseColumns
    : baseColumns.filter(c => c.key !== 'fotos')
})

/* ====== Paginación derivada ====== */
const pageCount      = computed(() => Math.max(1, Math.ceil(total.value / perPage)))
const firstIndex     = computed(() => total.value === 0 ? 0 : (page.value - 1) * perPage + 1)
const lastIndex      = computed(() => Math.min(page.value * perPage, total.value))
const pageItemsCount = computed(() => items.value.length)

/* ====== Navegación / util ====== */
function jumpToTop() {
  nextTick(() => rootEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
function vinPath(rawVin: string) {
  const vin = String(rawVin || '').trim().toUpperCase()
  return vin ? `/vin/${encodeURIComponent(vin)}` : '#'
}
async function copyVin(vin: string) {
  try { await navigator.clipboard.writeText(vin) } catch (e) { console.warn('No se pudo copiar el VIN', e) }
}
const noop = () => {}

/* ====== Cache + Abort ====== */
const cache = new Map<string, { rows:any[]; count:number; at:number }>()
const CACHE_TTL = 60_000
let activeController: AbortController | null = null
let lastKey = ''

function buildKey() {
  const filtrosAPI: any = {
    tipo_dano:      selectedTipo.value?.value ?? null,
    severidad:      selectedSeveridad.value?.value ?? null,
    area_dano:      selectedArea.value?.value ?? null,
    marca:          selectedMarca.value?.value ?? null,
    search:         (search.value || '').trim() || null,
    page:           page.value,
    perPage,
  }
  return JSON.stringify(filtrosAPI)
}

/* ====== Debounce ====== */
function debounce<T extends (...a:any)=>any>(fn:T, ms=250){
  let t: any; return (...a:Parameters<T>) => { clearTimeout(t); t=setTimeout(()=>fn(...a), ms) }
}
const debouncedGetData = debounce(getData, 250)

/* ====== Load options ====== */
async function loadOptions() {
  try {
    const opts = await fetchDanosOptions()

    if (Array.isArray(opts?.marcas)) {
      marcasDisponibles.value = opts.marcas.map((m: any) =>
        typeof m === 'string'
          ? ({ label: m, value: m })
          : ({ label: m.value ?? m.label ?? m.nombre ?? String(m), value: m.id ?? m.value ?? m })
      )
    }
    if (Array.isArray(opts?.tipos_dano)) {
      tiposDisponibles.value = opts.tipos_dano.map((t: any) => ({
        label: String(t.label ?? t.esp ?? t.value ?? t),
        value: Number(t.value ?? t.id ?? 0),
      }))
    }
    if (Array.isArray(opts?.areas_dano)) {
      areasDisponibles.value = opts.areas_dano.map((a: any) => ({
        label: String(a.label ?? a.esp ?? a.value ?? a),
        value: Number(a.value ?? a.id ?? 0),
      }))
    }
    if (Array.isArray(opts?.severidades)) {
      severidadesDisponibles.value = opts.severidades.map((s: any) => ({
        label: String(s.label ?? s.esp ?? s.value ?? s),
        value: Number(s.value ?? s.id ?? 0),
      }))
    }
  } catch (e) {
    console.warn('No se pudieron cargar opciones', e)
  }
}

/* ====== Fetch principal ====== */
async function getData() {
  const key = buildKey()
  if (key === lastKey && !loading.value) return
  lastKey = key

  const hit = cache.get(key)
  if (hit && (Date.now() - hit.at) < CACHE_TTL) {
    items.value = hit.rows
    total.value = hit.count
    return
  }

  activeController?.abort()
  activeController = new AbortController()

  loading.value = true
  error.value = ''

  try {
    const offset = (page.value - 1) * perPage
    const filtrosAPI: Record<string, any> = {}

    if (selectedTipo.value?.value != null)      filtrosAPI.tipo_dano  = Number(selectedTipo.value.value)
    if (selectedSeveridad.value?.value != null) filtrosAPI.severidad  = Number(selectedSeveridad.value.value)
    if (selectedArea.value?.value != null)      filtrosAPI.area_dano  = Number(selectedArea.value.value)
    if (selectedMarca.value?.value != null)     filtrosAPI.marca      = selectedMarca.value.value
    if (search.value.trim())                    filtrosAPI.search     = search.value.trim()

    const { results, count } = await fetchDanos(
      perPage,
      offset,
      filtrosAPI,
      { signal: activeController.signal } as any
    )

    items.value = Array.isArray(results) ? results : []
    total.value = typeof count === 'number' ? count : items.value.length

    cache.set(key, { rows: items.value, count: total.value, at: Date.now() })
  } catch (e: any) {
    if (e?.name === 'AbortError') return
    console.error(e)
    const msg = String(e?.message || e)
    if (/401|unauthorized/i.test(msg)) error.value = 'No autorizado. Inicia sesión o revisa el token.'
    else if (/no-JSON|html|doctype/i.test(msg)) error.value = 'El backend devolvió HTML (posible login). Revisa token y endpoint.'
    else error.value = 'No se pudo cargar la lista de daños.'
    items.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

/* ====== VIN search ====== */
async function applyVinSerieFilter() {
  search.value = (serieQuery.value || '').trim()
  page.value = 1
  loadingVins.value = true
  try { await getData() } finally { loadingVins.value = false }
}

/* ====== Thumbs / Gallery ====== */
const gallery = reactive<{ open: boolean; items: Array<{src:string;thumb?:string;title?:string;meta?:any}>; index: number }>({
  open: false, items: [], index: 0,
})
function onThumbClick(e: Event, row: any, idx = 0) {
  e.preventDefault(); e.stopPropagation(); (e as any).stopImmediatePropagation?.()
  openFotoIndex(row, idx)
}
async function openFotoIndex(row: any, idx = 0) {
  const its = galleryItemsFrom(row)
  if (!its.length) return
  gallery.items = its
  gallery.index = Math.min(idx, its.length - 1)
  await nextTick()
  gallery.open = true
}
function galleryItemsFrom(row: any) {
  const arr = Array.isArray(row?.imagenes) ? row.imagenes : []
  return arr.map((im: any, i: number) => ({
    src: im?.imagen_url || '',
    thumb: im?.imagen_thumbnail_url || im?.imagen_url || '',
    title: `Foto ${i + 1}`,
    meta: { by: im?.create_by, at: im?.create_at },
  })).filter((x: any) => !!x.src)
}
function thumbsFrom(row: any): string[] {
  if (!showThumbs.value) return []
  const arr = Array.isArray(row?.imagenes) ? row.imagenes : []
  return arr.map((im: any) => im?.imagen_thumbnail_url || im?.imagen_url).filter(Boolean).slice(0, 2)
}
function extraCount(row: any) {
  const t = Array.isArray(row?.imagenes) ? row.imagenes.length : 0
  return t > 2 ? t - 2 : 0
}

/* ====== Helpers visuales ====== */
function pad2(n?: number) { return Number.isFinite(n as number) ? String(n).padStart(2, '0') : '' }
function formatDate(value?: string) {
  if (!value) return '—'
  const s = String(value).trim()
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/)
  if (m) {
    const [, dd, mm, yyyy, hh = '00', mi = '00'] = m
    const d = new Date(+yyyy, +mm - 1, +dd, +hh, +mi)
    return d.toLocaleString('es-PE', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  }
  const d = new Date(s)
  return isNaN(d.getTime()) ? s : d.toLocaleString('es-PE', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}
function extractCodeFromLabel(src: any): string {
  const label = typeof src === 'string' ? src : (src?.esp ?? src?.value ?? src?.label ?? src?.eng ?? '')
  const m = String(label).trim().match(/^(\d{1,2})\b/)
  if (m) return pad2(+m[1])
  const id = typeof src === 'object' && Number.isFinite(+src?.id) ? +src.id : NaN
  if (Number.isFinite(id)) return pad2(Math.max(0, id - 1))
  return ''
}
function stripCodePrefix(src: any): string {
  const label = typeof src === 'string' ? src : (src?.esp ?? src?.value ?? src?.label ?? src?.eng ?? '')
  return String(label).replace(/^\s*\d{1,2}\s*/, '').trim() || '—'
}
function codeFromTipoDano(td: any): string { return extractCodeFromLabel(td) }
function nameFromTipoDano(td: any): string { return stripCodePrefix(td) }
function codeFromAreaDano(a: any): string { return extractCodeFromLabel(a) }
function areaNameFromArea(a: any): string { return stripCodePrefix(a) }

const SEVERITY_META: Record<string, { tag: string; color: string; expl: string; textColor?: string }> = {
  V3:  { tag: 'V3',  color: '#0F172A', expl: 'No se evidencia daño.', textColor: '#fff' },
  V2:  { tag: 'V2',  color: '#6CB7C3', expl: 'Afectación menor, de poca magnitud.' },
  V1:  { tag: 'V1',  color: '#F3B21B', expl: 'Afectación intermedia, con impacto visible.' },
  'V1+':{ tag: 'V1+', color: '#F77A1B', expl: 'Afectación de gran magnitud o estructural.' },
  F:   { tag: 'F',   color: '#9CA3AF', expl: 'Pieza o componente ausente.' },
}
function sevKey(s?: any): string {
  const t = !s ? '' : (typeof s === 'object' ? (s.esp || s.eng || s.value || '') : String(s))
  if (/FALTANTE/i.test(t)) return 'F'
  if (/V1\+/i.test(t))     return 'V1+'
  if (/\bV1\b(?!\+)/i.test(t) || /\/V1\b/i.test(t)) return 'V1'
  if (/V2/i.test(t))       return 'V2'
  if (/V3|CERO/i.test(t))  return 'V3'
  return ''
}
function sevColor(k?: string)     { return SEVERITY_META[(k || '').toUpperCase()]?.color || '#CBD5E1' }
function sevTextColor(k?: string) { return SEVERITY_META[(k || '').toUpperCase()]?.textColor || '#111' }
function sevTag(k?: string)       { return SEVERITY_META[(k || '').toUpperCase()]?.tag || '—' }
function sevLabelOnly(s: any) {
  const raw = typeof s === 'string' ? s : (s?.esp || s?.eng || s?.value || '')
  return raw.split('/')[0]?.trim() || ''
}
function sevTitle(s: any) {
  const key = sevKey(s).toUpperCase()
  const meta = SEVERITY_META[key]
  const label = sevLabelOnly(s)
  return meta ? `${label} — ${meta.expl}` : label
}

function safeVin(r: any)         { return r?.vin || r?.num_vin || r?.numero_vin || '—' }
function condicionText(c: any)   { return labelES(c) }
function respText(v: any)        { return labelES(v) }
function labelES(v: any): string {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'string') return v
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  return v.esp ?? v.value ?? v.nombre ?? v.etiqueta ?? v.eng ?? '—'
}
function zonasFromRow(row: any): string[] {
  const z = row?.zonas
  if (!Array.isArray(z)) return []
  return z.map((x: any) => (typeof x === 'string' ? x : (x.zona || x.esp || x.value || x.name || ''))).filter(Boolean)
}
function hasZonaRow(row: any) { return zonasFromRow(row).length > 0 }

/* ====== Docs ====== */
type DocView = { n_documento?: string | null }
function docsFromRow(row: any): DocView[] {
  const raw = row?.documentos ?? row?.documento ?? row?.doc ?? row?.tarja ?? row?.n_documento ?? null
  let arr: any[] = []
  if (Array.isArray(raw)) arr = raw
  else if (raw && typeof raw === 'object') arr = [raw]
  else if (typeof raw === 'string') arr = [{ n_documento: raw }]

  return arr
    .map((d: any) => (typeof d === 'string'
      ? { n_documento: d }
      : { n_documento: d?.n_documento ?? d?.numero ?? d?.num ?? d?.codigo ?? null }))
    .filter((x: DocView) => !!x.n_documento)
}
function docText(d: DocView | string): string {
  const raw = typeof d === 'string' ? d : (d?.n_documento ?? '')
  return String(raw).trim()
    .replace(/^\s*(TARJA|DOCUMENTO|DOC|GUIA|FACTURA)\s*:\s*/i, '')
    .replace(/\s*\/\s*/g, ' / ')
}

/* ====== Lifecycle ====== */
onMounted(async () => {
  await loadOptions()
  await getData()
})
onBeforeUnmount(() => {
  activeController?.abort()
})

/* ====== Watchers ====== */
watch([selectedTipo, selectedSeveridad, selectedArea, selectedMarca], () => {
  page.value = 1
  jumpToTop()
  debouncedGetData()
})
watch(page, () => {
  jumpToTop()
  getData()
})

/* ====== Visibilidad (no refrescar en background) ====== */
let shouldRefreshWhenVisible = false
const onVis = () => {
  if (!document.hidden && shouldRefreshWhenVisible) {
    shouldRefreshWhenVisible = false
    getData()
  }
}
document.addEventListener('visibilitychange', onVis)
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVis))

async function getDataGuarded() {
  if (document.hidden) { shouldRefreshWhenVisible = true; return }
  await getData()
}

/* ====== Expose ====== */
defineExpose({
  docsFromRow, docText,
  galleryItemsFrom, onThumbClick, thumbsFrom, extraCount,
  formatDate, vinPath, copyVin
})
</script>

<style lang="scss" scoped>
/* ——— Fuentes corporativas ——— */
.danos-root { font-family: 'DM Sans', system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; }
.card-title { font-family: 'Syne', ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; }

/* ——— Tabla ——— */
.region-revenue-table { ::v-deep(tbody) { tr { border-top: 1px solid var(--va-background-border); } } }

/* ===== Layout de la celda de Daño ===== */
.dano-cell { display: flex; flex-direction: column; gap: 4px; --code-badge-w: 36px; --code-badge-h: 22px; --sev-badge-w: 36px; --sev-badge-h: 22px; }
.dano-title { display: flex; align-items: center; gap: .5rem; }
.dano-name  { font-weight: 700; font-size: .94rem; letter-spacing: .2px; }
.dano-meta  { display: flex; align-items: center; gap: .45rem; font-size: .76rem; color: #6b7280; }

/* Badges de código */
.code-badge.ag-badge{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--code-badge-w);height:var(--code-badge-h);padding:0;line-height:var(--code-badge-h);
  white-space:nowrap;overflow:hidden;font-variant-numeric:tabular-nums;
  font-size:.70rem;font-weight:700;letter-spacing:.3px;border-radius:6px;
  background-color:var(--ag-brand-50,#EEF6FF);color:var(--ag-brand-700,#0f172a);border:1px solid var(--ag-brand-200,#CFE3FF);
}

/* Chip severidad */
.sev-chip{
  display:inline-flex;align-items:center;justify-content:center;
  width:var(--sev-badge-w);height:var(--sev-badge-h);padding:0;line-height:var(--sev-badge-h);
  border-radius:6px;border:1px solid rgba(0,0,0,.08);
  font-weight:800;font-size:.70rem;letter-spacing:.2px;
}
.sev-label{ margin-left:.25rem; }

/* Meta bloques */
.meta-stack{ display:flex; flex-direction:column; gap:4px; }
.meta-line { display:flex; align-items:center; gap:6px; font-size:.78rem; color:#4b5563; }
.meta-icn  { display:inline-flex; align-items:center; justify-content:center; width:18px; opacity:.6; }
.meta-text { line-height:1.1; color:#111827; }
.meta-italic{ font-style:italic; color:#6b7280; }
.mono{ font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono","Courier New", monospace; }

/* Chips varias */
.chip{
  display:inline-flex;align-items:center;justify-content:center;height:22px;padding:0 .5rem;border-radius:6px;
  font-size:.72rem;font-weight:600;letter-spacing:.2px;background:#f6f7fb;border:1px solid rgba(0,0,0,.06);color:#111;
}
.chip-muted{ background:#f3f4f6; color:#374151; border-color:#e5e7eb; }

/* Zonas */
.zones-wrap{ display:flex; flex-wrap:wrap; gap:6px; }
.zone-chip{
  display:inline-flex;align-items:center;justify-content:center;height:22px;padding:0 .5rem;border-radius:999px;
  font-size:.72rem;font-weight:600;background:#f6f7fb;border:1px solid rgba(0,0,0,.06);color:#111; white-space:nowrap;
}

/* Thumbs */
.thumbs { display: flex; align-items: center; gap: 6px; }
.thumb{ width:36px; height:36px; object-fit:cover; border-radius:6px; border:1px solid rgba(0,0,0,.08); cursor:pointer; }
.thumb:hover{ opacity:.9; }
.thumb.more{ display:inline-flex; align-items:center; justify-content:center; background:#EEF6FF; font-size:.72rem; font-weight:700; border: 1px solid rgba(0,0,0,.08); cursor:pointer; }
.thumb-btn{ padding:0; border:0; background:transparent; cursor:pointer; line-height:0; }
.thumb-img{ width:36px; height:36px; object-fit:cover; border-radius:6px; border:1px solid rgba(0,0,0,.08); pointer-events:none; }

/* Unidad */
.unidad-cell { display: flex; flex-direction: column; gap: 4px; min-width: 220px; }
.unidad-top  { display: flex; align-items: center; gap: 6px; }
.modelo { font-size: .82rem; color: #4b5563; text-transform: uppercase; letter-spacing: .3px; }
.unidad-chips { display: flex; gap: 6px; }
.copy-btn { border: 0; background: transparent; cursor: pointer; font-size: 12px; opacity: .7; line-height: 1; }
.copy-btn:hover { opacity: 1; }

/* Paginación */
:deep(.va-pagination__item--active) { background: #0ea5e9; color: #fff !important; border-color: transparent; }
:deep(.va-pagination__item) { transition: background-color .15s ease, color .15s ease, border-color .15s ease; }
:deep(.va-pagination__item:hover) { background: #e5f3fb; }
</style>
