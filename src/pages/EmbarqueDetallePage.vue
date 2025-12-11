<template>
  <VaTabs v-model="activeTab">
    <VaTab>Información General</VaTab>
    <VaTab>Información Unidades</VaTab>
    <VaTab>Información BLs</VaTab> 
    <VaTab>Observaciones Embarque</VaTab>
    <VaTab>Información VIN</VaTab>
  </VaTabs>
  <br>
  <VaTabsContent v-model="activeTab">
    <!-- TAB 0: INFORMACIÓN GENERAL -->
  <div v-if="activeTab === 0">
  <div class="grid grid-cols-1 gap-6 mb-6">

    <!-- Información General -->
    <div>
      <h3 class="section-title" style="color:#004D6B">
        <Info /> <span>Información General</span>
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <!-- Marca -->
        <VaCard class="p-4 border-l-4" style="border-color:#004D6B">
          <div class="kpi-label" style="color:#004D6B">Marca</div>
          <div class="flex items-center gap-2 mt-1">
            <img
              v-if="embarque?.marcas?.[0]?.marca && getMarcaLogoUrl(embarque.marcas[0].marca)"
              :src="getMarcaLogoUrl(embarque.marcas[0].marca)!"
              alt="Logo Marca"
              class="w-6 h-6 object-contain"
            />
            <div class="kpi-value">
              {{ (embarque?.marcas?.map(m => m.marca).join(', ')) || '—' }}
            </div>
          </div>
        </VaCard>

        <!-- Cantidad -->
        <VaCard class="p-4 border-l-4" style="border-color:#004D6B">
          <div class="kpi-label" style="color:#004D6B">Cantidad</div>
          <div class="kpi-value">{{ embarque?.cantidad || 0 }}</div>
          <div class="text-xs text-gray-500 mt-1">Total de unidades</div>
        </VaCard>

        <!-- AGC -->
        <VaCard class="p-4 border-l-4" style="border-color:#004D6B">
          <div class="kpi-label" style="color:#004D6B">AGC</div>
          <div class="kpi-value">{{ embarque?.agc || '—' }}</div>
        </VaCard>
      </div>
    </div>

    <!-- Origen y Destino -->
    <div>
      <h3 class="section-title" style="color:#008B8B">
        <MapPin /> <span>Origen y Destino</span>
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Origen -->
        <VaCard class="p-4 border-l-4" style="border-color:#008B8B">
          <div class="kpi-label" style="color:#008B8B">Origen</div>
          <div class="flex items-center gap-2 mt-1">
            <img
              v-if="origenFlagUrl"
              :src="origenFlagUrl!"
              class="w-5 h-4 border border-gray-300 rounded-sm"
              alt="bandera"
            />
            <span class="kpi-value">
              {{ origenPuertoNombre || '—' }} - {{ origenPaisNombre || '—' }}
            </span>
          </div>
        </VaCard>

        <!-- Destinatario -->
        <VaCard class="p-4 border-l-4" style="border-color:#008B8B">
          <div class="kpi-label" style="color:#008B8B">Destinatario</div>
          <div class="kpi-value truncate">
            {{ embarque?.destinatario?.destinatario || '—' }}
          </div>
        </VaCard>

        <!-- Almacén -->
        <VaCard class="p-4 border-l-4" style="border-color:#008B8B">
          <div class="kpi-label" style="color:#008B8B">Puerto de Recepción</div>
           <div class="kpi-value">
          {{ embarque?.zona_recepcion?.value || '—' }}
          </div>
          </VaCard>

        <!-- Shipper -->
        <VaCard class="p-4 border-l-4" style="border-color:#008B8B">
          <div class="kpi-label" style="color:#008B8B">Shipper</div>
          <div class="kpi-value">{{ embarque?.shipper || '—' }}</div>
        </VaCard>
      </div>
    </div>

    <!-- Fechas -->
    <div>
      <h3 class="section-title" style="color:#001C26">
        <Calendar /> <span>Fechas</span>
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <VaCard class="p-4 border-l-4" style="border-color:#001C26">
          <div class="kpi-label" style="color:#001C26">Fecha de Atraque</div>
          <div class="kpi-value">
            {{ formatDate(embarque?.nave_descarga?.fecha_atraque) }}
          </div>
        </VaCard>

        <VaCard class="p-4 border-l-4" style="border-color:#001C26">
          <div class="kpi-label" style="color:#001C26">Fecha de Inicio</div>
          <div class="kpi-value">
            {{ formatDate(embarque?.fecha_inicio) }}
          </div>
        </VaCard>

        <VaCard class="p-4 border-l-4" style="border-color:#001C26">
          <div class="kpi-label" style="color:#001C26">Fecha de Fin</div>
          <div class="kpi-value">
            {{ formatDate(embarque?.nave_descarga?.fecha_fin_operacion) }}
          </div>
        </VaCard>
      </div>
    </div>

    <!-- Datos Operativos -->
    <div>
      <h3 class="section-title" style="color:#5A7C85">
        <Ship /> <span>Datos Operativos</span>
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
          <div class="kpi-label" style="color:#5A7C85">Nave de Embarque</div>
          <div class="kpi-value mt-1 truncate">{{ naveEmbarqueConViaje }}</div>
        </VaCard>

        <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
          <div class="kpi-label" style="color:#5A7C85">Nave de Descarga</div>
          <div class="kpi-value mt-1 truncate">
            {{ embarque?.nave_descarga?.nombre_buque || '—' }}
          </div>
        </VaCard>

        <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
          <div class="kpi-label" style="color:#5A7C85">Línea Naviera</div>
          <div class="kpi-value mt-1 truncate">
            {{ embarque?.linea_naviera?.empresa?.razon_social || '—' }}
          </div>
        </VaCard>

        <VaCard class="p-4 border-l-4" style="border-color:#5A7C85">
          <div class="kpi-label" style="color:#5A7C85">Agente de Aduana</div>
          <div class="kpi-value mt-1 truncate">
            {{ embarque?.agente?.empresa?.razon_social || '—' }}
          </div>
        </VaCard>
      </div>
    </div>

  </div>
</div>


    <!-- TAB 1: INFORMACIÓN UNIDADES -->
<div v-if="activeTab === 1">
  <VaCard>
<VaCardTitle class="flex flex-wrap items-center gap-2">
  <span class="text-gray-500 text-sm">
    (Modelos: <b class="text-gray-800">{{ totalModelos }}</b> · Versiones: <b class="text-gray-800">{{ totalVersiones }}</b>)
  </span>
</VaCardTitle>

    <VaCardContent>
      <VaDataTable
        :items="itemsUnidadesAgrupadas"
        :columns="unidadCols"
        :striped="true"
        :hoverable="true"
        class="w-full"
      >
        <!-- MARCA -->
        <template #cell(marca)="{ rowData }">
          <template v-if="rowData.__kind === 'subtotal' || rowData.__kind === 'grand'">—</template>
          <template v-else>{{ rowData.marca?.marca || '-' }}</template>
        </template>

        <!-- MODELO: "TOTAL <MODELO>" en subtotales / "TOTAL GENERAL" en el total -->
        <template #cell(modelo)="{ rowData, value }">
          <template v-if="rowData.__kind === 'subtotal'">
            <span class="subtotal-title">
              TOTAL <span class="subtotal-name">{{ rowData.__modelo_label || value }}</span>
            </span>
          </template>

          <template v-else-if="rowData.__kind === 'grand'">
            <span class="grand-title"><b>TOTAL GENERAL</b></span>
          </template>

          <template v-else>
            {{ value || '-' }}
          </template>
        </template>

        <!-- VERSIÓN -->
        <template #cell(version)="{ rowData, value }">
          <template v-if="rowData.__kind === 'subtotal' || rowData.__kind === 'grand'">—</template>
          <template v-else>{{ value || '-' }}</template>
        </template>

        <!-- TIPO -->
        <template #cell(tipo)="{ rowData, value }">
          <template v-if="rowData.__kind === 'subtotal' || rowData.__kind === 'grand'">—</template>
          <template v-else>{{ value || 'N/D' }}</template>
        </template>

        <!-- N° UNIDADES: número en color para subtotal y en negrita para total general -->
        <template #cell(cantidad_vins)="{ rowData, value }">
          <div v-if="rowData.__kind === 'subtotal'" class="total-cell">
            <span class="total-qty total-qty--subtotal tabnums">{{ value }}</span>
          </div>

          <div v-else-if="rowData.__kind === 'grand'" class="total-cell">
            <span class="total-qty total-qty--grand tabnums">{{ value }}</span>
          </div>

          <span v-else class="tabnums">{{ value }}</span>
        </template>
      </VaDataTable>
    </VaCardContent>
  </VaCard>
</div>

  <div v-if="activeTab === 2">
    <VaCard>
    <VaCardTitle class="ag-title-row">
      <span class="ag-meta">
        (Total: <b>{{ embarque?.informacion_bls?.length || 0 }}</b>)
      </span>
    </VaCardTitle>
      <VaCardContent>
        <VaDataTable
          :items="embarque?.informacion_bls || []"
          :columns="blCols"
          :striped="true"
          :hoverable="true"
          class="w-full"
        >
        <template #cell(fecha)="{ value }">
          {{ formatOnlyDate(value) }}
        </template>
        </VaDataTable>
      </VaCardContent>
    </VaCard>
  </div>
 <div v-if="activeTab === 3">
  <VaCard>
    <VaCardTitle class="ag-title-row">
      <span class="ag-meta">
        (Total: <b>{{ embarque?.observaciones_embarque?.length || 0 }}</b>)
      </span>
    </VaCardTitle>
    <VaCardContent>
      <div v-if="embarque?.observaciones_embarque?.length">
        <div
          v-for="obs in embarque.observaciones_embarque"
          :key="obs.id"
          class="mb-6 border-b pb-4"
        >
          <p class="font-semibold text-secondary mb-1">📝 {{ obs.observacion }}</p>
          <p class="text-sm text-gray-500 mb-2">📅 {{ formatOnlyDate(obs.create_at) }}</p>

          <div class="flex flex-wrap gap-4">
            <a
              v-for="img in obs.imagenes"
              :key="img.id"
              :href="img.imagen?.url"
              target="_blank"
              rel="noopener noreferrer"
              class="block w-[120px] h-[80px] overflow-hidden rounded shadow"
            >
              <img
                :src="img.imagen_thumbnail?.url || img.imagen?.url"
                alt="Imagen observación"
                class="object-cover w-full h-full"
              />
            </a>
          </div>
        </div>
      </div>
        <div v-else class="text-gray-500 italic text-sm">
          ❗ No se encontraron observaciones de embarque.
        </div>
      </VaCardContent>
    </VaCard>
  </div>
  <!-- TAB 4: VINs -->
<div v-if="activeTab === 4">
  <VaCard>
<VaCardTitle class="ag-title-row flex-col md:flex-row md:items-center md:justify-between">
  <span></span>
  <div class="flex flex-col sm:flex-row flex-wrap gap-2 w-full sm:w-auto items-end">
    <va-select
      v-model="filtroModelo"
      :options="modelosDisponibles"
      label="Modelo"
      clearable
      class="w-full sm:w-48"
    />
    <va-select
      v-model="filtroDano"
      :options="[
        { label: 'Todos', value: null },
        { label: 'Con daños', value: true },
        { label: 'Sin daños', value: false },
      ]"
      label="Filtrar por Daños"
      track-by="value"
      text-by="label"
      clearable
      class="w-full sm:w-48"
    />

    <!-- 🔎 Nuevo: filtros de VIN / Serie a nivel servidor -->
    <va-input
      v-model="vinQuery"
      label="Buscar VIN (substring)"
      class="w-full sm:w-48"
      size="small"
      clearable
    />
    <va-input
      v-model="serieQuery"
      label="Buscar VIN"
      class="w-full sm:w-48"
      size="small"
      clearable
    />
    <va-button
      @click="applyVinSerieFilter"
      :loading="loadingVins"
      size="small"
      class="h-8 px-3 text-sm leading-none min-w-0 sm:w-[56px]"
    >
      Ir
    </va-button>
  </div>
</VaCardTitle>
    <VaCardContent>
<VaDataTable
  :items="vinsRender"
  :columns="vinCols"
  :loading="loadingVins"
  :striped="true"
  :hoverable="true"
  class="w-full"
>
  <!-- VIN como enlace -->
  <template #cell(vin)="{ rowData }">
    <RouterLink
      :to="`/vin/${encodeURIComponent(String(rowData.vin || '').trim().toUpperCase())}`"
      class="text-primary hover:underline font-medium"
    >
      {{ rowData.vin || '-' }}
    </RouterLink>
  </template>

  <template #cell(color)="{ value }">
    <div class="flex items-center gap-2">
      <span
        class="inline-block w-5 h-5 rounded border border-gray-500"
        :class="backgroundColorBox(value)"
      ></span>
      <span class="text-black">{{ value }}</span>
    </div>
  </template>

  <template #cell(danos)="{ value }">
    <span v-if="value === true || value === 'Si' || value === 'true'" class="text-green-600 text-xl">✔️</span>
    <span v-else class="text-red-600 text-xl">❌</span>
  </template>
</VaDataTable>

      <!-- PAGINACIÓN -->
      <VaPagination
        :model-value="useLocalPaging ? currentPageLocal : currentPage"
        @update:model-value="(val) => { useLocalPaging ? (currentPageLocal = val) : (currentPage = val) }"
        :pages="pagesForPagination"
        class="mt-4 justify-center"
      />

      <p class="text-center text-sm text-gray-600 mt-1">
        Página {{ useLocalPaging ? currentPageLocal : currentPage }} de {{ pagesForPagination }}
      </p>
    </VaCardContent>
  </VaCard>
</div>

  </VaTabsContent>
</template>
<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute } from 'vue-router'
import { fetchEmbarqueById } from '@/services/embarques'
import { getToken } from '@/services/auth'
import dayjs from 'dayjs'
import axios from 'axios'
import { Info, MapPin, Calendar, Ship } from 'lucide-vue-next'

// Filtros (VIN)
const filtroModelo = ref<string | null>(null)
const filtroDano = ref<{ label: string; value: boolean | null } | boolean | null>(null)

// 🔎 Nuevo: queries de VIN y Serie (buscan por substring en TODAS las páginas con botón Go)
const vinQuery = ref<string>('')
const serieQuery = ref<string>('')

function hasText(s?: string | null) { return !!s && s.trim().length > 0 }

// Normalización de valores de selects
const filtroModeloValue = computed<string | null>(() => {
  const v: any = filtroModelo.value
  return (v && typeof v === 'object' && 'value' in v) ? v.value : (v ?? null)
})
const filtroDanoValue = computed<boolean | null>(() => {
  const v: any = filtroDano.value
  if (v && typeof v === 'object' && 'value' in v) return v.value as boolean | null
  return v === true || v === false ? v : null
})

// Modo de paginación local (cuando hay Modelo y NO hay búsqueda vin/serie)
const useLocalPaging = ref(false)
const vinsAll = ref<any[]>([])          // dataset completo en memoria
const currentPageLocal = ref(1)

// Páginas totales (dinámico según modo)
const limit = 25
const totalVins = ref(0)
const pagesForPagination = computed(() => {
  const total = useLocalPaging.value ? vinsFiltered.value.length : totalVins.value
  return Math.max(1, Math.ceil(total / limit))
})

function rowHasDamage(r: any): boolean {
  const v = r?.danos
  if (typeof v === 'boolean') return v
  if (typeof v === 'number') return v === 1
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase()
    return ['si', 'sí', 'true', '1', 'con daño', 'con daños'].includes(s)
  }
  return false
}

// Base según modo (local vs servidor)
const vins = ref<any[]>([])
const baseDataset = computed(() => useLocalPaging.value ? vinsAll.value : vins.value)

// Filtrado completo (Modelo + Daños) – el vin/serie lo resuelve el servidor con Go
const vinsFiltered = computed(() => {
  const modeloSel = filtroModeloValue.value
  const danoSel = filtroDanoValue.value
  return (baseDataset.value || []).filter((r: any) => {
    const modeloFila = (r?.modelo?.modelo ?? r?.modelo ?? '').toString().trim()
    const matchModelo = !modeloSel
      ? true
      : modeloFila.localeCompare(String(modeloSel), 'es', { sensitivity: 'accent' }) === 0
    const matchDano = (danoSel === null) ? true : (rowHasDamage(r) === Boolean(danoSel))
    return matchModelo && matchDano
  })
})

// Lo que se muestra en la tabla
const vinsRender = computed(() => {
  if (useLocalPaging.value) {
    const start = (currentPageLocal.value - 1) * limit
    return vinsFiltered.value.slice(start, start + limit)
  }
  return vinsFiltered.value // servidor: aplicamos filtro visual sobre la página actual
})

/** -------- Opciones de Modelo (del embarque completo) -------- **/
const modelosDisponibles = computed<string[]>(() => {
  const arr = embarque.value?.informacion_unidad ?? []
  const set = new Set<string>()
  for (const r of arr) {
    const m = (r?.modelo?.modelo ?? r?.modelo ?? '').toString().trim()
    if (m) set.add(m)
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))
})

const totalItemsUnidades = computed(() => embarque.value?.informacion_unidad?.length ?? 0)

const totalModelos = computed(() => {
  const arr = embarque.value?.informacion_unidad ?? []
  const set = new Set<string>()
  for (const r of arr) {
    const m = (r?.modelo ?? '').toString().trim().toUpperCase()
    if (m) set.add(m)
  }
  return set.size
})

const totalVersiones = computed(() => {
  const arr = embarque.value?.informacion_unidad ?? []
  const set = new Set<string>()
  for (const r of arr) {
    const v = (r?.version ?? '').toString().trim().toUpperCase()
    if (v) set.add(v)
  }
  return set.size
})

// === Helpers de lectura (soporta anidados o strings planos)
const getMarca = (r: any) =>
  (r?.marca?.marca ?? r?.marca ?? 'N/D').toString().trim()

const getModelo = (r: any) =>
  (r?.modelo?.modelo ?? r?.modelo ?? 'N/D').toString().trim()

const getVersion = (r: any) =>
  (r?.version?.version ?? r?.version ?? 'N/D').toString().trim()

const getUnidades = (r: any) => Number(
  r?.cantidad_vins ?? r?.unidades ?? r?.num_unidades ?? r?.n_unidades ?? 0
) || 0

// === Items ordenados por Modelo con SUBTOTALES y TOTAL general
const itemsUnidadesAgrupadas = computed(() => {
  const rows = (embarque.value?.informacion_unidad || []) as any[]

  // Agrupar por modelo (clave en mayúsculas para normalizar)
  const groups = new Map<string, any[]>()
  for (const r of rows) {
    const key = getModelo(r).toUpperCase()
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(r)
  }

  const salida: any[] = []
  let granTotal = 0

  // Orden alfabético de modelos
  const modelosOrdenados = Array.from(groups.keys()).sort((a, b) => a.localeCompare(b, 'es'))

  for (const k of modelosOrdenados) {
    const grupo = groups.get(k)!
    // Orden interno por versión
    grupo.sort((a, b) => getVersion(a).localeCompare(getVersion(b), 'es'))

    // Filas normales
    let subtotal = 0
    for (const r of grupo) {
      const unidades = getUnidades(r)
      subtotal += unidades
      granTotal += unidades

      salida.push({
        __kind: 'row',
        // Mantengo el formato que tu slot de marca espera
        marca: { marca: getMarca(r) },
        modelo: getModelo(r),
        version: getVersion(r),
        tipo: r?.tipo ?? 'N/D',
        cantidad_vins: unidades,
      })
    }

    // Subtotal del modelo
    salida.push({
      __kind: 'subtotal',
      __modelo_label: grupo.length ? getModelo(grupo[0]) : k, // etiqueta bonita
      marca: null,
      modelo: `Subtotal`,  // el texto real lo pintamos en el slot
      version: '',
      tipo: '',
      cantidad_vins: subtotal,
    })
  }

  // Total general
  salida.push({
    __kind: 'grand',
    __modelo_label: 'TOTAL GENERAL',
    marca: null,
    modelo: 'TOTAL GENERAL',
    version: '',
    tipo: '',
    cantidad_vins: granTotal,
  })

  return salida
})

const route = useRoute()
const embarque = ref<any>(null)
const activeTab = ref(0)

const naveEmbarqueConViaje = computed(() => {
  const nombre = (embarque.value?.nombre_embarque || '').trim()
  const viaje = embarque.value?.n_viaje

  if (nombre && viaje) return `${nombre} V. ${viaje}`
  if (nombre) return nombre
  if (viaje) return `V. ${viaje}`
  return '-'
})

// ▶️ Columnas: Unidades
const unidadCols = [
  { key: 'marca', label: 'MARCA' },
  { key: 'modelo', label: 'MODELO' },
  { key: 'version', label: 'VERSIÓN' },
  { key: 'tipo', label: 'TIPO' },
  { key: 'cantidad_vins', label: 'N° UNIDADES' },
]

// ▶️ Columnas: BLs
const blCols = [
  { key: 'bl', label: 'BL' },
  { key: 'fecha', label: 'FECHA' },
  { key: 'cantidad_vins', label: 'N° UNIDADES' },
]

// ▶️ Columnas: VINs
const vinCols = [
  { key: 'vin', label: 'VIN' },
  { key: 'serie', label: 'SERIE' },
  { key: 'marca', label: 'MARCA' },
  { key: 'modelo', label: 'MODELO' },
  { key: 'version', label: 'VERSIÓN' },
  { key: 'color', label: 'COLOR' },
  { key: 'bl', label: 'BL' },
  { key: 'danos', label: 'DAÑOS' },
]

// ▶️ Variables de VINs y paginación servidor
const currentPage = ref(1)
const loadingVins = ref(false)

// ▶️ Cargar datos del embarque
onMounted(async () => {
  const id = route.params.id
  embarque.value = await fetchEmbarqueById(id)
  console.log('🟢 Embarque cargado:', embarque.value)
  await fetchVins() // ⬅️ llamada inicial de VINs
})

let lastRequestId = 0

/** Carga paginada desde el servidor (modo normal, sin modelo seleccionado o cuando hay vin/serie) */
async function fetchVins() {
  if (!embarque.value?.id) return
  loadingVins.value = true

  const reqId = ++lastRequestId
  const offset = (currentPage.value - 1) * limit
  const token = await getToken()

  try {
    const params: Record<string, any> = {
      embarque_id: embarque.value.id,
      limit,
      offset,
    }

    // Si hay filtro de daños, se lo pasamos al backend
    if (filtroDanoValue.value !== null) {
      params.con_danos = filtroDanoValue.value
      params.danos = filtroDanoValue.value   // compat
    }

    // 🔎 Si hay búsqueda por VIN/Serie, usamos el parámetro único `search` del backend (DRF SearchFilter)
    if (hasText(vinQuery.value) || hasText(serieQuery.value)) {
      const vinTerm = hasText(vinQuery.value) ? vinQuery.value.trim() : ''
      const serieTerm = hasText(serieQuery.value) ? serieQuery.value.trim() : ''
      // DRF SearchFilter separa por espacios; típicamente cada término debe aparecer (AND)
      // Si sólo uno existe, se envía sólo ese. Si existen ambos, se concatenan con espacio.
      params.search = [vinTerm, serieTerm].filter(Boolean).join(' ')
    }

    const res = await axios.get(
      'https://www.aygajustadores.com/api/v1/autos/registro-general/',
      {
        params,
        headers: { Authorization: `Bearer ${token}` },
      },
    )

    // Si hubo otra llamada más nueva, abortamos esta respuesta
    if (reqId !== lastRequestId) return

    vins.value = res.data?.results ?? []
    totalVins.value = Number(res.data?.count ?? 0)
  } catch (error) {
    console.error('❌ Error al cargar VINs:', error)
  } finally {
    if (reqId === lastRequestId) loadingVins.value = false
  }
}

/** Carga TODO el dataset (para filtrar por Modelo en cliente con paginación local) */
async function fetchAllVinsForLocalFilter() {
  if (!embarque.value?.id) return
  loadingVins.value = true
  vinsAll.value = []

  const reqId = ++lastRequestId
  const token = await getToken()

  // Si hay búsqueda VIN/SERIE activa, NO usamos modo local (siempre servidor)
  if (hasText(vinQuery.value) || hasText(serieQuery.value)) {
    loadingVins.value = false
    return
  }

  const pageSize = 500
  let offset = 0
  let total = Infinity

  try {
    while (vinsAll.value.length < total) {
      const params: Record<string, any> = {
        embarque_id: embarque.value.id,
        limit: pageSize,
        offset,
      }
      if (filtroDanoValue.value !== null) {
        params.con_danos = filtroDanoValue.value
        params.danos = filtroDanoValue.value
      }

      const res = await axios.get(
        'https://www.aygajustadores.com/api/v1/autos/registro-general/',
        {
          params,
          headers: { Authorization: `Bearer ${token}` },
        },
      )

      if (reqId !== lastRequestId) return

      const chunk: any[] = res.data?.results ?? []
      total = Number(res.data?.count ?? 0)

      vinsAll.value.push(...chunk)

      if (chunk.length === 0) break

      offset += pageSize
    }
  } catch (error) {
    console.error('❌ Error al cargar TODOS los VINs:', error)
  } finally {
    if (reqId === lastRequestId) loadingVins.value = false
  }
}

// 🎛️ Acciones de búsqueda VIN/SERIE
async function applyVinSerieFilter() {
  // Fuerza modo servidor para abarcar TODAS las páginas
  useLocalPaging.value = false
  currentPage.value = 1
  await fetchVins()
}

async function clearVinSerieFilter() {
  vinQuery.value = ''
  serieQuery.value = ''
  currentPage.value = 1
  // Si hay modelo seleccionado, volvemos a local; si no, servidor
  if (filtroModeloValue.value) {
    useLocalPaging.value = true
    currentPageLocal.value = 1
    await fetchAllVinsForLocalFilter()
  } else {
    useLocalPaging.value = false
    await fetchVins()
  }
}

function backgroundColorBox(color: string) {
  const lower = color.toLowerCase()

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

  return 'bg-gray-400' // default
}
const origenPaisNombre = computed<string | null>(() => {
  // Intentamos varias rutas: objeto anidado, string directo, etc.
  return embarque.value?.origen?.origen?.origen     // { origen: { origen: "ARGENTINA", abrev: "ARG" } }
      ?? (typeof embarque.value?.origen?.origen === 'string' ? embarque.value?.origen?.origen : null)
      ?? (embarque.value as any)?.origen_pais
      ?? null
})

const origenPaisAbrev = computed<string | null>(() => {
  // Ojo: esto es el CÓDIGO DE PAÍS (p.ej. ARG), no el de puerto (ZAR)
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

const origenFlagUrl = computed<string | null>(() => {
  return origenPaisAbrev.value ? getFlagUrl(origenPaisAbrev.value) : null
})

function getFlagUrl(abrev: string | undefined): string | null {
  if (!abrev) return null

  const map: Record<string, string> = {
    ARG: 'ar',
    BRA: 'br',
    CHN: 'cn',
    JPN: 'jp',
    THA: 'th',
    IND: 'in',
    USA: 'us',
    PER: 'pe',
    PE: 'pe',
    ECU: 'ec',
    MEX: 'mx',
    PAN: 'pa',
    COL: 'co',
    ESP: 'es',
    GBR: 'gb',
    UK: 'gb',
    SWE: 'se',
    NOR: 'no',
    DEU: 'de',
    IT: 'it',
    FI: 'fi',
    BD: 'bd', // Brunei Darussalam
    UY: 'uy',
    VN: 'vn',
    CHL: 'cl',
    CAN: 'ca',
    AUS: 'au',
    BEL: 'be',
    MO: 'ma', // Morocco
    RUS: 'ru',
    KOR: 'kr', // South Korea
    MEXICO: 'mx',
    JAPAN: 'jp',
    BN: 'bn', // Brunei Darussalam
  }

  const normalized = abrev.trim().toUpperCase()
  const code = map[normalized]
  return code ? `https://flagcdn.com/w40/${code}.png` : null
}


function getMarcaLogoUrl(marca: string | undefined): string | null {
  if (!marca) return null

  const normalized = marca.trim().toLowerCase().replace(/\s+/g, '-')
  return `/assets/marcas-logos/${normalized}.svg`
}
// ▶️ Formateadores de fecha
function formatOnlyDate(fecha: string | undefined) {
  return fecha ? dayjs(fecha).format('YYYY-MM-DD') : '-'
}

function formatDate(fecha: string | undefined) {
  return fecha ? dayjs(fecha).format('YYYY-MM-DD HH:mm') : '-'
}

// Cuando cambia el Modelo: activar/desactivar paginación local
watch(filtroModeloValue, async (nuevo) => {
  // Si hay búsqueda de VIN/SERIE activa, siempre modo servidor
  if (hasText(vinQuery.value) || hasText(serieQuery.value)) {
    useLocalPaging.value = false
    currentPage.value = 1
    await fetchVins()
    return
  }

  if (nuevo) {
    useLocalPaging.value = true
    currentPageLocal.value = 1
    await fetchAllVinsForLocalFilter()
  } else {
    useLocalPaging.value = false
    currentPage.value = 1
    await fetchVins()
  }
})

// Cuando cambia Daños: refrescar dataset correspondiente
watch(filtroDanoValue, async () => {
  if (useLocalPaging.value) {
    currentPageLocal.value = 1
    await fetchAllVinsForLocalFilter()
  } else {
    currentPage.value = 1
    await fetchVins()
  }
})

// Paginación del servidor (solo cuando NO estamos en modo local)
watch(currentPage, async () => {
  if (!useLocalPaging.value) await fetchVins()
})

</script>
<style scoped>
/* TÍTULOS DE SECCIÓN (h3) */
.section-title{
  display:flex; align-items:center; gap:.5rem;
  font-size:1.125rem;   /* text-lg */
  font-weight:600;      /* semibold */
  letter-spacing:.1px;
  margin-bottom:.5rem;
}
.section-title svg{ width:18px; height:18px; opacity:.9 }

/* LABEL dentro de cada card (línea de arriba) */
.kpi-label{
  font-size:.875rem;    /* text-sm */
  font-weight:600;      /* semibold */
}

/* VALOR dentro de cada card (línea principal) */
.kpi-value{
  font-size:1.0625rem;  /* ~17px, un poco más grande */
  line-height:1.45;
  font-weight:550;      /* semibold (no bold) */
  color:#001C26;
}

/* Si en algún dato quieres más énfasis, agrega además esta clase */
.kpi-strong{ font-weight:700; }  /* bold */
.subtotal-cell{
  display: inline-flex;
  align-items: baseline;
  gap: .5rem;
}
.subtotal-title{
  font-size: .75rem;
  font-weight: 700;
  letter-spacing: .02em;
  color: #6B7280; /* gris */
  text-transform: uppercase;
}
.subtotal-name{
  font-weight: 700;
  color: var(--ag-brand-700, #004D6B);
}
.grand-total{
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .03em;
  color: #001C26;
}
/* Contenedor del renglón de total en la columna de N° UNIDADES */
.total-cell{
  display: flex;
  align-items: center;
  gap: .5rem;
  width: 100%;
}

.total-label{
  font-size: .75rem;
  font-weight: 700;
  letter-spacing: .02em;
  color: #6B7280;                /* gris */
  text-transform: uppercase;
}

.total-name{
  font-weight: 700;
  color: var(--ag-brand-700, #004D6B);  /* color corporativo A&G */
}

.total-spacer{ flex: 1 1 auto; }  /* empuja la cantidad a la derecha */

.total-qty{
  min-width: 3ch;
  text-align: right;
}

/* 🔹 Cantidad de TOTAL MODELO en color y seminegrita */
.total-qty--subtotal{
  color: var(--ag-brand-700, #004D6B);
  font-weight: 700;
}

/* 🔸 Cantidad de TOTAL GENERAL en negrita */
.total-qty--grand{
  font-weight: 800;
}

/* ====== Títulos de cards (A&G) ====== */
.ag-title-row{
  display:flex; align-items:center; gap:.5rem; flex-wrap:wrap;
}
.ag-title{
  font-weight:700;
  color: var(--ag-brand-700, #004D6B); /* primario A&G */
  letter-spacing:.2px;
}
.ag-meta{
  color:#6B7280;   /* gris medio */
  font-size:.875rem;
}

/* ====== Header de tablas con paleta A&G (opcional para todos los tabs) ====== */
.va-data-table__table thead th{
  background: var(--ag-brand-50, #E6F2F6);
  color: var(--ag-brand-700, #004D6B);
  border-bottom: 1px solid var(--ag-brand-200, #BFD6DE);
  font-weight: 600;
}

/* Hover suave */
.va-data-table__table tbody tr:hover td{
  background: color-mix(in srgb, var(--ag-brand-50, #E6F2F6) 70%, white);
}

</style>
