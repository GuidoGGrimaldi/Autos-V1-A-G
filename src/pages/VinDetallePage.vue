<template>
  <div class="p-6 space-y-6">
    <!-- ===== Resumen del VIN ===== -->
    <VaButton
      color="primary"
      icon="picture_as_pdf"
      :loading="generatingPdf"
      :disabled="!isPdfReady"
      @click="exportVinPdf"
    >
      Descargar PDF
    </VaButton>
    <VaCard>
      <VaCardTitle class="text-xl font-bold">DETALLE DE VIN</VaCardTitle>
      <VaCardContent>
        <VaAlert v-if="errorResumen" color="danger" class="mb-4">{{ errorResumen }}</VaAlert>
        <!-- Loading -->
        <div v-if="loadingResumen">
          <VaSkeleton class="h-6 mb-2" />
          <VaSkeleton class="h-6 mb-2" />
          <VaSkeleton class="h-40" />
        </div>
        <!-- Not found -->
        <div v-else-if="!info" class="text-sm text-gray-600">
          No se encontró información para este VIN.
        </div>

        <!-- Grid 4 cols -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- VIN (Serie) -->
          <VaCard class="p-4 border-l-4" style="border-color:#004D6B">
            <div class="kpi-label" style="color:#004D6B">
              VIN <span v-if="info?.serie" class="kpi-sub">(Serie)</span>
            </div>
            <div class="kpi-value">{{ info?.vin || vin }}</div>
            <div v-if="info?.serie" class="kpi-sub">Serie: {{ info.serie }}</div>
          </VaCard>

          <!-- Marca (logo + texto) -->
          <VaCard class="p-4 border-l-4" style="border-color:#004D6B">
            <div class="kpi-label" style="color:#004D6B">Marca</div>
            <div class="flex items-center gap-2 mt-1">
              <img
                v-if="marcaLogoUrl"
                :src="marcaLogoUrl!"
                alt="Logo Marca"
                class="w-6 h-6 object-contain"
              />
              <div class="kpi-value">{{ marcaTexto || '—' }}</div>
            </div>
          </VaCard>

          <!-- Modelo (Versión) -->
          <VaCard class="p-4 border-l-4" style="border-color:#004D6B">
            <div class="kpi-label" style="color:#004D6B">Modelo (Versión)</div>
            <div class="kpi-value">{{ modeloVersionTexto }}</div>
          </VaCard>

          <!-- Color -->
          <VaCard class="p-4 border-l-4" style="border-color:#001C26">
            <div class="kpi-label" style="color:#001C26">Color</div>
            <div class="flex items-center gap-2 mt-1">
              <span class="inline-block w-5 h-5 rounded border border-gray-500" :class="backgroundColorBox(colorTexto)"></span>
              <div class="kpi-value">{{ colorTexto || '—' }}</div>
            </div>
          </VaCard>

          <!-- BL -->
          <VaCard class="p-4 border-l-4" style="border-color:#001C26">
            <div class="kpi-label" style="color:#001C26">BL</div>
            <div class="kpi-value">{{ getCampo(info?.bl) }}</div>
          </VaCard>

          <!-- Nave Embarque -->
          <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
            <div class="kpi-label" style="color:#5A7C85">Nave de Embarque</div>
            <div class="kpi-value truncate">{{ naveEmbarqueConViaje }}</div>
          </VaCard>

          <!-- Nave Descarga -->
          <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
            <div class="kpi-label" style="color:#5A7C85">Nave de Descarga</div>
            <div class="kpi-value truncate">{{ naveDescargaDisplay }}</div>
          </VaCard>

          <!-- Fecha Atraque -->
          <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
            <div class="kpi-label" style="color:#5A7C85">Fecha de Atraque</div>
            <div class="kpi-value">{{ fechaAtraqueFmt }}</div>
          </VaCard>

          <!-- Origen -->
          <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
            <div class="kpi-label" style="color:#5A7C85">Origen</div>
            <div class="flex items-center gap-2 mt-1">
              <img
                v-if="origenFlagUrl"
                :src="origenFlagUrl!"
                class="w-5 h-4 border border-gray-300 rounded-sm"
                alt="bandera"
              />
              <div class="kpi-value">{{ origenDisplay }}</div>
            </div>
          </VaCard>

          <!-- Agente de Aduanas -->
          <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
            <div class="kpi-label" style="color:#5A7C85">Agente de Aduanas</div>
            <div class="kpi-value">{{ agenteAduanasDisplay }}</div>
          </VaCard>

          <!-- Destinatario -->
          <VaCard class="p-4 border-l-4" style="border-color:#008B8B">
            <div class="kpi-label" style="color:#008B8B">Destinatario</div>
            <div class="kpi-value truncate">{{ destinatarioNombre || '—' }}</div>
          </VaCard>

          <!-- Almacén -->
          <VaCard class="p-4 border-l-4" style="border-color:#008B8B">
            <div class="kpi-label" style="color:#008B8B">Puerto de Recepción</div>
            <div class="kpi-value">{{ almacenRecepcion || '—' }}</div>
          </VaCard>
        </div>
      </VaCardContent>
    </VaCard>

    <!-- ===== Fotos de presentación ===== -->
<!-- ===== Fotos de presentación ===== -->
<VaCard v-if="fotosPresentacion.length">
  <VaCardTitle class="flex items-center justify-between">
    <span>Fotos de presentación</span>
  </VaCardTitle>

  <VaCardContent>
    <!-- Botones por condición (PUERTO, PDI, etc.) -->
    <div class="flex flex-wrap gap-2 mb-4">
      <VaButton
        size="small"
        :color="condicionFotos === null ? 'primary' : 'secondary'"
        @click="condicionFotos = null"
      >
        Todos ({{ fotosPresentacion.length }})
      </VaButton>

      <VaButton
        v-for="c in condicionesFotos"
        :key="c.value"
        size="small"
        :color="condicionFotos === c.value ? 'primary' : 'secondary'"
        @click="condicionFotos = c.value"
      >
        {{ c.value }} ({{ c.count }})
      </VaButton>
    </div>

    <!-- Carrusel (SmartGallery) -->
    <SmartGallery
      :items="presentItems"
      :showChipThumb="true"     
      :showChipViewer="true"    
      :hideThumbStamp="true"   
      :hideViewerStamp="false"  
      class="sg sg-present"
    />
  </VaCardContent>
</VaCard>


    <!-- ===== Daños — Timeline ===== -->
    <DamageTimeline :items="rows" />
        <InventoryBaseAuto
          class="mt-6"
          :buqueId="embarque?.nave_descarga?.id || embarque?.nave_descarga_id"
          :modelo="detalleVin?.informacion_unidad?.modelo"
          :version="detalleVin?.informacion_unidad?.version"
          @loaded="onInvLoaded"           
        />
  </div>
</template>

<script setup lang="ts">
/* ====================== Imports ====================== */
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { getToken } from '@/services/auth'
import { fetchEmbarqueById } from '@/services/embarques'
import DamageTimeline from '@/components/DamageTimeline.vue'
import SmartGallery from '@/components/SmartGallery.vue'
import InventoryBaseAuto from '@/components/InventoryBaseAuto.vue'
import { generateVinPdfFromVin } from '@/services/usePdfVinReport'

/* ====================== Tipos ====================== */
const inventarioBase = ref<{ items: any[]; otros: string | null } | null>(null)

function normalizeInvBasePayload(raw: any) {
  if (!raw) return null

  // 1) Si es array directo
  if (Array.isArray(raw)) {
    const items = raw
      .map((it: any) => {
        if (!it) return null
        if (typeof it === 'string') return { nombre: it, cantidad: null }
        if (Array.isArray(it)) return { nombre: String(it[0] ?? ''), cantidad: Number(it[1] ?? null) }
        return it // objeto { nombre/cantidad } u otro shape
      })
      .filter(Boolean)
    return { items, otros: null }
  }

  // 2) Si viene como { items } o { detalle|detalles }
  const itemsSrc = raw.items ?? raw.detalle ?? raw.detalles ?? null
  if (Array.isArray(itemsSrc)) {
    const items = itemsSrc.map((it: any) => {
      if (!it) return null
      if (typeof it === 'string') return { nombre: it, cantidad: null }
      if (Array.isArray(it)) return { nombre: String(it[0] ?? ''), cantidad: Number(it[1] ?? null) }
      return it
    }).filter(Boolean)
    const otros =
      raw.otros ??
      raw.observaciones ??
      raw.Observaciones ??
      raw.comentario ??
      raw.notas ??
      null
    return { items, otros }
  }

  // 3) Si es objeto/“mapa”: { "Antena": 1, "Copas…": 4, otros: "..." }
  if (typeof raw === 'object') {
    const omit = new Set(['otros', 'observaciones', 'Observaciones', 'comentario', 'notas', '__typename'])
    const items: any[] = []
    for (const k of Object.keys(raw)) {
      if (omit.has(k)) continue
      const v = (raw as any)[k]
      const cantidad = typeof v === 'number' ? v : (v?.cantidad ?? v?.qty ?? null)
      items.push({ nombre: k, cantidad })
    }
    const otros =
      raw.otros ??
      raw.observaciones ??
      raw.Observaciones ??
      raw.comentario ??
      raw.notas ??
      null
    if (items.length || otros) return { items, otros }
  }

  return null
}
const inventarioBaseFromChild = ref<any | null>(null)
function onInvLoaded(payload: any) {
  // puede ser un objeto-mapa { ANTENA:1, ..., OTROS:"..." }
  inventarioBaseFromChild.value = payload
}


type RegistroVin = {
  vin: string
  serie?: string | null
  modelo?: any
  marca?: any
  color?: string | null
  nave_descarga?: string | null
  bl?: string | null
  version?: string | null
  embarque_id?: number | null
  [k: string]: any
}
type FotoPresentacion = {
  id: number
  tipo?: string | null
  n_documento?: string | null
  condicion?: { id?: number; value?: string | null } | null
  imagen_url?: string | null
  imagen_thumbnail_url?: string | null
  create_at?: string | null
  create_by?: string | null
}
type DanoApi = {
  id: number
  tipo_dano?: { id: number; esp?: string; eng?: string } | string
  area_dano?: { id: number; esp?: string; eng?: string } | string
  severidad?: { id: number; esp?: string; eng?: string } | string
  condicion?: { id: number; value?: string } | string | null
  descripcion?: string | null
  relevate?: boolean
  responsabilidad?: any
  n_documento?: any
  create_at?: string | null
  create_by?: string | null
  verificado_bool?: boolean
  verificado?: any
  zonas?: Array<string | number | { id?: number; esp?: string; eng?: string; value?: string; name?: string }>
  imagenes?: Array<{ id: number; imagen_url?: string; imagen_thumbnail_url?: string; imagen?: { url?: string }; imagen_thumbnail?: { url?: string } }>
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
  imagenes: DanoApi['imagenes']
}

/* ====================== Router & API ====================== */
const route = useRoute()
const router = useRouter()
const vinParam = String(route.params.vin || '').trim().toUpperCase()

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'https://www.aygajustadores.com/api/v1'
const URL_RG = `${API_BASE}/autos/registro-general/`
const URL_RG_DETAIL = (v: string) => `${URL_RG}${encodeURIComponent(v)}/`
const URL_DANOS = `${API_BASE}/autos/danos/`

/* ====================== Estado base ====================== */
const loadingResumen = ref(false)
const errorResumen = ref<string | null>(null)
const info = ref<RegistroVin | null>(null)
const detalleVin = ref<any>(null)
const embarque = ref<any>(null)

const loadingDanios = ref(false)
const errorDanios = ref<string | null>(null)
const rows = ref<Row[]>([])

/* ====================== PDF (usa tu data real) ====================== */
const generatingPdf = ref(false)
/** Toma el VIN que ya cargas en la página: primero detalle, si no, el resumen */
const vinForPdf = computed(() => detalleVin.value || info.value)
const isPdfReady = computed(() => !!vinForPdf.value && !loadingResumen.value && !generatingPdf.value)

async function exportVinPdf() {
  if (!vinForPdf.value) return
  generatingPdf.value = true
  try {
      await generateVinPdfFromVin({
        vin: vinForPdf.value,
        embarque: embarque.value,
        includePhotos: false,
        maxPhotos: 0,
        filename: `${vinParam}.pdf`,
        mode: 'download',
        inventarioBase: inventarioBaseForPdf.value, // ← ahora sí entra
      })
  } finally {
    generatingPdf.value = false
  }
}
/* ====================== Helpers UI ====================== */
function getCampo(value: any): string {
  if (value == null) return '—'
  if (typeof value === 'string') return value
  if (typeof value === 'object') return value.marca ?? value.nombre ?? value.name ?? value.modelo ?? value.value ?? '—'
  return String(value)
}
function backgroundColorBox(color: any) {
  const lower = String(color || '').toLowerCase()
  if (lower.includes('rojo')) return 'bg-red-600'
  if (lower.includes('blanco')) return 'bg-gray-200'
  if (lower.includes('negro')) return 'bg-black'
  if (lower.includes('azul')) return 'bg-blue-600'
  if (lower.includes('gris')) return 'bg-gray-500'
  if (lower.includes('plata')) return 'bg-gray-400'
  if (lower.includes('verde')) return 'bg-green-600'
  if (lower.includes('amarillo')) return 'bg-yellow-500'
  if (lower.includes('marron') || lower.includes('café')) return 'bg-yellow-900'
  if (lower.includes('naranja')) return 'bg-orange-500'
  if (lower.includes('beige')) return 'bg-yellow-300'
  if (lower.includes('vino')) return 'bg-rose-800'
  if (lower.includes('dorado')) return 'bg-yellow-600'
  if (lower.includes('celeste')) return 'bg-sky-400'
  if (lower.includes('turquesa')) return 'bg-cyan-400'
  if (lower.includes('glaciar')) return 'bg-gray-100'
  return 'bg-gray-400'
}
function getMarcaLogoUrl(marca?: string | null): string | null {
  if (!marca) return null
  const normalized = marca.trim().toLowerCase().replace(/\s+/g, '-')
  return `/assets/marcas-logos/${normalized}.svg`
}

/* ====================== Helpers lookup ====================== */
function getPath(obj: any, path: string) {
  return path.split('.').reduce((o, k) => {
    if (o == null) return undefined
    const idx = Number.isInteger(+k) ? Number(k) : k
    // @ts-ignore
    return o[idx]
  }, obj)
}
function firstOf(root: any, paths: string[]) {
  for (const p of paths) {
    const v = getPath(root, p)
    if (v !== undefined && v !== null && (typeof v !== 'string' || v.trim() !== '')) return v
  }
  return null
}
function toText(v: any): string {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return toText(v[0])
  if (typeof v === 'object') return (v.razon_social ?? v['razón_social'] ?? v.nombre ?? v.name ?? v.value ?? v.marca ?? v.agente ?? v.agencia ?? '')
  return String(v)
}

/* ====================== Derivados VIN (marca/color/modelo) ====================== */
const marcaTexto = computed(() => {
  const root = { info: info.value ?? {}, detalle: detalleVin.value ?? {} }
  const raw = firstOf(root, ['info.marca', 'detalle.informacion_unidad.marca.marca'])
  return toText(raw) || null
})
const marcaLogoUrl = computed(() => getMarcaLogoUrl(marcaTexto.value || undefined))
const colorTexto = computed(() => {
  const root = { info: info.value ?? {}, detalle: detalleVin.value ?? {} }
  const raw = firstOf(root, ['info.color', 'detalle.color'])
  return toText(raw) || '—'
})
const modeloVersionTexto = computed(() => {
  const root = { info: info.value ?? {}, detalle: detalleVin.value ?? {} }
  const modelo = toText(firstOf(root, ['info.modelo', 'detalle.informacion_unidad.modelo'])) || ''
  const version = toText(firstOf(root, ['info.version', 'detalle.informacion_unidad.version'])) || ''
  return modelo ? (version ? `${modelo} (${version})` : modelo) : (version ? `(${version})` : '—'
  )
})

/* ====================== Embarque derivados ====================== */
const origenPaisNombre = computed<string | null>(() => {
  return embarque.value?.origen?.origen?.origen
      ?? (typeof embarque.value?.origen?.origen === 'string' ? embarque.value?.origen?.origen : null)
      ?? (embarque.value as any)?.origen_pais
      ?? null
})
const origenPaisAbrev = computed<string | null>(() => {
  return embarque.value?.origen?.origen?.abrev
      ?? embarque.value?.origen?.abrev
      ?? (embarque.value as any)?.origen_abrev
      ?? null
})
const origenPuertoNombre = computed<string | null>(() => {
  return embarque.value?.origen?.puerto
      ?? (embarque.value as any)?.puerto
      ?? null
})
const origenDisplay = computed(() => `${origenPuertoNombre.value || '—'} — ${origenPaisNombre.value || '—'}`)
const origenFlagUrl = computed<string | null>(() => (origenPaisAbrev.value ? getFlagUrl(origenPaisAbrev.value) : null))
function getFlagUrl(abrev: string | undefined): string | null {
  if (!abrev) return null
  const map: Record<string, string> = {
    ARG:'ar', BRA:'br', CHN:'cn', JPN:'jp', THA:'th', IND:'in', USA:'us', PER:'pe', PE:'pe',
    ECU:'ec', MEX:'mx', PAN:'pa', COL:'co', ESP:'es', GBR:'gb', UK:'gb', SWE:'se', NOR:'no',
    DEU:'de', ITA:'it', IT:'it', FIN:'fi', BD:'bd', UY:'uy', VNM:'vn', VN:'vn', CHL:'cl',
    CAN:'ca', AUS:'au', BEL:'be', MAR:'ma', MO:'ma', RUS:'ru', KOR:'kr', MEXICO:'mx', JAPAN:'jp', BN:'bn',
  }
  const code = map[abrev.trim().toUpperCase()]
  return code ? `https://flagcdn.com/w40/${code}.png` : null
}
const destinatarioNombre = computed<string | null>(() => embarque.value?.destinatario?.destinatario ?? null)
const almacenRecepcion = computed<string | null>(() => embarque.value?.zona_recepcion?.value ?? null)
const naveEmbarqueConViaje = computed((): string => {
  const nombre = (embarque.value?.nombre_embarque || '').trim()
  const viaje = embarque.value?.n_viaje
  if (nombre && viaje) return `${nombre} V. ${viaje}`
  if (nombre) return nombre
  if (viaje) return `V. ${viaje}`
  return '—'
})
const naveDescargaDisplay = computed(() => {
  const root = { info: info.value ?? {}, detalle: detalleVin.value ?? {}, embarque: embarque.value ?? {} }
  const raw = firstOf(root, ['info.nave_descarga','detalle.nave_descarga','embarque.nave_descarga.nombre_buque','embarque.nave_descarga.nombre','embarque.nombre_descarga'])
  const txt = toText(raw)
  return txt || '—'
})

/* ====================== Fecha de Atraque & Agente ====================== */
function fmtFecha(raw: any): string {
  if (!raw) return '—'
  const d1 = new Date(raw)
  if (!isNaN(d1.getTime())) return d1.toLocaleDateString('es-PE', { day:'2-digit', month:'2-digit', year:'numeric' })
  const mIso = String(raw).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (mIso) {
    const dt = new Date(+mIso[1], +mIso[2]-1, +mIso[3])
    return isNaN(dt.getTime()) ? String(raw) : dt.toLocaleDateString('es-PE', { day:'2-digit', month:'2-digit', year:'numeric' })
  }
  return String(raw)
}
const fechaAtraqueFmt = computed(() => {
  const raw = firstOf({ embarque: embarque.value ?? {} }, [
    'embarque.nave_descarga.fecha_atraque','embarque.fecha_atraque','embarque.arribo.fecha_atraque','embarque.arribo.atraque','embarque.etb','embarque.eta','embarque.fecha_arribo','embarque.arribo.fecha','embarque.fecha',
  ])
  return fmtFecha(raw)
})
const agenteAduanasDisplay = computed(() => {
  const raw = firstOf({ embarque: embarque.value ?? {}, detalle: detalleVin.value ?? {}, info: info.value ?? {} },
    ['embarque.agente.empresa.razon_social','info.agente_aduanas','detalle.agente_aduanas']
  )
  const txt = toText(raw)
  return txt || '—'
})

/* ====================== Fotos de presentación ====================== */
const fotosPresentacion = computed<FotoPresentacion[]>(() => (detalleVin.value?.fotos_presentacion || []) as FotoPresentacion[])
const condicionFotos = ref<string | null>(null)
const condicionesFotos = computed(() => {
  const map = new Map<string, number>()
  for (const f of fotosPresentacion.value) {
    const key = (f?.condicion?.value || 'Sin condición').trim()
    map.set(key, (map.get(key) || 0) + 1)
  }
  return Array.from(map.entries()).map(([value, count]) => ({ value, count }))
})
const fotosFiltradas = computed(() => {
  const sel = condicionFotos.value
  if (!sel) return fotosPresentacion.value
  return fotosPresentacion.value.filter(f => (f?.condicion?.value || '').trim() === sel)
})
const presentItems = computed(() =>
  fotosFiltradas.value.map(f => {
    const tipo = (f.tipo || '').toString().trim()
    const cond = (f.condicion?.value || '').toString().trim()
    const chip = [tipo, cond].filter(Boolean).join(' - ')
    return {
      src:   f.imagen_url || '',
      thumb: f.imagen_thumbnail_url || f.imagen_url || '',
      time:  f.create_at || null,
      tag:   chip || null,
      cond:  cond || null,
      alt:   chip,
    }
  })
)

const inventarioBaseForPdf = computed(() =>
  inventarioBaseFromChild.value
  ?? detalleVin.value?.inventario_base
  ?? detalleVin.value?.inventario?.inventario   // por si cambia el shape
  ?? null
)


/* ====================== Daños ====================== */
function normDoc(v: any): string | null {
  if (v == null) return null
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (Array.isArray(v)) return v.map(normDoc).filter(Boolean).join(', ')
  if (typeof v === 'object') {
    const keys = ['n_documento','numero','num','documento','code','value','name','descripcion','id']
    for (const k of keys) {
      const val = (v as any)[k]
      if (val != null && String(val).trim() !== '') return String(val)
    }
  }
  return null
}
function normResp(v: any): string | null {
  if (v == null) return null
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (typeof v === 'object') return (v.esp ?? v.eng ?? v.value ?? v.nombre ?? v.name ?? (v.id != null ? String(v.id) : null)) || null
  return null
}
function mapRow(r: DanoApi): Row {
  const toZ = (z: any) => {
    if (z == null) return ''
    if (typeof z === 'string') return z
    if (typeof z === 'number') return `Z${z}`
    const v = z.value ?? z.esp ?? z.eng ?? z.name ?? z.id
    return typeof v === 'number' ? `Z${v}` : String(v ?? '')
  }
  const tipo = typeof r.tipo_dano === 'string' ? r.tipo_dano : (r.tipo_dano?.esp ?? '—')
  const area = typeof r.area_dano === 'string' ? r.area_dano : (r.area_dano?.esp ?? '—')
  const sev  = typeof r.severidad === 'string' ? r.severidad : (r.severidad?.esp ?? '—')
  const cond = typeof r.condicion === 'string' ? r.condicion : (r.condicion?.value ?? '—')
  const zonas = Array.isArray(r.zonas) ? r.zonas.map(toZ).filter(Boolean) : []
  return {
    id: Number(r.id),
    tipo,
    area,
    severidad: sev,
    condicion: cond,
    fecha: r.create_at ?? null,
    descripcion: r.descripcion ?? null,
    zonas,
    n_documento: normDoc(r.n_documento),
    responsabilidad: normResp(r.responsabilidad),
    imagenes: r.imagenes ?? [],
  }
}

/* ====================== Carga de datos ====================== */
async function loadResumen() {
  loadingResumen.value = true
  errorResumen.value = null
  info.value = null
  try {
    const token = await getToken()
    const headers = { Authorization: `Bearer ${token}` }
    const vinQ = vinParam

    // 1) Detalle directo (para fotos_presentacion y daños)
    const det = await axios.get(URL_RG_DETAIL(vinQ), { headers })
    detalleVin.value = det.data || null

    // 2) Info “resumen” (compat)
    let rg = await axios.get(URL_RG, { params: { vin: vinQ, limit: 50 }, headers })
    let results = Array.isArray(rg.data?.results) ? rg.data.results : []
    let exact = results.find((r: any) => String(r?.vin ?? r?.VIN ?? '').trim().toUpperCase() === vinQ)
    if (!exact) {
      rg = await axios.get(URL_RG, { params: { search: vinQ, limit: 50 }, headers })
      results = Array.isArray(rg.data?.results) ? rg.data.results : []
      exact = results.find((r: any) => String(r?.vin ?? r?.VIN ?? '').trim().toUpperCase() === vinQ)
    }
    info.value = (exact ?? detalleVin.value ?? null) as RegistroVin | null

    // 3) Embarque
    if (info.value?.embarque_id) {
      embarque.value = await fetchEmbarqueById(info.value.embarque_id)
    }

    // 4) Daños
    if (!setDaniosFromDetalle()) {
      await loadDaniosNoPaging()
    }
  } catch (e: any) {
    errorResumen.value = e?.response?.status
      ? `Error ${e.response.status}: ${e.response.statusText || 'al cargar resumen'}`
      : (e?.message || 'Error al cargar resumen del VIN')
  } finally {
    loadingResumen.value = false
  }
}
function setDaniosFromDetalle(): boolean {
  const list: DanoApi[] = detalleVin.value?.danos || detalleVin.value?.danios || []
  if (Array.isArray(list) && list.length) {
    rows.value = list.map(mapRow).sort((a, b) => parseDateTime(b.fecha) - parseDateTime(a.fecha))
    return true
  }
  return false
}
function parseDateTime(raw?: string | null): number {
  if (!raw) return 0
  const m = String(raw).match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?$/)
  if (m) {
    const [, dd, mm, yyyy, HH = '00', MM = '00'] = m
    return new Date(+yyyy, +mm - 1, +dd, +HH, +MM).getTime()
  }
  const t = Date.parse(raw)
  return isNaN(t) ? 0 : t
}
/** Llamada a /autos/danos/ sin paginación (límite alto) */
async function loadDaniosNoPaging() {
  loadingDanios.value = true
  errorDanios.value = null
  try {
    const token = await getToken()
    const headers = { Authorization: `Bearer ${token}` }
    const vinQ = vinParam

    const resp = await axios.get(URL_DANOS, {
      params: { vin: vinQ, search: vinQ, limit: 1000, offset: 0 },
      headers,
    })

    const raw: DanoApi[] = Array.isArray(resp.data?.results) ? resp.data.results : []
    const narrowed = raw.filter((r: any) => {
      const rv = String(r?.vin ?? r?.VIN ?? r?.registro?.vin ?? r?.vehiculo?.vin ?? '').trim().toUpperCase()
      return rv ? rv === vinQ : true
    })
    rows.value = narrowed.map(mapRow).sort((a, b) => parseDateTime(b.fecha) - parseDateTime(a.fecha))
  } catch (e: any) {
    errorDanios.value = e?.response?.status
      ? `Error ${e.response.status}: ${e.response.statusText || 'al cargar daños'}`
      : (e?.message || 'Error al cargar daños')
  } finally {
    loadingDanios.value = false
  }
}

/* ====================== Montaje ====================== */
onMounted(loadResumen)

/* ====================== Otros ====================== */
function onImgError(e: Event) {
  const el = e.target as HTMLImageElement
  el.style.display = 'none'
}
function goBack() { router.back() }
</script>

<style scoped>
.kpi-label{ font-size:.875rem; font-weight:600 }
.kpi-value{ font-size:1.0625rem; line-height:1.45; font-weight:550; color:#001C26 }
.kpi-sub{ font-size:.8125rem; color:#475569; margin-top:2px }

/* AUMENTAR preview SOLO en “Fotos de presentación” (sin tocar el visor) */
.sg-present :deep(.sg-thumb){ width:210px; height:140px }
.sg-present :deep(.sg-mini){ width:90px; height:60px }
/* Agranda SOLO los previews (thumbnails) de FOTOS DE PRESENTACIÓN */
.sg-present :deep(.sg-thumb){
  width: 200px;   /* antes ~160px */
  height: 140px;  /* antes ~110px */
}

/* (opcional) separa un pelín las miniaturas */
.sg-present :deep(.sg-strip){
  gap: 14px;
}

/* (opcional) en pantallas muy grandes puedes subir un poquito más */
@media (min-width: 1440px){
  .sg-present :deep(.sg-thumb){
    width: 320px;
    height: 220px;
  }
}
</style>
