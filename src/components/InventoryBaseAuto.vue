<template>
  <VaCard>
    <VaCardTitle>Inventario base</VaCardTitle>

    <VaCardContent>
      <!-- Errores -->
      <VaAlert v-if="error" color="danger" class="mb-3">{{ error }}</VaAlert>

      <!-- Loading -->
      <div v-if="loading">
        <VaSkeleton class="h-6 mb-2" />
        <VaSkeleton class="h-6 mb-2" />
        <VaSkeleton class="h-40" />
      </div>

      <!-- Sin match general -->
      <div v-else-if="!data" class="text-sm text-slate-600">
        No se encontró inventario base para este modelo/versión en el buque indicado.
      </div>

      <!-- Con data -->
      <div v-else>
        <!-- Si NO hay inventario -->
        <div v-if="!hasInventory" class="text-sm text-slate-600">
          No cuenta con inventario base.
        </div>

        <!-- Contenido (>0) -->
        <section v-else class="space-y-4">
          <div>

            <div v-if="rows.length === 0" class="text-sm text-slate-500">
              No hay ítems con cantidad &gt; 0.
            </div>

            <div v-else class="ibd-grid">
              <div v-for="r in rows" :key="r.key" class="metric">
                <div class="m-label" :title="r.label">{{ r.label }}</div>
                <div class="m-badge">{{ r.value }}</div>
              </div>
            </div>
          </div>

          <!-- OTROS -->
          <div v-if="otrosText" class="otros">
            <div class="otros-title">Otros</div>
            <div class="otros-text">{{ otrosText }}</div>
          </div>
        </section>
      </div>
    </VaCardContent>
  </VaCard>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import axios from 'axios'
import { getToken } from '@/services/auth'

const emit = defineEmits<{
  (e: 'loaded', payload: any): void
}>()

/** Props: resuelve el inventario base usando buque + modelo + versión */
const props = defineProps<{
  buqueId: number | string | null | undefined,
  modelo: string | null | undefined,
  version: string | null | undefined
}>()

/* === API === */
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'https://www.aygajustadores.com/api/v1'
const URL_INDEX = `${API_BASE}/autos/inventarios-base/`
const URL_ONE = (id: number | string) => `${API_BASE}/autos/inventarios-base/${id}/`

/* === State === */
const loading = ref(false)
const error   = ref<string | null>(null)
const data    = ref<any>(null)

/* === Derivados === */
const hasInventory = computed(() => !!data.value?.inventario && typeof data.value.inventario === 'object')

/* Pretty labels */
function prettyLabel(k: string){
  if (k === 'id') return 'ID'
  return k.toLowerCase().replace(/_/g,' ').replace(/\b\w/g, m => m.toUpperCase())
}

const rowsAll = computed(() => {
  const inv = data.value?.inventario
  if (!inv || typeof inv !== 'object') return []
  const out: Array<{ key:string; label:string; value:number|string }> = []
  for (const [k, v] of Object.entries(inv)) {
    if (k === 'id') continue
    if (k === 'OTROS') continue
    if (typeof v === 'number' || typeof v === 'string') {
      const val = Number.isFinite(+v) ? Number(v) : String(v)
      out.push({ key:k, label: prettyLabel(k), value: val })
    }
  }
  // Orden: >0 primero; dentro, alfabético
  out.sort((a, b) => {
    const aNum = typeof a.value === 'number' ? a.value : 0
    const bNum = typeof b.value === 'number' ? b.value : 0
    if ((aNum === 0) !== (bNum === 0)) return aNum === 0 ? 1 : -1
    if (aNum !== 0 && bNum !== 0) return a.label.localeCompare(b.label)
    return a.label.localeCompare(b.label)
  })
  return out
})
const rows = computed(() => rowsAll.value.filter(r => (typeof r.value === 'number' ? r.value : 0) > 0))

const otrosText = computed(() => {
  const inv = data.value?.inventario
  if (!inv) return ''
  const v = inv.OTROS
  return typeof v === 'string' && v.trim() ? v.trim() : ''
})

/* Normalización y matching */
function norm(s: any){
  return String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase()
    .replace(/[^a-z0-9\s./-]/g,'')
    .replace(/\s+/g,' ')
    .trim()
}
function eq(a:any,b:any){ return norm(a) === norm(b) }
function softEq(a:any,b:any){
  const A = norm(a), B = norm(b)
  return A === B || A.includes(B) || B.includes(A)
}

/* Fetch index con filtro por buque (si lo soporta); si no, fallback */
async function fetchIndexByBuque(buqueId: number|string){
  const token = await getToken()
  const headers = { Authorization: `Bearer ${token}` }

  let url = URL_INDEX
  let params: any = { limit: 50, offset: 0, nave_descarga_id: buqueId }
  const all: any[] = []

  try {
    for (let guard=0; guard<30; guard++){
      const resp = await axios.get(url, { headers, params })
      const results = Array.isArray(resp.data?.results) ? resp.data.results : []
      all.push(...results)
      if (!resp.data?.next) break
      url = resp.data.next; params = {}
    }
    return all
  } catch {
    // fallback sin filtro server
    let fUrl = URL_INDEX, fParams:any = { limit: 100, offset: 0 }
    for (let guard=0; guard<30; guard++){
      const resp = await axios.get(fUrl, { headers, params: fParams })
      const results = Array.isArray(resp.data?.results) ? resp.data.results : []
      all.push(...results)
      if (!resp.data?.next) break
      fUrl = resp.data.next; fParams = {}
    }
    return all
  }
}

function findInfoUnidadId(dataset:any[], buqueId:number|string, modelo:string|undefined|null, version:string|undefined|null){
  const bId = Number(buqueId)
  const nModelo = norm(modelo), nVersion = norm(version)

  const bloques = dataset.filter(r => Number(r?.nave_descarga_id) === bId)
  const scan = bloques.length ? bloques : dataset

  for (const bloque of scan){
    const modelos = Array.isArray(bloque?.modelos) ? bloque.modelos : []
    for (const m of modelos){
      if (eq(m?.modelo, nModelo) || softEq(m?.modelo, nModelo)){
        for (const v of (m?.versiones || [])){
          if (eq(v?.version, nVersion) || softEq(v?.version, nVersion)){
            return v?.informacion_unidad_id
          }
        }
      }
    }
  }
  return null
}

async function fetchDetail(infoUnidadId:number|string){
  const token = await getToken()
  const headers = { Authorization: `Bearer ${token}` }
  const resp = await axios.get(URL_ONE(infoUnidadId), { headers })
  return resp.data
}

/* Orquestación */
async function resolveAndFetch(){
  error.value = null
  data.value = null
  if (!props.buqueId || !props.modelo || !props.version) {
    error.value = 'Faltan datos: buque, modelo o versión.'
    return
  }

  loading.value = true
  try {
    const indexData = await fetchIndexByBuque(props.buqueId)
    const infoUnidadId = findInfoUnidadId(indexData, props.buqueId, props.modelo, props.version)
    if (!infoUnidadId) {
      data.value = null
      return
    }
    const detail = await fetchDetail(infoUnidadId)
    data.value = detail || null
  } catch (e:any){
    error.value = e?.response?.status
      ? `Error ${e.response.status}: ${e.response.statusText || 'al cargar inventario base'}`
      : (e?.message || 'Error al cargar inventario base')
  } finally {
    loading.value = false
  }
}

watch(() => [props.buqueId, props.modelo, props.version], resolveAndFetch, { immediate: true })
onMounted(resolveAndFetch)
</script>

<style scoped>
/* Grid compacto */
.ibd-grid{
  display:grid;
  grid-template-columns: repeat(2, minmax(0,1fr));
  gap:8px;
}
@media (min-width: 640px){ .ibd-grid{ grid-template-columns: repeat(3, minmax(0,1fr)) } }
@media (min-width: 1024px){ .ibd-grid{ grid-template-columns: repeat(5, minmax(0,1fr)) } }

.metric{
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  border:1px solid #e5e7eb; background:#fff; border-radius:10px; padding:8px 10px
}
.m-label{
  font-size:.875rem; color:#0f172a; font-weight:550;
  overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}
.m-badge{
  min-width:30px; height:30px; border-radius:999px;
  display:flex; align-items:center; justify-content:center;
  font-weight:700; color:#111827; background:#eef2ff; border:1px solid #c7d2fe;
}

/* OTROS */
.otros{
  border:1px solid #e5e7eb; border-radius:10px; background:#fff; padding:10px 12px
}
.otros-title{ font-weight:600; margin-bottom:4px; color:#0f172a }
.otros-text{ font-size:.9375rem; color:#334155 }
</style>
