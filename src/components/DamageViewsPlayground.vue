<template>
  <VaCard>
    <VaCardTitle class="flex items-center justify-between">
      <div class="flex items-center gap-2">
        <span class="text-lg font-semibold">Vistas de Daños</span>
        <VaChip size="small" color="primary" outline>items: {{ items.length }}</VaChip>
        <VaChip size="small" color="primary" outline>fotos: {{ photos.length }}</VaChip>
      </div>

      <!-- Filtros de condición comunes a todas -->
      <div class="flex flex-wrap gap-1">
        <VaButton size="small" :color="condFilter === null ? 'primary' : 'secondary'" @click="condFilter = null">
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
      <VaTabs v-model="activeTab" grow class="mb-4">
        <VaTab>Cards</VaTab>
        <VaTab>Maestro–Detalle</VaTab>
        <VaTab>Timeline</VaTab>
        <VaTab>Kanban</VaTab>
        <VaTab>Galería + Drawer</VaTab>
        <VaTab>Acordeón por Área</VaTab>
        <VaTab>Mapa + Lista</VaTab>
        <VaTab>Tabla++</VaTab>
      </VaTabs>

      <VaTabsContent v-model="activeTab">
        <!-- 1) CARDS -->
        <div v-if="activeTab === 0" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <div v-for="(d,i) in filtered" :key="d.id" class="card-damage">
            <header class="flex items-center justify-between mb-2">
              <h4 class="font-semibold text-[15px] leading-tight">{{ dash(d.tipo) }}</h4>
              <VaChip size="small" color="primary" outline>{{ dash(d.condicion) }}</VaChip>
            </header>

            <p class="text-[13px] text-slate-600 mb-2">
              <strong>Área:</strong> {{ dash(d.area) }} •
              <strong>Severidad:</strong> {{ dash(d.severidad) }}
            </p>

            <p class="text-[13px] text-slate-600 mb-2">
              <strong>N° Doc:</strong> {{ dash(d.n_documento) }} •
              <strong>Resp.:</strong> {{ dash(d.responsabilidad) }}
            </p>

            <p v-if="d.descripcion" class="text-[13px] mb-3">{{ d.descripcion }}</p>

            <div class="thumb-strip">
              <a
                v-for="(img, k) in d.imagenes || []"
                :key="img.id || k"
                :href="img.imagen_url || img.imagen?.url"
                target="_blank"
                rel="noopener"
                class="thumb"
                title="Abrir imagen"
              >
                <img :src="getThumb(img)" alt="" loading="lazy" @error="onImgError" />
              </a>
            </div>

            <footer class="mt-2 text-[12px] text-slate-500 flex justify-between">
              <span>{{ dash(d.fecha) }}</span>
              <span v-if="d.zonas?.length">Zonas: {{ d.zonas.join(', ') }}</span>
            </footer>
          </div>
        </div>

        <!-- 2) MAESTRO–DETALLE -->
        <div v-else-if="activeTab === 1" class="grid grid-cols-12 gap-4">
          <div class="col-span-12 lg:col-span-4 h-[460px] overflow-auto rounded border">
            <ul>
              <li
                v-for="d in filtered"
                :key="d.id"
                class="px-3 py-2 border-b cursor-pointer hover:bg-slate-50"
                :class="{'bg-slate-50': d.id===selectedId}"
                @click="selectedId = d.id"
              >
                <div class="text-[13px] font-medium">{{ dash(d.tipo) }}</div>
                <div class="text-[12px] text-slate-600">
                  {{ dash(d.area) }} • {{ dash(d.severidad) }} • {{ dash(d.condicion) }}
                </div>
              </li>
            </ul>
          </div>

          <div class="col-span-12 lg:col-span-8">
            <div v-if="selected" class="p-3 rounded border">
              <div class="flex items-center justify-between mb-2">
                <h4 class="font-semibold">{{ dash(selected.tipo) }}</h4>
                <div class="flex gap-2">
                  <VaChip size="small" color="primary" outline>{{ dash(selected.condicion) }}</VaChip>
                  <VaChip size="small" color="success" outline>{{ dash(selected.severidad) }}</VaChip>
                </div>
              </div>

              <div class="text-[13px] text-slate-700 mb-2">
                <strong>Área:</strong> {{ dash(selected.area) }} •
                <strong>N° Doc:</strong> {{ dash(selected.n_documento) }} •
                <strong>Resp.:</strong> {{ dash(selected.responsabilidad) }}
              </div>

              <div class="thumb-strip mb-2">
                <button
                  v-for="(img, i) in selected.imagenes || []"
                  :key="img.id || i"
                  class="thumb"
                  @click="openLightbox(selected.imagenes!, i)"
                  title="Ver grande"
                >
                  <img :src="getThumb(img)" alt="" loading="lazy" @error="onImgError" />
                </button>
              </div>

              <p class="text-[13px]">{{ dash(selected.descripcion) }}</p>
            </div>

            <div v-else class="text-slate-500">Selecciona un daño en la lista…</div>
          </div>
        </div>

        <!-- 3) TIMELINE -->
        <div v-else-if="activeTab === 2" class="space-y-6">
          <div v-for="(group, key) in groupedByCondDate" :key="key">
            <h4 class="font-semibold mb-2">{{ key }}</h4>
            <ol class="relative border-s border-slate-200 pl-5">
              <li v-for="d in group" :key="d.id" class="mb-5">
                <span class="absolute -start-1.5 mt-1 h-3 w-3 rounded-full bg-slate-400"></span>
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-[13px] font-medium">{{ dash(d.tipo) }}</span>
                  <VaChip size="small" color="success" outline>{{ dash(d.severidad) }}</VaChip>
                  <VaChip size="small" color="primary" outline>{{ dash(d.condicion) }}</VaChip>
                </div>
                <div class="text-[12px] text-slate-600 mb-2">
                  {{ dash(d.fecha) }} • {{ dash(d.area) }} • Doc: {{ dash(d.n_documento) }} • Resp: {{ dash(d.responsabilidad) }}
                </div>
                <div class="thumb-strip">
                  <a
                    v-for="(img, i) in d.imagenes || []"
                    :key="img.id || i"
                    :href="img.imagen_url || img.imagen?.url"
                    target="_blank"
                    rel="noopener"
                    class="thumb"
                  >
                    <img :src="getThumb(img)" alt="" loading="lazy" @error="onImgError" />
                  </a>
                </div>
              </li>
            </ol>
          </div>
        </div>

        <!-- 4) KANBAN -->
        <div v-else-if="activeTab === 3" class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div v-for="col in kanbanCols" :key="col" class="rounded border bg-white">
            <div class="px-3 py-2 border-b font-semibold">{{ col }}</div>
            <div class="p-3 space-y-3 max-h-[520px] overflow-auto">
              <div
                v-for="d in (kanban[col] || [])"
                :key="d.id"
                class="rounded border p-2 hover:bg-slate-50"
              >
                <div class="text-[13px] font-medium">{{ dash(d.tipo) }}</div>
                <div class="text-[12px] text-slate-600 mb-1">
                  {{ dash(d.area) }} • {{ dash(d.severidad) }}
                </div>
                <div class="thumb-strip">
                  <img
                    v-for="(img, i) in (d.imagenes || []).slice(0,2)"
                    :key="img.id || i"
                    :src="getThumb(img)"
                    class="thumb"
                    loading="lazy"
                    @error="onImgError"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 5) GALERÍA + DRAWER -->
        <div v-else-if="activeTab === 4">
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
            <button
              v-for="(d, idx) in filtered"
              :key="d.id"
              type="button"
              class="block w-full aspect-[4/3] rounded border overflow-hidden"
              @click="openLightbox(d.imagenes || [], 0)"
              :title="dash(d.tipo)"
            >
              <img
                :src="getThumb(d.imagenes?.[0])"
                class="w-full h-full object-cover"
                loading="lazy"
                @error="onImgError"
              />
            </button>
          </div>
        </div>

        <!-- 6) ACORDEÓN POR ÁREA -->
        <div v-else-if="activeTab === 5" class="space-y-3">
          <details v-for="(list, area) in groupedByArea" :key="area" class="rounded border">
            <summary class="px-3 py-2 cursor-pointer select-none">
              <span class="font-semibold">{{ area }}</span>
              <span class="text-slate-500 text-[12px]"> ({{ list.length }})</span>
            </summary>
            <div class="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div v-for="d in list" :key="d.id" class="rounded border p-2">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-[13px] font-medium">{{ dash(d.tipo) }}</span>
                  <VaChip size="small" color="primary" outline>{{ dash(d.condicion) }}</VaChip>
                </div>
                <div class="text-[12px] text-slate-600 mb-1">
                  Sev: {{ dash(d.severidad) }} • Doc: {{ dash(d.n_documento) }} • Resp: {{ dash(d.responsabilidad) }}
                </div>
                <div class="thumb-strip">
                  <img
                    v-for="(img, i) in (d.imagenes || []).slice(0,3)"
                    :key="img.id || i"
                    :src="getThumb(img)"
                    class="thumb"
                    loading="lazy"
                    @error="onImgError"
                  />
                </div>
              </div>
            </div>
          </details>
        </div>

        <!-- 7) MAPA + LISTA (simplificado con chips de áreas) -->
        <div v-else-if="activeTab === 6" class="grid grid-cols-12 gap-4">
          <!-- “Mapa” placeholder: chips de piezas -->
          <div class="col-span-12 lg:col-span-4 rounded border p-3">
            <h4 class="font-semibold mb-2">Piezas</h4>
            <div class="flex flex-wrap gap-2">
              <VaButton
                size="small"
                :color="areaFilter === null ? 'primary' : 'secondary'"
                @click="areaFilter = null"
              >
                Todas
              </VaButton>
              <VaButton
                v-for="a in areas"
                :key="a"
                size="small"
                :color="areaFilter === a ? 'primary' : 'secondary'"
                @click="areaFilter = a"
              >
                {{ a }}
              </VaButton>
            </div>

            <p class="text-[12px] text-slate-500 mt-3">
              (Puedes reemplazar estos chips por tu SVG del auto interactivo y disparar el mismo filtro.)
            </p>
          </div>

          <!-- Lista filtrada -->
          <div class="col-span-12 lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div v-for="d in filteredByArea" :key="d.id" class="rounded border p-2">
              <div class="text-[13px] font-medium mb-1">{{ dash(d.tipo) }}</div>
              <div class="text-[12px] text-slate-600 mb-1">
                {{ dash(d.area) }} • {{ dash(d.severidad) }} • {{ dash(d.condicion) }}
              </div>
              <div class="thumb-strip">
                <img
                  v-for="(img, i) in (d.imagenes || []).slice(0,2)"
                  :key="img.id || i"
                  :src="getThumb(img)"
                  class="thumb"
                  loading="lazy"
                  @error="onImgError"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 8) TABLA++ (con tira horizontal) -->
        <div v-else-if="activeTab === 7">
          <VaDataTable
            :items="filtered"
            :columns="tableCols"
            striped
            sticky-header
            class="rounded-2xl shadow-sm"
          >
            <template #cell(tipo)="{ value }">{{ dash(value) }}</template>
            <template #cell(area)="{ value }">{{ dash(value) }}</template>
            <template #cell(severidad)="{ value }">
              <VaChip size="small" color="success" outline>{{ dash(value) }}</VaChip>
            </template>
            <template #cell(condicion)="{ value }">
              <VaChip size="small" color="primary" outline>{{ dash(value) }}</VaChip>
            </template>
            <template #cell(n_documento)="{ value }"><span class="whitespace-nowrap">{{ dash(value) }}</span></template>
            <template #cell(responsabilidad)="{ value }">{{ dash(value) }}</template>
            <template #cell(fecha)="{ value }"><span class="whitespace-nowrap">{{ dash(value) }}</span></template>
            <template #cell(descripcion)="{ value }">{{ dash(value) }}</template>
            <template #cell(zonas)="{ value }">
              {{ Array.isArray(value) && value.length ? value.join(', ') : '-' }}
            </template>

            <template #cell(imagenes)="{ rowData }">
              <div class="thumb-strip-wrap">
                <div class="thumb-strip">
                  <a
                    v-for="(img, i) in (rowData.imagenes || [])"
                    :key="img.id || i"
                    :href="img.imagen_url || img.imagen?.url"
                    target="_blank"
                    rel="noopener"
                    class="thumb"
                  >
                    <img :src="getThumb(img)" alt="" loading="lazy" @error="onImgError" />
                  </a>
                </div>
                <span class="fade fade-left" />
                <span class="fade fade-right" />
              </div>
            </template>
          </VaDataTable>
        </div>
      </VaTabsContent>
    </VaCardContent>
  </VaCard>

  <!-- Lightbox simple reutilizable -->
  <VaModal v-model="lightbox.open" size="auto" hide-default-actions>
    <div class="flex items-center gap-3">
      <VaButton preset="plain" icon="va-arrow-left" @click="prevImg" />
      <img :src="lightbox.items[lightbox.index]" class="max-h-[70vh] max-w-[80vw] object-contain mx-auto" />
      <VaButton preset="plain" icon="va-arrow-right" @click="nextImg" />
    </div>
  </VaModal>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'

type Foto = {
  id: number
  imagen_url?: string | null
  imagen_thumbnail_url?: string | null
  imagen?: { url?: string }
  imagen_thumbnail?: { url?: string }
  tipo?: string | null
  condicion?: { value?: string | null } | null
  create_at?: string | null
}

type Row = {
  id: number
  tipo: string
  area: string
  severidad: string
  condicion: string
  fecha: string | null
  descripcion: string | null
  zonas: string[]
  n_documento: string | null
  responsabilidad: string | null
  imagenes?: Foto[]
}

const props = defineProps<{
  items: Row[]
  photos: Foto[]
}>()

/* Estado */
const activeTab = ref(0)
const condFilter = ref<string|null>(null)
const selectedId = ref<number|null>(null)
const areaFilter = ref<string|null>(null)

/* Helpers */
function dash(v:any){ if(v==null) return '-'; const s=typeof v==='string'?v.trim():String(v); return s===''||s==='null'||s==='undefined'?'-':s }
function getThumb(img?: Foto){ return img?.imagen_thumbnail_url || img?.imagen_thumbnail?.url || img?.imagen_url || img?.imagen?.url || '' }
function onImgError(e: Event){ (e.target as HTMLImageElement).style.display = 'none' }

/* Filtros y agrupadores */
const filtered = computed(() => {
  if (!condFilter.value) return props.items
  const sel = condFilter.value.toLowerCase().trim()
  return props.items.filter(d => (d.condicion || '').toLowerCase().trim() === sel)
})

const condicionesCount = computed(() => {
  const m = new Map<string, number>()
  props.items.forEach(d => {
    const k = (d.condicion || 'Sin condición').trim()
    m.set(k, (m.get(k) || 0) + 1)
  })
  return Array.from(m.entries()).map(([value, count]) => ({ value, count }))
})

const selected = computed(() => filtered.value.find(d => d.id === selectedId.value) || filtered.value[0])

const groupedByCondDate = computed(() => {
  // “CONDICIÓN — YYYY-MM-DD” → lista
  const map = new Map<string, Row[]>()
  for (const d of filtered.value) {
    const groupKey = `${d.condicion || 'Sin condición'} — ${dash((d.fecha||'').split(' ')[0])}`
    const list = map.get(groupKey) || []
    list.push(d)
    map.set(groupKey, list)
  }
  return Object.fromEntries(map)
})

const kanban = computed<Record<string, Row[]>>(() => {
  const m: Record<string, Row[]> = {}
  for (const d of filtered.value) {
    const k = d.condicion || 'Sin condición'
    if (!m[k]) m[k] = []
    m[k].push(d)
  }
  return m
})
const kanbanCols = computed(() => Object.keys(kanban.value))

const groupedByArea = computed<Record<string, Row[]>>(() => {
  const m: Record<string, Row[]> = {}
  for (const d of filtered.value) {
    const k = d.area || 'Sin área'
    if (!m[k]) m[k] = []
    m[k].push(d)
  }
  return m
})
const areas = computed(() => Object.keys(groupedByArea.value))
const filteredByArea = computed(() => {
  if (!areaFilter.value) return filtered.value
  return filtered.value.filter(d => (d.area || '').trim() === areaFilter.value)
})

/* Tabla++ columnas */
const tableCols = [
  { key: 'tipo', label: 'Tipo de daño', sortable: true },
  { key: 'area', label: 'Área', sortable: true },
  { key: 'zonas', label: 'Zonas', width: 160 },
  { key: 'severidad', label: 'Severidad', width: 140 },
  { key: 'condicion', label: 'Condición', width: 120 },
  { key: 'n_documento', label: 'N° Documento', width: 140 },
  { key: 'responsabilidad', label: 'Responsabilidad', width: 160 },
  { key: 'fecha', label: 'Fecha', width: 160 },
  { key: 'descripcion', label: 'Descripción' },
  { key: 'imagenes', label: 'Imágenes', width: 420 },
]

/* Lightbox básico */
const lightbox = reactive({ open: false, items: [] as string[], index: 0 })
function openLightbox(list: Foto[], start = 0){
  lightbox.items = (list || []).map(getThumb).filter(Boolean)
  lightbox.index = start
  lightbox.open = true
}
function prevImg(){ lightbox.index = (lightbox.index - 1 + lightbox.items.length) % lightbox.items.length }
function nextImg(){ lightbox.index = (lightbox.index + 1) % lightbox.items.length }
</script>

<style scoped>
.card-damage{
  @apply rounded border p-3 bg-white;
}

/* strip reutilizable */
.thumb-strip-wrap{ position:relative; max-width:100% }
.thumb-strip{
  display:flex; gap:8px;
  overflow-x:auto; overflow-y:hidden;
  padding-bottom:4px;
  scroll-snap-type:x proximity;
  scrollbar-width:thin;
}
.thumb-strip::-webkit-scrollbar{ height:8px }
.thumb-strip::-webkit-scrollbar-thumb{ background:#cbd5e1; border-radius:999px }
.thumb{
  flex:0 0 auto;
  width:120px; height:80px;
  border-radius:8px; overflow:hidden;
  border:1px solid #e5e7eb;
  scroll-snap-align:start;
  background:#f8fafc;
}
.thumb img{ width:100%; height:100%; object-fit:cover; display:block }
.fade{ position:absolute; top:0; bottom:0; width:18px; pointer-events:none }
.fade-left{ left:0; background:linear-gradient(to right, rgba(255,255,255,1), rgba(255,255,255,0)) }
.fade-right{ right:0; background:linear-gradient(to left, rgba(255,255,255,1), rgba(255,255,255,0)) }

/* Evita recortes dentro de celdas de tabla */
:global(.va-data-table__td){ overflow:visible }
</style>
