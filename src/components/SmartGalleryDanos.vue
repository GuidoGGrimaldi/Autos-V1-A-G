<template>
  <div class="sg">
    <!-- STRIP de miniaturas (opcional si lo usas embebido) -->
    <div class="sg-strip" :class="{ dense }" v-if="showStrip && items?.length">
      <button
        v-for="(it, i) in items"
        :key="i"
        type="button"
        class="sg-thumb"
        @click="open(i)"
        :title="it.alt || ''"
      >
        <img :src="it.thumb || it.src" alt="" loading="lazy" @error="onImgError" />
        <!-- Chip en miniatura (opcional) -->
        <span v-if="showChipThumb && tagOf(it)" :class="['sg-chip', condTone(tagOf(it))]">
          {{ tagOf(it) }}
        </span>
        <!-- Stamp de fecha/hora en miniatura -->
        <span v-if="!hideThumbStamp && it.time" class="sg-stamp">{{ it.time }}</span>
      </button>
    </div>

    <!-- VISOR -->
    <VaModal v-model="state.open" size="auto" hide-default-actions>
      <div class="sg-viewer" v-if="items && items.length">
        <button class="sg-nav prev" @click="prev" aria-label="Anterior">‹</button>
        <img :src="curr.src" class="sg-big" alt="" />
        <button class="sg-nav next" @click="next" aria-label="Siguiente">›</button>

        <!-- Barra flotante inferior (chip + stamp dentro del visor) -->
        <div class="sg-viewer-bar">
          <span v-if="showChipViewer && tagOf(curr)" :class="['sg-chip', condTone(tagOf(curr))]">
            {{ tagOf(curr) }}
          </span>
          <span v-if="!hideViewerStamp && curr.time" class="sg-stamp">{{ curr.time }}</span>
        </div>

        <!-- Thumbs chicas dentro del visor -->
        <div class="sg-thumbs">
          <button
            v-for="(it, i) in items"
            :key="i"
            type="button"
            class="sg-mini"
            :class="{ active: i === state.index }"
            @click="state.index = i"
            :title="it.alt || ''"
          >
            <img :src="it.thumb || it.src" alt="" loading="lazy" />
          </button>
        </div>
      </div>
    </VaModal>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, watch, onMounted, onBeforeUnmount } from 'vue'

type GItem = {
  src: string
  thumb?: string
  time?: string | null
  tag?: string | null
  cond?: string | null
  alt?: string
}

const props = withDefaults(defineProps<{
  items: GItem[]
  visible?: boolean
  startIndex?: number
  dense?: boolean
  showChipThumb?: boolean
  showChipViewer?: boolean
  hideThumbStamp?: boolean
  hideViewerStamp?: boolean
  showStrip?: boolean        // <— nuevo
}>(), {
  items: () => [],
  visible: false,
  startIndex: 0,
  dense: false,
  showChipThumb: false,
  showChipViewer: true,
  hideThumbStamp: false,
  hideViewerStamp: false,
  showStrip: false,          // <— por defecto NO muestra la tira
})

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'update:startIndex', value: number): void
}>()

/** Estado interno sincronizado con props */
const state = reactive({ open: !!props.visible, index: clampIndex(props.startIndex) })
const curr = computed(() => props.items[state.index] || { src: '' })

/** ===== sincr. padre ⇄ hijo ===== */
watch(() => props.visible, (v) => { state.open = !!v })
watch(() => state.open, (v) => emit('update:visible', v))

watch(() => props.startIndex, (i) => {
  const n = clampIndex(i)
  if (Number.isFinite(n)) state.index = n
})

watch(() => props.items?.length, () => {
  // Si cambian items, re-clamp del índice
  state.index = clampIndex(state.index)
})

/** ===== accesos de teclado ===== */
function onKey(e: KeyboardEvent) {
  if (!state.open) return
  if (e.key === 'Escape') state.open = false
  if (e.key === 'ArrowLeft') prev()
  if (e.key === 'ArrowRight') next()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

/** ===== API pública (por si quieres abrir programáticamente) ===== */
function open(i = 0) { state.index = clampIndex(i); state.open = true; emit('update:startIndex', state.index) }
function prev() { state.index = (state.index - 1 + props.items.length) % Math.max(props.items.length, 1) }
function next() { state.index = (state.index + 1) % Math.max(props.items.length, 1) }
function onImgError(e: Event) { (e.target as HTMLImageElement).setAttribute('style','display:none') }

function tagOf(it: GItem) { return (it.tag || it.cond || '').toString().trim() || null }
function condTone(str?: string | null) {
  const c = (str || '').toLowerCase()
  if (c.includes('puerto')) return 'sg-chip--info'
  if (c.includes('pdi'))    return 'sg-chip--secondary'
  if (c.includes('almac'))  return 'sg-chip--primary'
  return 'sg-chip--primary'
}
function clampIndex(i: unknown) {
  const n = Math.max(0, Math.min(Number(i) || 0, Math.max(props.items.length - 1, 0)))
  return n
}

/** expose opcional */
defineExpose({ open, prev, next })
</script>

<style scoped>
.sg-strip{ display:flex; gap:12px; overflow-x:auto; overflow-y:hidden; padding-bottom:4px;
  scroll-snap-type:x proximity; scrollbar-width:thin }
.sg-strip::-webkit-scrollbar{ height:8px }
.sg-strip::-webkit-scrollbar-thumb{ background:#cbd5e1; border-radius:999px }
.sg-strip.dense{ gap:8px }

.sg-thumb{ position:relative; flex:0 0 auto; width:160px; height:110px;
  border-radius:10px; overflow:hidden; border:1px solid #e5e7eb; background:#f8fafc; scroll-snap-align:start }
.sg-thumb img{ width:100%; height:100%; object-fit:cover; display:block }

/* Chip base */
.sg-chip{
  position:absolute; left:8px; top:8px;
  font-size:11px; line-height:1; padding:6px 8px; border-radius:999px;
  border:1px solid transparent;
}
/* Paletas para que coincida con afuera */
.sg-chip--info{ background:#e0f2fe; border-color:#bae6fd; color:#075985 }       /* PUERTO */
.sg-chip--secondary{ background:#f1f5f9; border-color:#e2e8f0; color:#334155 }  /* PDI */
.sg-chip--primary{ background:#eef2ff; border-color:#c7d2fe; color:#1e3a8a }    /* otros */

.sg-stamp{
  position:absolute; right:8px; bottom:8px;
  font-size:11px; line-height:1; padding:6px 8px; border-radius:8px;
  background:#ffffffcc; color:#0f172a; border:1px solid #e5e7eb;
}

/* VISOR */
.sg-viewer{ position:relative; display:flex; flex-direction:column; align-items:center; gap:12px }
.sg-big{ max-width:82vw; max-height:72vh; object-fit:contain; border-radius:8px; outline:2px solid #1111 }

.sg-viewer-bar{
  position:absolute; left:12px; bottom:12px; right:12px;
  display:flex; align-items:center; justify-content:space-between; pointer-events:none;
}
.sg-viewer-bar .sg-chip{ position:static; pointer-events:auto }
.sg-viewer-bar .sg-stamp{ position:static; pointer-events:auto }

.sg-nav{
  position:absolute; top:50%; transform:translateY(-50%);
  font-size:28px; width:40px; height:40px; border-radius:999px; border:1px solid #e5e7eb;
  background:#fff; color:#0f172a; display:flex; align-items:center; justify-content:center
}
.sg-nav.prev{ left:8px } .sg-nav.next{ right:8px }

.sg-thumbs{ display:flex; gap:8px; margin-top:6px; max-width:82vw; overflow:auto; padding-bottom:4px }
.sg-mini{ width:72px; height:48px; border:1px solid #e5e7eb; border-radius:6px; overflow:hidden }
.sg-mini img{ width:100%; height:100%; object-fit:cover }
.sg-mini.active{ outline:2px solid #3b82f6 }
</style>
