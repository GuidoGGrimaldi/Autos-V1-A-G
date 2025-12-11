<template>
  <div class="p-6 space-y-6">
    <!-- Card 1: Criterios de Inspección -->
    <VaCard>
<VaCardTitle class="text-xl font-bold text-primary ag-heading ag-title">
          Guía de Inspección de Daños
      </VaCardTitle>
      <VaCardContent class="space-y-3">
        <p class="text-gray-700 leading-relaxed">
          En <strong>A&G Ajustadores y Peritos de Seguros S.A.C.</strong> seguimos un sistema estandarizado
          para garantizar que cada inspección vehicular sea <strong>clara, precisa y verificable</strong>.
        </p>

        <p class="text-gray-700">Nuestros parámetros de clasificación consideran:</p>
        <ul class="list-disc list-inside space-y-1.5 text-gray-700">
          <li><strong>Tipo de daño:</strong> naturaleza del daño observado.</li>
          <li><strong>Área de daño:</strong> pieza o componente afectado.</li>
          <li><strong>Cuadrante:</strong> ubicación exacta dentro del área.</li>
          <li><strong>Severidad:</strong> magnitud del daño.</li>
          <li><strong>Observación:</strong> detalle complementario.</li>
          <li><strong>Responsabilidad:</strong> determinación de origen cuando corresponde.</li>
        </ul>
      </VaCardContent>
    </VaCard>

    <!-- Card 2: Tipos de Daño – 3 columnas, badge en raíl izquierdo -->
    <VaCard>
<VaCardTitle class="text-xl font-bold text-primary ag-title">
          Clasificación de Tipos de Daño
      </VaCardTitle>
      <VaCardContent class="space-y-2">
        <p class="text-gray-700 text-sm">
          Cada daño identificado se clasifica con un código y una definición para uniformidad en los reportes.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          <article
            v-for="item in tiposDanio"
            :key="item.codigo"
            class="group grid grid-cols-[56px_1fr] items-stretch gap-2 rounded-lg border border-gray-200 bg-white p-2 hover:shadow-xs hover:border-gray-300 transition min-h-[72px]"
          >
            <aside class="grid place-items-center h-full pr-2 mr-1 border-r border-gray-100">
              <span class="code-badge ag-badge tabnums">{{ item.codigo }}</span>
            </aside>
            <div class="min-w-0">
              <h3 class="title-text truncate" :title="item.titulo">{{ item.titulo }}</h3>
              <p class="desc-text clamp-2 mt-0.5">{{ item.descripcion }}</p>
            </div>
          </article>
        </div>
      </VaCardContent>
    </VaCard>
    <!-- Card 4: Áreas de Daño (Visor 3D + Lista lateral) -->
    <VaCard>
<VaCardTitle class="text-xl font-bold text-primary ag-title">
        Áreas de Daño
      </VaCardTitle>
      <VaCardContent class="space-y-3">
        <div class="grid gap-3 md:grid-cols-5">
          <!-- Columna Visor 3D -->
          <section class="md:col-span-3 relative rounded-lg border overflow-hidden">
         <model-viewer
          ref="mvRef"
          v-if="modelViewerReady"
          src="/models/auto.glb"
          camera-controls
          camera-orbit="0deg 65deg 7m"         
          camera-target="0m 0.55m 0m"
          field-of-view="30deg"
          min-camera-orbit="auto 20deg 2m"
          max-camera-orbit="auto 120deg 20m"
          @load="onModelLoaded"                   
          style="width: 100%; height: 520px; background: #f8fafc; display:block;"
          alt="Visualizador 3D de sedán genérico para inspección"
        >
          <template v-for="(a, idx) in areasMacro" :key="a.id">
              <button
          :slot="`hotspot-${idx}`"
          class="hotspot-btn"
          :class="{
            'is-muted': !matchesFilter(a),
            'is-hidden-by-selection': areaSeleccionada && a.id !== areaSeleccionada.id,
            'is-selected': areaSeleccionada && a.id === areaSeleccionada.id   // ⬅️ AÑADE ESTO
          }"
          :title="`${String(a.code).padStart(2,'0')} – ${a.label}`"
          :data-position="a.position"
          data-normal="0 1 0"
          data-visibility-attribute="visibility"
          @click="selectAreaAndFocus(a)"
        >
          <span class="hotspot-num">{{ String(a.code).padStart(2,'0') }}</span>
        </button>
          </template>
        </model-viewer>
         <div class="mv-actions" v-if="areaSeleccionada">
            <button type="button" class="mv-clear-btn" @click="clearSelection">
              Limpiar selección
            </button>
          </div>
            <!-- Overlay con el área seleccionada -->
            <div v-if="areaSeleccionada" class="mv-overlay">
              Área: <b>{{ String(areaSeleccionada.code).padStart(2,'0') }} – {{ areaSeleccionada.label }}</b>
            </div>
          </section>
          <!-- Columna Lista de Áreas -->
          <aside class="md:col-span-2">
            <div class="sticky top-4 space-y-2">
              <VaInput v-model="queryPanel" placeholder="Buscar área (cód. o nombre)" class="w-full" clearable />
              <div class="panel-list">
                <button
                  v-for="area in panelAreas"
                  :key="area.codigo"
                  class="panel-item"
                  :class="{
                    'is-active': isActiveCode(area.codigo),
                    'no-3d': !hasHotspot(area.codigo)
                  }"
                  :disabled="!hasHotspot(area.codigo)"
                  @click="clickPanelArea(area)"
                >
                  <span class="code-badge tabnums" :class="hasHotspot(area.codigo) ? 'ag-badge' : 'badge-disabled'">
                    {{ area.codigo }}
                  </span>
                  <span class="truncate" :title="area.nombre">{{ area.nombre }}</span>
                </button>

                <div v-if="panelAreas.length === 0" class="muted">No se encontraron áreas.</div>
              </div>
            </div>
          </aside>
        </div>
      </VaCardContent>
    </VaCard>
    <!-- Card: Zonas de Daño – Clasificación A&G -->
    <VaCard>
<VaCardTitle class="text-xl font-bold text-primary ag-title">
        Zonas de Daño
      </VaCardTitle>
      <VaCardContent class="space-y-4">
        <p class="text-gray-700 text-sm">
          Las zonas de daño permiten especificar con mayor precisión la ubicación exacta de la afectación dentro de un área seleccionada del vehículo.
        </p>
        <section class="space-y-2">
          <h3 class="text-sm font-semibold text-gray-900">Zonas Z1–Z9</h3>
          <div class="inline-block rounded-lg border border-gray-200 bg-white p-2">
            <div class="grid grid-cols-3 gap-2">
              <div v-for="cell in zCells" :key="cell" class="zone-cell">
                <span class="chip ag-badge tabnums">{{ cell }}</span>
              </div>
            </div>
          </div>

          <ul class="text-sm text-gray-700 leading-relaxed space-y-1">
            <li><strong>Z1 a Z3</strong> → parte superior (izquierda, centro, derecha).</li>
            <li><strong>Z4 a Z6</strong> → parte media (izquierda, centro, derecha).</li>
            <li><strong>Z7 a Z9</strong> → parte inferior (izquierda, centro, derecha).</li>
          </ul>
          <p class="text-xs text-gray-500">
            👉 Este sistema se usa principalmente en áreas amplias como puertas, capó, parachoques, etc.
          </p>
        </section>
      </VaCardContent>
    </VaCard>

    <!-- Card 5: Severidad de Daño -->
    <VaCard>
<VaCardTitle class="text-xl font-bold text-primary ag-title">
        Severidad de Daño – Clasificación A&G
      </VaCardTitle>
      <VaCardContent class="space-y-3">
        <p class="text-gray-700 text-sm">
          La severidad corresponde al nivel de magnitud o gravedad del daño identificado en el vehículo.
        </p>
        <div class="relative overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <div class="grid grid-cols-[80px_180px_minmax(320px,1fr)] items-center text-xs uppercase tracking-wide text-gray-500 px-3 py-2">
            <div>Nivel</div>
            <div>Severidad</div>
            <div>Explicación</div>
          </div>

          <ul class="divide-y divide-gray-200">
            <li
              v-for="row in severidades"
              :key="row.key"
              class="grid grid-cols-[80px_180px_minmax(320px,1fr)] items-center gap-2 px-3 py-2"
            >
              <div>
                <span :class="['chip tabnums', severityBadgeClass(row.nivel)]">
                  {{ row.nivel }}
                </span>
              </div>
              <div class="text-sm font-medium text-gray-900">{{ row.label }}</div>
              <div class="text-sm text-gray-700 leading-snug">{{ row.desc }}</div>
            </li>
          </ul>
        </div>
      </VaCardContent>
    </VaCard>

    <!-- Card: 📝 Observación de Daño -->
    <VaCard>
<VaCardTitle class="text-xl font-bold text-primary ag-title">
          Observaciones del Daño
      </VaCardTitle>
      <VaCardContent class="space-y-3">
        <p class="text-gray-700 text-sm">
          La opción <strong>Observación</strong> permite agregar información adicional que complemente la clasificación ya realizada
          (tipo, área, severidad y zona). Úsala cuando se requiera un detalle más específico que no esté cubierto por las categorías anteriores.
        </p>

        <section class="space-y-2">
          <h3 class="text-sm font-semibold text-gray-900">Otras Zonas Específicas</h3>

          <div class="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <div class="hidden sm:grid grid-cols-[minmax(140px,240px)_1fr] items-center text-xs uppercase tracking-wide text-gray-500 px-3 py-2">
              <div>Identificador</div>
              <div>Descripción</div>
            </div>

            <ul class="divide-y divide-gray-200">
              <li
                v-for="z in zonasEspecificas"
                :key="z.key"
                class="grid grid-cols-1 sm:grid-cols-[minmax(140px,240px)_1fr] gap-2 px-3 py-2"
              >
                <div class="flex items-center gap-2">
                  <span class="chip ag-badge--outline">{{ z.label }}</span>
                </div>
                <div class="text-sm text-gray-700 leading-snug">{{ z.desc }}</div>
              </li>
            </ul>
          </div>
        </section>
      </VaCardContent>
    </VaCard>

    <!-- Card: ⚖️ Responsabilidad del Daño -->
    <VaCard>
<VaCardTitle class="text-xl font-bold text-primary ag-title">
          Determinación de Responsabilidad
      </VaCardTitle>

      <VaCardContent class="space-y-4">
        <p class="text-gray-700 text-sm">
          La opción <strong>Responsabilidad</strong> identifica, cuando sea posible, el origen o parte responsable del daño.
          Ayuda a la trazabilidad y a la gestión con clientes, aseguradoras o navieras.
        </p>
          <div class="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <div class="hidden sm:grid grid-cols-[minmax(140px,240px)_1fr] items-center text-xs uppercase tracking-wide text-gray-500 px-3 py-2">
            <div>Clasificación</div>
            <div>Descripción</div>
          </div>

          <ul class="divide-y divide-gray-200">
            <li
              v-for="op in opcionesDetalladas"
              :key="op.label"
                class="grid grid-cols-1 sm:grid-cols-[minmax(140px,240px)_1fr] gap-2 px-3 py-2"
            >
              <div class="flex items-center gap-2">
                  <span class="chip ag-badge--outline">{{ op.label }}</span>
                </div>              
                <div class="text-sm text-gray-700 leading-snug">{{ op.desc }}</div>
            </li>
          </ul>
        </div>
      </VaCardContent>
    </VaCard>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, shallowRef } from 'vue'

/* ==========================
   Hotspots 3D (macro áreas)
========================== */
const areasMacro = shallowRef<{ id: string; code: number; label: string; position: string }[]>([])
const areaSeleccionada = ref<{ id: string; code: number; label: string; position: string } | null>(null)

function selectArea(a: { id: string; code: number; label: string; position: string }) {
  areaSeleccionada.value = a
}
function selectAreaAndFocus(a: { id: string; code: number; label: string; position: string }) {
  selectArea(a)
  focusHotspot(a)
}

function clearSelection() {
  areaSeleccionada.value = null
  const el = mvRef.value as any
  if (!el) return
  // Restablece cámara al estado “inicio” (mismo zoom que definiste)
  el.cameraTarget = '0m 0.55m 0m'
  el.cameraOrbit  = `0deg 65deg ${orbitRadius.value}m`
  el.jumpCameraToGoal()
}


// Helpers: lado/frente
function parsePos(p: string) { const [x, y, z] = p.trim().split(/\s+/).map(Number); return { x, y, z } }
function sideOf(a: { position: string }) { const { x } = parsePos(a.position); const eps = 0.08; if (x > eps) return 'IZQ'; if (x < -eps) return 'DER'; return 'CENTRO' }
function foreOf(a: { position: string }) { const { z } = parsePos(a.position); const th = 0.55; if (z > th) return 'DELANTERO'; if (z < -th) return 'POSTERIOR'; return 'CENTRO' }
function matchesFilter(a: { id: string; position: string }) {
  if (!areaSeleccionada.value) return true
  if (a.id === areaSeleccionada.value.id) return true
  const sideSel = sideOf(areaSeleccionada.value)
  const foreSel = foreOf(areaSeleccionada.value)
  const sideA = sideOf(a)
  const foreA = foreOf(a)
  const sameSide = sideSel === 'CENTRO' || sideA === 'CENTRO' || sideA === sideSel
  const sameFore = foreSel === 'CENTRO' || foreA === 'CENTRO' || foreA === foreSel
  return sameSide && sameFore
}

/* ==========================
   Tipos de Daño (00–29)
========================== */
const tiposDanio = [
  { codigo: '00', titulo: 'SIN DAÑO', descripcion: 'No se evidencia afectación en la pieza inspeccionada.' },
  { codigo: '01', titulo: 'FALLA DE FÁBRICA', descripcion: 'Defecto de origen o manufactura.' },
  { codigo: '02', titulo: 'RAYADO', descripcion: 'Marca superficial lineal en pintura o superficie. (No usar en vidrios)' },
  { codigo: '03', titulo: 'QUIÑADO', descripcion: 'Astillado o desportillado en superficie sólida. (No usar en vidrio ni en filos)' },
  { codigo: '04', titulo: 'ABOLLADO', descripcion: 'Deformación cóncava producto de un impacto.' },
  { codigo: '05', titulo: 'INTERIOR MANCHADO', descripcion: 'Tapicería, alfombras u otros elementos interiores con manchas permanentes.' },
  { codigo: '06', titulo: 'QUIÑE EN FILO', descripcion: 'Desportillado en aristas o filos de piezas.' },
  { codigo: '07', titulo: 'FALTANTE', descripcion: 'Ausencia de una pieza o componente previsto. (No usar para molduras, emblemas o jebe → ver 23/24)' },
  { codigo: '08', titulo: 'DOBLADO', descripcion: 'Pieza con torsión o cambio de ángulo.' },
  { codigo: '09', titulo: 'PINCHADO', descripcion: 'Perforación en neumático u otra pieza flexible.' },
  { codigo: '10', titulo: 'QUEMADO / EVENTO TÉRMICO', descripcion: 'Daño ocasionado por fuego o altas temperaturas.' },
  { codigo: '11', titulo: 'EXTERIOR SUCIO / OXIDADO / CONTAMINADO', descripcion: 'Evidencia de suciedad, corrosión o agentes contaminantes externos.' },
  { codigo: '12', titulo: 'CORTADO', descripcion: 'Corte o raja limpia en un material.' },
  { codigo: '13', titulo: 'HUNDIDO / DESCUADRADO', descripcion: 'Pieza desalineada, colapsada o fuera de su eje.' },
  { codigo: '14', titulo: 'ROTO / RAJADO / AGRIETADO', descripcion: 'Ruptura visible con separación o grietas.' },
  { codigo: '15', titulo: 'ROZADO', descripcion: 'Fricción superficial que genera marcas o mateado en la superficie.' },
  { codigo: '16', titulo: 'RASGADO', descripcion: 'Desgarro en material flexible (tapiz, goma, lona).' },
  { codigo: '17', titulo: 'SISTEMA DIRECCIONAL / LUZ AUXILIAR DAÑADA – ROTO', descripcion: 'Afectación de faros, intermitentes o luces auxiliares.' },
  { codigo: '18', titulo: 'INOPERABLE', descripcion: 'Elemento o sistema que no funciona (mecánico o eléctrico).' },
  { codigo: '19', titulo: 'PEGATINA / LÍNEAS DE PINTURA DAÑADA', descripcion: 'Deterioro de stickers, vinilos o líneas pintadas.' },
  { codigo: '20', titulo: 'DERRAME DE FLUIDO (EXTERIOR)', descripcion: 'Fuga o derrame visible de líquidos del vehículo.' },
  { codigo: '21', titulo: 'HARDWARE DAÑADO', descripcion: 'Fijaciones (tornillos, pernos, grapas) dañadas.' },
  { codigo: '22', titulo: 'HARDWARE FLOJO / FALTANTE', descripcion: 'Elementos de fijación sueltos o ausentes.' },
  { codigo: '23', titulo: 'MOLDURA / EMBLEMA / JEBE DAÑADO – ROTO', descripcion: 'Afectación de molduras, emblemas o gomas.' },
  { codigo: '24', titulo: 'MOLDURA / EMBLEMA / JEBE FLOJO – FALTANTE', descripcion: 'Elementos sueltos o no instalados.' },
  { codigo: '25', titulo: 'NO DISPONIBLE', descripcion: 'La pieza o área no puede ser inspeccionada.' },
  { codigo: '26', titulo: 'VIDRIO ROTO', descripcion: 'Cristal con rotura parcial o total.' },
  { codigo: '27', titulo: 'VIDRIO QUIÑADO', descripcion: 'Astillado puntual en cristal.' },
  { codigo: '28', titulo: 'VIDRIO RAJADO', descripcion: 'Grieta longitudinal en cristal.' },
  { codigo: '29', titulo: 'VIDRIO RAYADO', descripcion: 'Rayas superficiales en cristal.' },
]

/* ==========================
   Áreas de Daño (00–99) para lista
========================== */
const areasRaw = `
00 – SIN DAÑO
01 – NO DISPONIBLE
02 – PARACHOQUE DELANTERO / COBERTOR
03 – PARACHOQUE POSTERIOR / COBERTOR
04 – GUARDAFANGO DELANTERO IZQUIERDO
05 – GUARDAFANGO POSTERIOR IZQUIERDO
06 – GUARDAFANGO DELANTERO DERECHO
07 – GUARDAFANGO POSTERIOR DERECHO
08 – PUERTA DELANTERA IZQUIERDA
09 – PUERTA POSTERIOR IZQUIERDA
10 – PUERTA DELANTERA DERECHA
11 – PUERTA POSTERIOR DERECHA
12 – ESTRIBO INTERIOR IZQUIERDO / MOLDURA
13 – ESTRIBO INTERIOR DERECHO / MOLDURA
14 – PROTECTOR EXTERIOR IZQUIERDO DE ESTRIBO/PUERTA
15 – PROTECTOR EXTERIOR DERECHO DE ESTRIBO/PUERTA
16 – PROTECTOR DE PARACHOQUE DELANTERO
17 – PROTECTOR DE PARACHOQUE POSTERIOR
18 – BOLSA DE ACCESORIOS / CAJA
19 – TARJETA SD / KIT MULTIMEDIA
20 – PROTECTOR GUARDAFANGO DELANTERO IZQUIERDO
21 – PROTECTOR GUARDAFANGO POSTERIOR IZQUIERDO
22 – PROTECTOR GUARDAFANGO DELANTERO DERECHO
23 – PROTECTOR GUARDAFANGO POSTERIOR DERECHO
24 – TAPA DE MALETERA / PUERTA DE CARGA
25 – COBERTOR / TOLDO
26 – HERRAMIENTAS / GATA / SOPORTE DE NEUMÁTICO
27 – PUERTA CORREDIZA
28 – PUERTA DE CARGA POSTERIOR IZQUIERDA
29 – PUERTA DE CARGA POSTERIOR DERECHA
30 – CAPÓ
31 – REJILLAS / MÁSCARA
32 – REJILLA DE PARABRISAS
33 – LLANTA DE REPUESTO
34 – LIMPIAPARABRISAS
35 – RETROVISOR IZQUIERDO
36 – RETROVISOR DERECHO
37 – CARROCERÍA
38 – PARABRISAS DELANTERO
39 – PARABRISAS POSTERIOR
40 – FAROS / SEÑALES DELANTEROS IZQUIERDOS
41 – LUZ / SEÑALES POSTERIORES IZQUIERDOS
42 – FAROS / SEÑALES DELANTEROS DERECHOS
43 – LUZ / SEÑALES POSTERIORES DERECHOS
44 – NEBLINEROS / LÁMPARAS AUXILIARES
45 – INTERMITENTES
46 – TECHO
47 – TECHO SOLAR / TECHO DE VIDRIO
48 – TAPIZ DE TECHO / ACCESORIOS
49 – TAPIZ PUERTA DELANTERA IZQUIERDA
50 – TAPIZ PUERTA POSTERIOR IZQUIERDA
51 – TAPIZ PUERTA DELANTERA DERECHA
52 – TAPIZ PUERTA POSTERIOR DERECHA
53 – CHASIS / ÁREA DE CARGA
54 – TOLVA / CAJÓN
55 – BARRA PORTAEQUIPAJE / VIERTEAGUAS
56 – BARANDA / PASAMANOS / BARRA LED
57 – PIN DE REMOLQUE / TAPA DE PIN
58 – LLANTA DELANTERA IZQUIERDA
59 – LLANTA POSTERIOR IZQUIERDA
60 – LLANTA POSTERIOR DERECHA
61 – LLANTA DELANTERA DERECHA
62 – CUBIERTA DE AROS / TAPAS DE AROS
63 – PILAR CENTRAL IZQUIERDO
64 – PILAR CENTRAL DERECHO
65 – PILAR DELANTERO IZQUIERDO
66 – PILAR POSTERIOR IZQUIERDO
67 – PILAR DELANTERO DERECHO
68 – PILAR POSTERIOR DERECHO
69 – MARCO DE CARROCERÍA
70 – TECHO CONVERTIBLE
71 – ASIENTO DELANTERO IZQUIERDO
72 – ASIENTO DELANTERO DERECHO
73 – ASIENTO POSTERIOR
74 – ALFOMBRA DELANTERA
75 – ALFOMBRA POSTERIOR
76 – PISO DE GOMA DELANTERO
77 – PISO DE GOMA POSTERIOR
78 – VOLANTE / TIMÓN / AIRBAG
79 – TABLERO / CONSOLA / INSTRUMENTOS
80 – ENCENDEDOR / CENICERO
81 – INTERIOR / OTROS
82 – LLAVES
83 – CONTROL REMOTO / LLAVE DE COMANDO
84 – REPRODUCTOR DE AUDIO / VIDEO
85 – PANTALLAS DE VIDEO
86 – ALTAVOCES
87 – SISTEMA DE PARQUEO / ACCESORIOS
88 – ALERÓN DELANTERO
89 – ALERÓN POSTERIOR / SPOILER
90 – AMORTIGUADOR DE IMPACTO (INTERIOR)
91 – CABLE DE CARGA (HIBRIDOS/ELÉCTRICOS)
92 – ANTENA / BASE DE ANTENA
93 – BATERÍA
94 – PORTA PLACA
95 – PUERTA DE BATERÍA / TAPA DE GAS
96 – TANQUE DE GASOLINA
97 – TREN DELANTERO
98 – SISTEMA DE ESCAPE
99 – MOTOR / OTROS
`.trim()

type Area = { codigo: string; nombre: string }
const allAreas: Area[] = areasRaw.split('\n').map((line) => {
  const [codigoPart, ...rest] = line.split('–')
  const codigo = codigoPart.trim()
  const nombre = rest.join('–').trim()
  return { codigo, nombre }
})

/* ====== Panel lateral (búsqueda/lista independiente) ====== */
const queryPanel = ref('')
const panelAreas = computed(() => {
  const q = queryPanel.value.trim().toLowerCase()
  if (!q) return allAreas
  return allAreas.filter(a => a.codigo.toLowerCase().includes(q) || a.nombre.toLowerCase().includes(q))
})

/* Códigos con hotspot 3D para habilitar/deshabilitar */
const hotspotCodes = computed(() => new Set(areasMacro.value.map(a => Number(a.code))))
function hasHotspot(codigo: string) { return hotspotCodes.value.has(Number(codigo)) }

function isActiveCode(codigo: string) {
  return String(areaSeleccionada.value?.code ?? '') === String(Number(codigo))
}

function clickPanelArea(area: Area) {
  if (!hasHotspot(area.codigo)) return
  selectByCodigo(area.codigo)
}

function selectByCodigo(codigo: string) {
  const n = Number(codigo)
  const found = areasMacro.value.find(x => Number(x.code) === n)
  if (found) {
    selectAreaAndFocus(found)
    return
  }
  // Fallback visual (no debería activarse si hasHotspot es false)
  const nombre = allAreas.find(a => a.codigo === codigo)?.nombre || `Área ${codigo}`
  const fake = { id: `code-${codigo}`, code: n, label: nombre, position: '0 0 0' }
  selectAreaAndFocus(fake)
}

/* ==========================
   Visor 360° (dos modos) — opcional (se conserva)
========================== */
const viewerMode = ref<'sequence' | 'glb'>('sequence')

const seqConfig = { path: '/360/auto_', ext: '.jpg', start: 1, count: 36, pad: 2 }
const frames = computed(() =>
  Array.from({ length: seqConfig.count }, (_, i) =>
    `${seqConfig.path}${String(seqConfig.start + i).padStart(seqConfig.pad, '0')}${seqConfig.ext}`
  )
)
const currentFrame = ref(0)
const seqLayer = ref<HTMLElement | null>(null)
let startX = 0, startFrame = 0
const pxPerStep = 8
function clampIndex(i: number) { const m = frames.value.length; return ((i % m) + m) % m }
function onPointerDown(e: PointerEvent) {
  const el = seqLayer.value; if (!el) return
  el.setPointerCapture(e.pointerId); startX = e.clientX; startFrame = currentFrame.value
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
}
function onPointerMove(e: PointerEvent) {
  const dx = e.clientX - startX; const steps = Math.trunc(dx / pxPerStep)
  currentFrame.value = clampIndex(startFrame - steps)
}
function onPointerUp() {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
}
function onWheel(e: WheelEvent) {
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  currentFrame.value = clampIndex(currentFrame.value + (delta > 0 ? 1 : -1))
}
function onFirstFrameLoaded() {
  for (let i = 1; i <= 4; i++) { const img = new Image(); img.src = frames.value[clampIndex(i)] }
}

/* ==========================
   Severidades A&G (sin cambios)
========================== */
type Nivel = 'V3' | 'V2' | 'V1' | 'V1+' | '—'
type Sev = { key: string; label: string; nivel: Nivel; desc: string }

const severidades: Sev[] = [
  { key: 'sev_v3',    label: 'CERO',        nivel: 'V3',  desc: 'No se evidencia daño.' },
  { key: 'sev_v2_l',  label: 'DAÑO LEVE',   nivel: 'V2',  desc: 'Afectación menor, de poca magnitud.' },
  { key: 'sev_v1_m',  label: 'DAÑO MEDIO',  nivel: 'V1',  desc: 'Afectación intermedia, con impacto visible.' },
  { key: 'sev_v1p_g', label: 'DAÑO GRAVE',  nivel: 'V1+', desc: 'Afectación de gran magnitud o estructural.' },
  { key: 'sev_falt',  label: 'FALTANTE',    nivel: '—',   desc: 'Pieza o componente ausente.' },
]
function severityBadgeClass(nivel: Nivel) {
  if (nivel === 'V3')  return 'ag-badge--outline'
  if (nivel === 'V2')  return 'ag-badge'
  if (nivel === 'V1')  return 'ag-badge--solid sev-v1'   // ← amarillo
  if (nivel === 'V1+') return 'ag-badge--solid sev-v1p'  // ← naranja
  return 'badge-muted'
}


/* ==========================
   Zonas específicas / Observación (sin cambios)
========================== */
type ZSpec = { key: string; label: string; desc: string }
const zCells = Array.from({ length: 9 }, (_, i) => `Z${i + 1}`)

const zonasEspecificas: ZSpec[] = [
  { key: 'base',        label: 'BASE',         desc: 'Parte inferior de la pieza.' },
  { key: 'delantero',   label: 'DELANTERO',    desc: 'Parte frontal.' },
  { key: 'posterior',   label: 'POSTERIOR',    desc: 'Parte trasera.' },
  { key: 'derecho',     label: 'DERECHO',      desc: 'Lateral derecho.' },
  { key: 'izquierdo',   label: 'IZQUIERDO',    desc: 'Lateral izquierdo.' },
  { key: 'manija',      label: 'MANIJA',       desc: 'Zona de manija de puerta o maletera.' },
  { key: 'bisel',       label: 'BISEL',        desc: 'Borde decorativo o marco de un componente.' },
  { key: 'cromo',       label: 'CROMO',        desc: 'Partes cromadas.' },
  { key: 'interno',     label: 'INTERNO',      desc: 'Cara interna de la pieza.' },
  { key: 'externo',     label: 'EXTERNO',      desc: 'Cara externa de la pieza.' },
  { key: 'luna',        label: 'LUNA',         desc: 'Zona de vidrio o cristal.' },
  { key: 'ondulacion',  label: 'ONDULACIÓN',   desc: 'Deformación ondulada en superficie.' },
  { key: 'perilla',     label: 'PERILLA',      desc: 'Control o botón.' },
  { key: 'codera',      label: 'CODERA',       desc: 'Apoyabrazos o descansabrazos.' },
  { key: 'lameluna',    label: 'LAME LUNA',    desc: 'Borde de goma que acompaña al vidrio en puertas.' },
  { key: 'aro',         label: 'ARO',          desc: 'Llanta o aro metálico.' },
]

/* ==========================
   Responsabilidad (sin cambios)
========================== */
const observacion = ref('')
const sugerenciasObs = [
  'Corrosión previa en la pieza.',
  'Pintura con repinte no original.',
  'Golpe en maniobra de descarga.',
  'Pieza con reparación antigua.',
]
function appendObs(texto: string) {
  const sep = observacion.value && !observacion.value.endsWith(' ') ? ' ' : ''
  observacion.value = (observacion.value + sep + texto).slice(0, 300)
}

const opcionesResponsabilidad = [
  'SEGURO',
  'TRANSPORTE',
  'LOGÍSTICA',
  'GARANTÍA',
  'SNMP (Sin Ningún Medio Probatorio)',
  'NAVIERA',
  'TERMINAL',
  'ALMACÉN',
  'RECHAZO',
] as const
type Opcion = typeof opcionesResponsabilidad[number]
const responsabilidad = ref<Opcion | null>(null)

const definicionPorOpcion: Record<Opcion, string> = {
  'SEGURO': 'Daño registrado bajo cobertura aseguradora.',
  'TRANSPORTE': 'Daño ocurrido durante el traslado terrestre.',
  'LOGÍSTICA': 'Daño relacionado con la manipulación, carga o descarga.',
  'GARANTÍA': 'Defecto o daño cubierto por garantía de fábrica.',
  'SNMP (Sin Ningún Medio Probatorio)': 'Daño reportado sin evidencia comprobatoria.',
  'NAVIERA': 'Daño atribuido a la compañía naviera durante el embarque/desembarque.',
  'TERMINAL': 'Daño sucedido dentro de instalaciones portuarias o terminales.',
  'ALMACÉN': 'Daño ocurrido en depósito o almacenamiento.',
  'RECHAZO': 'Mercadería rechazada por condiciones de daño.',
}
const opcionesDetalladas = computed(() =>
  opcionesResponsabilidad.map((label) => ({ label, desc: definicionPorOpcion[label] }))
)

/* ==========================
   model-viewer: carga + cámara
========================== */
const modelViewerReady = ref(false)
const mvRef = ref<any | null>(null)

function ensureModelViewer() {
  if (typeof window === 'undefined') return
  // @ts-ignore
  if (window.customElements?.get?.('model-viewer')) { modelViewerReady.value = true; return }
  const script = document.createElement('script')
  script.type = 'module'
  script.src = 'https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js'
  script.onload = () => { modelViewerReady.value = true }
  document.head.appendChild(script)
}

// === radio global que queremos mantener (m) ===
const orbitRadius = ref(8)

// Fija el zoom cuando el GLB YA terminó de cargar
async function onModelLoaded(e: Event) {
  const el = e.target as any
  // Espera a que model-viewer procese el frame siguiente
  await el.updateComplete
  // Usa la distancia ideal del modelo como base y aléjalo un poco más
  const ideal = Number(el?.idealCameraDistance ?? 3)
  orbitRadius.value = Math.max(8.5, ideal * 2.8)

  el.cameraTarget = '0m 0.55m 0m'
  el.cameraOrbit  = `0deg 65deg ${orbitRadius.value}m`
  el.jumpCameraToGoal() // ⬅️ sin esto a veces no aplica de inmediato
}

// Mantén el MISMO zoom al seleccionar un hotspot (solo girar y centrar)
function focusHotspot(a: { position: string }) {
  const el = mvRef.value as any
  if (!el) return
  const { x, y, z } = parsePos(a.position)
  const az = Math.atan2(x, z) * 180 / Math.PI
  const polar = 65

  el.cameraTarget = `${x} ${y} ${z}`
  el.cameraOrbit  = `${Math.round(az)}deg ${polar}deg ${orbitRadius.value}m`
  el.jumpCameraToGoal()
}


onMounted(async () => {
  ensureModelViewer()
  try {
    const res = await fetch('/data/areas.json')
    const data = await res.json()
    areasMacro.value = data.areasMacro || []
  } catch (e) {
    console.warn('No se pudo cargar /data/areas.json', e)
  }
  await nextTick()
  // Zoom inicial más alejado

})
</script>

<!-- Variables de la paleta A&G -->
<style>
:root{
  --ag-primary-50:  #E6F2F6;
  --ag-primary-200: #BFD6DE;
  --ag-primary-700: #004D6B;
}
</style>

<style scoped>
/* ===== Badges A&G ===== */
.ag-badge { background-color: var(--ag-brand-50); color: var(--ag-brand-700); border-color: var(--ag-brand-200); }
.ag-badge--outline { background-color: transparent; color: var(--ag-brand-700); border-color: var(--ag-brand-200); }
.ag-badge--solid { background-color: var(--ag-brand-700); color: #fff; border-color: var(--ag-brand-700); }
.badge-muted { @apply bg-gray-50 text-gray-600 border-gray-200; }
.badge-disabled { @apply bg-gray-200 text-gray-500 border-gray-300; }

.code-badge { @apply inline-flex items-center justify-center min-w-[2.5rem] h-5 rounded-md px-2 text-[11px] font-mono font-semibold border; }
.tabnums { font-variant-numeric: tabular-nums; }
.title-text { @apply text-[13px] font-semibold text-gray-900 leading-snug; }
.desc-text  { @apply text-[12px] md:text-[13px] text-gray-700 leading-snug; }
.clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.hover\:shadow-xs:hover { box-shadow: 0 1px 2px rgba(0,0,0,0.04); }

/* ===== Panel lateral ===== */
.panel-list { @apply max-h-[520px] overflow-auto rounded-lg border bg-white; }
.panel-item { @apply w-full text-left flex items-center gap-2 px-3 py-2 border-b border-gray-100 transition; }
.panel-item:hover:not(:disabled) { @apply bg-gray-50; }
.panel-item.is-active { background: color-mix(in srgb, var(--ag-brand-50) 75%, white); }
.panel-item.no-3d { @apply opacity-70 cursor-not-allowed; }
.panel-item:disabled { pointer-events: none; }
.muted { @apply text-xs text-gray-500 px-3 py-2; }

/* ===== Zonas grid ===== */
.zone-cell { @apply w-16 h-16 grid place-items-center rounded-md border; }

/* ===== Hotspots ===== */
.hotspot-btn {
  width: 18px; height: 18px; border-radius: 9999px;
  border: 1px solid var(--ag-brand-200); background: rgba(255,255,255,.95);
  box-shadow: 0 1px 6px rgba(0,0,0,.15); display: grid; place-items: center;
  padding: 0; cursor: pointer; transition: transform .12s ease, background .12s ease;
}
.hotspot-btn:hover { transform: scale(1.12); background: #fff; box-shadow: 0 0 0 3px color-mix(in srgb, var(--ag-brand-700) 18%, transparent), 0 2px 6px rgba(0,0,0,.18); }
.hotspot-btn.is-muted { opacity: 0.15; filter: grayscale(100%); pointer-events: none; }
/* Cuando hay selección, oculta todos menos el seleccionado */
.hotspot-btn.is-hidden-by-selection { display: none !important; }
.hotspot-num { font: 600 10px/1.1 ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--ag-brand-700); }
.hotspot-btn.is-selected{
  background: var(--ag-brand-700);
  border-color: var(--ag-brand-700);
  box-shadow: 0 0 0 2px rgba(0,0,0,.05), 0 2px 8px rgba(0,0,0,.20);
}
.hotspot-btn.is-selected .hotspot-num{ color:#fff; }

/* Overlay */
.mv-overlay {
  position: absolute; right: .5rem; bottom: .5rem;
  font-size: 12px; background: rgba(255,255,255,.85);
  border: 1px solid #e5e7eb; border-radius: .5rem;
  padding: .25rem .5rem; backdrop-filter: blur(4px);
}

.mv-actions {
  position: absolute;
  top: .5rem;
  right: .5rem;
  display: flex;
  gap: .5rem;
  z-index: 10;
}

.mv-clear-btn {
  padding: .35rem .6rem;
  font-size: 12px;
  border-radius: .5rem;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #111827;
  box-shadow: 0 1px 4px rgba(0,0,0,.06);
  cursor: pointer;
  transition: background .12s ease, transform .06s ease;
}
.mv-clear-btn:hover { background: #f9fafb; }
.mv-clear-btn:active { transform: translateY(1px); }
.ag-heading { font-family: "Syne", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; letter-spacing: .1px; }
.body-text  { font-family: "DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; }
/* === Patch de color para los códigos (chips de la lista) === */
/* Fuerza los colores de marca por encima del reset de .code-badge */
.code-badge.ag-badge {
  background-color: var(--ag-brand-50);
  color: var(--ag-brand-700);
  border: 1px solid var(--ag-brand-200);
}

/* Si usas las variantes outline/solid en otros lados */
.code-badge.ag-badge--outline {
  background: transparent;
  color: var(--ag-brand-700);
  border: 1px solid var(--ag-brand-200);
}
.code-badge.ag-badge--solid {
  background: var(--ag-brand-700);
  color: #fff;
  border: 1px solid var(--ag-brand-700);
}

/* Deshabilitados (los que no tienen hotspot 3D) */
.code-badge.badge-disabled {
  background: #EEF2F4;      /* gris suave */
  color: #94A3B8;           /* slate-400 */
  border: 1px solid #E2E8F0;/* slate-200 */
}

/* Fila activa: leve realce con paleta de marca */
.panel-item.is-active {
  background: color-mix(in srgb, var(--ag-brand-50) 75%, white);
}
.panel-item.is-active .code-badge.ag-badge {
  background: color-mix(in srgb, var(--ag-brand-50) 85%, white);
  border-color: var(--ag-brand-200);
}
/* V1 = Amarillo (texto oscuro para contraste) */
.chip.sev-v1{
  background: #FFAF1D !important;   /* amarillo de guía */
  border-color: #FFAF1D !important;
  color: #0F172A !important;         /* texto oscuro legible */
}

/* V1+ = Naranja (texto blanco) */
.chip.sev-v1p{
  background: #FF6800 !important;    /* naranja de guía */
  border-color: #FF6800 !important;
  color: #FFFFFF !important;
}

</style>
