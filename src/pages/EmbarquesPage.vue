<template>
  <VaCard>
    <!-- Título + Filtros -->
    <VaCardTitle class="flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4 w-full">
      <h1 class="card-title text-secondary font-bold uppercase">
        Lista de Embarques
      </h1>

      <div class="flex flex-col sm:flex-row flex-wrap gap-2 w-full sm:w-auto">
        <va-select
          v-model="selectedMarca"
          :options="marcasDisponibles"
          label="Marca"
          track-by="value"
          text-by="label"
          clearable
          searchable
          class="w-full sm:w-48"
        />
        <va-select
          v-model="selectedOrigen"
          :options="origenesDisponibles"
          label="Origen"
          track-by="value"
          text-by="label"
          clearable
          searchable
          class="w-full sm:w-48"
        />
      </div>
    </VaCardTitle>

    <!-- Tabla -->
    <VaCardContent class="flex flex-col gap-1">
      <VaDataTable
        class="region-revenue-table"
        :columns="columns"
        :items="embarques"
        :per-page="perPage"
        :loading="loading"
      >
        <!-- Columnas Personalizadas -->
          <template #cell(marcas)="{ rowData }">
          <div class="flex flex-wrap gap-3 items-center">
            <div
              v-for="marca in rowData.marcas"
              :key="marca.marca"
              class="flex items-center gap-2"
            >
              <img
                v-if="getMarcaLogoUrl(marca.marca)"
                :src="getMarcaLogoUrl(marca.marca)"
                alt="logo marca"
                class="w-5 h-5 object-contain"
              />
              <span>{{ marca.marca }}</span>
            </div>
          </div>
        </template>
         <template #cell(origen)="{ rowData }">
          <div
            class="flex items-center gap-2 whitespace-nowrap overflow-hidden text-ellipsis text-sm max-w-[170px]"
            :title="`${rowData.origen?.puerto || ''} - ${rowData.origen?.origen?.abrev || ''}`"
          >
            <img
              v-if="getFlagUrl(rowData.origen?.origen?.abrev)"
              :src="getFlagUrl(rowData.origen?.origen?.abrev)"
              class="w-5 h-4 border border-gray-300 rounded-sm"
              alt="bandera"
            />
            <span class="truncate">{{ rowData.origen?.puerto }} - {{ rowData.origen?.origen?.abrev }}</span>
          </div>
        </template>


        <template #cell(puerto_descarga)="{ rowData }">
          <div class="flex items-center gap-2">
            <template v-if="rowData.nave_descarga?.puerto">
              <template v-if="parsePuertoConBandera(rowData.nave_descarga.puerto).banderaUrl">
                <span>
                  {{ parsePuertoConBandera(rowData.nave_descarga.puerto).nombre }}
                  <img
                    :src="parsePuertoConBandera(rowData.nave_descarga.puerto).banderaUrl"
                    alt="bandera"
                    class="inline-block w-5 h-4 ml-1 border border-gray-300 rounded-sm"
                  />
                  <span v-if="parsePuertoConBandera(rowData.nave_descarga.puerto).pais">
                    - {{ parsePuertoConBandera(rowData.nave_descarga.puerto).pais }}
                  </span>
                </span>
              </template>
            </template>
          </div>
      </template>





        <template #cell(rubro)="{ rowData }">
          {{ rowData.nave_descarga?.rubro?.replace(' - AUTOS', '') }}
        </template>

        <template #cell(agente)="{ rowData }">
          {{ rowData.agente?.empresa?.razon_social }}
        </template>

        <template #cell(nave_descarga)="{ rowData }">
          {{ rowData.nave_descarga?.nombre_buque }}
        </template>

        <template #cell(nombre_embarque)="{ rowData }">
          {{ rowData.nombre_embarque }}
        </template>

        <template #cell(cantidad)="{ rowData }">
          {{ rowData.cantidad }}
        </template>

        <template #cell(fecha_atraque)="{ rowData }">
          {{ rowData.nave_descarga?.fecha_atraque?.split('T')[0] || '-' }}
        </template>

        <template #cell(fecha_inicio)="{ rowData }">
          {{ rowData.fecha_inicio?.split('T')[0] || '-' }}
        </template>

        <template #cell(fecha_fin)="{ rowData }">
          {{ rowData.nave_descarga?.fecha_fin_operacion?.split('T')[0] || '-' }}
        </template>

        <template #cell(acciones)="{ rowData }">
          <VaButton @click="verDetalle(rowData.id)" color="primary" size="small">
            Ver detalle
          </VaButton>
        </template>
      </VaDataTable>

      <!-- Paginación -->
      <VaPagination
        v-model="page"
        :pages="Math.ceil(total / perPage)"
        :visible-pages="7"
        class="mt-4 justify-center"
      />
      <p class="text-center text-sm text-gray-600 mt-1">
        Página {{ page }} de {{ Math.ceil(total / perPage) }}
      </p>
    </VaCardContent>
  </VaCard>
</template>
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import fetchEmbarques from '@/services/embarques'
import { fetchEmbarqueOptions } from '@/services/options'
import { useRouter } from 'vue-router'
// Estado base
const router = useRouter()
const embarques = ref<any[]>([])
const loading = ref(true)
const page = ref(1)
const perPage = ref(25)
const total = ref(0)
const verDetalle = (id: number) => {
  router.push({ name: 'embarque-detalle', params: { id } })
}

// Filtros
const marcasDisponibles = ref<any[]>([])
const modelosDisponibles = ref<any[]>([])
const origenesDisponibles = ref<any[]>([])

const selectedMarca = ref<any | null>(null)
const selectedModelo = ref<any | null>(null)
const selectedOrigen = ref<any | null>(null)

// Columnas
const columns = [
  { key: 'nave_descarga', label: 'Nave de Descarga' },
  { key: 'rubro', label: 'Rubro' },
  { key: 'nombre_embarque', label: 'Embarque' },
  { key: 'cantidad', label: 'Cantidad', align: 'right' },
  { key: 'agente', label: 'Agente de Aduana' },
  { key: 'marcas', label: 'Marcas' },
  { key: 'origen', label: 'Origen' },
  { key: 'puerto_descarga', label: 'Puerto de Descarga' },
  { key: 'fecha_atraque', label: 'Fecha Atraque' },
  { key: 'fecha_inicio', label: 'Fecha Inicio Descarga' },
  { key: 'fecha_fin', label: 'Fecha Fin Operación' },
  { key: 'acciones', label: 'Acciones' },]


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
    BD: 'bd',   // ✅ Bangladesh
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
    BN: 'bn',   // Brunei
  }

  const normalized = abrev.trim().toUpperCase()
  const code = map[normalized]
  return code ? `https://flagcdn.com/w40/${code}.png` : null
}


function parsePuertoConBandera(puerto: string | undefined): { nombre: string, codigo: string, pais: string, banderaUrl: string | null } {
  if (!puerto) return { nombre: '-', codigo: '', pais: '', banderaUrl: null }

  const partes = puerto.split('-')
  const nombre = partes[0]?.trim().toUpperCase() || '-'
  const codigo = partes[1]?.trim().toUpperCase() || ''

  const mapaPaises: Record<string, { pais: string, bandera: string }> = {
    PE: { pais: '', bandera: 'pe' },
    ARG: { pais: 'ARGENTINA', bandera: 'ar' },
    BRA: { pais: 'BRASIL', bandera: 'br' },
    CHL: { pais: 'CHILE', bandera: 'cl' },
    ECU: { pais: 'ECUADOR', bandera: 'ec' },
    MEX: { pais: 'MÉXICO', bandera: 'mx' },
    USA: { pais: 'EE.UU.', bandera: 'us' },
    PAN: { pais: 'PANAMÁ', bandera: 'pa' },
    CHN: { pais: 'CHINA', bandera: 'cn' },
    JPN: { pais: 'JAPÓN', bandera: 'jp' },
    THA: { pais: 'TAILANDIA', bandera: 'th' },
    IND: { pais: 'INDIA', bandera: 'in' },
    DEU: { pais: 'ALEMANIA', bandera: 'de' },
    ESP: { pais: 'ESPAÑA', bandera: 'es' },
    GBR: { pais: 'REINO UNIDO', bandera: 'gb' },
    UK: { pais: 'REINO UNIDO', bandera: 'gb' },
    SWE: { pais: 'SUECIA', bandera: 'se' },
    NOR: { pais: 'NORUEGA', bandera: 'no' },
    IT: { pais: 'ITALIA', bandera: 'it' },
    FI: { pais: 'FINLANDIA', bandera: 'fi' },
    BD: { pais: 'BRUNEI', bandera: 'bn' },
    UY: { pais: 'URUGUAY', bandera: 'uy' },
    VN: { pais: 'VIETNAM', bandera: 'vn' },
    CAN: { pais: 'CANADÁ', bandera: 'ca' },
    AUS: { pais: 'AUSTRALIA', bandera: 'au' },
    BEL: { pais: 'BÉLGICA', bandera: 'be' },
    MO: { pais: 'MARRUECOS', bandera: 'ma' },
    RUS: { pais: 'RUSIA', bandera: 'ru' },
    KOR: { pais: 'COREA DEL SUR', bandera: 'kr' },
  }

  const data = mapaPaises[codigo] || { pais: codigo, bandera: codigo.toLowerCase() }

  return {
    nombre,
    codigo,
    pais: data.pais,
    banderaUrl: `https://flagcdn.com/w40/${data.bandera}.png`,
  }
}

function getMarcaLogoUrl(marca: string | undefined): string | null {
  if (!marca) return null

  const normalized = marca.trim().toLowerCase().replace(/\s+/g, '-')
  return `/assets/marcas-logos/${normalized}.svg`
}


// Cargar embarques
const getData = async () => {
  try {
    loading.value = true
    const offset = (page.value - 1) * perPage.value

    const filtros: Record<string, any> = {}

    if (selectedMarca.value?.value) filtros.marca_id = selectedMarca.value.value
    if (selectedOrigen.value?.value) filtros.origen_id = selectedOrigen.value.value

    const response = await fetchEmbarques(perPage.value, offset, filtros)
    embarques.value = response.results || []
    total.value = response.count || 0
  } catch (error) {
    console.error('Error al obtener embarques:', error)
  } finally {
    loading.value = false
  }
}
// Cargar opciones y datos
onMounted(async () => {
  await getData()

  const options = await fetchEmbarqueOptions()

  marcasDisponibles.value = (options.marcas || []).map(m => ({
    label: m.value,
    value: m.id,
  }))


  origenesDisponibles.value = (options.origenes || [])
    .filter(o => o.id && o.value)
    .map(o => {
      const partes = o.value.split(' - ')
      return {
        label: o.value,
        value: o.origen?.id || o.id,  // <-- 🔥 Aquí tomamos el origen.origen.id real
        abrev: partes[1]?.trim() || '',
      }
    })


  console.log('Ejemplo de origen:', options.origenes[0])
  console.log("✅ Marcas disponibles:", marcasDisponibles.value)
  console.log("✅ Origenes disponibles:", origenesDisponibles.value)
})

// Disparar cuando cambian filtros o página
watch([selectedMarca, selectedOrigen], () => {
  page.value = 1
  getData()
})
watch(page, getData)
// Filtro visual (si quieres usarlo en lugar del backend)
// const embarquesFiltrados = computed(() => {
//   return embarques.value.filter(e => {
//     const matchMarca = !selectedMarca.value || (e.informacion_unidad || []).some(m => m.marca?.id === selectedMarca.value.value)
//     const matchModelo = !selectedModelo.value || (e.informacion_unidad || []).some(m => m.modelo === selectedModelo.value.value)
//     const matchOrigen = !selectedOrigen.value || e.origen?.id === selectedOrigen.value.value
//     return matchMarca && matchModelo && matchOrigen
//   })
// })
</script>

<style lang="scss" scoped>
.top-bar__right {
  display: none !important;
}
.region-revenue-table {
  ::v-deep(tbody) {
    tr {
      border-top: 1px solid var(--va-background-border);
    }
  }
}
.va-pagination {
  ::v-deep(.va-pagination__item--active) {
    background-color: var(--va-primary);
    color: #fff;
    font-weight: bold;
    border-radius: 0.5rem;
    font-size: 1rem;
    transform: scale(1.1);
  }
  ::v-deep(.va-pagination__item:hover) {
    background-color: var(--va-primary-light);
    cursor: pointer;
  }
}
</style>
