// src/services/danos-join.ts
import axios from 'axios'
import { getToken } from './auth'
import { endpoints } from './api'

/** ====== Ajustes de performance ====== */
const DEFAULT_RESOLVE_MODEL = true         // ponlo en false si quieres SOLO VIN al cargar
const MODEL_CONCURRENCY = 6                // llamadas simultáneas a registro-general
const CACHE_TTL_MS = 1000 * 60 * 60 * 24   // 24h de TTL para marca/modelo

/** ====== Cache (memoria + localStorage con TTL) ====== */
type MM = { marca: string|null, modelo: string|null }
type MMCached = MM & { ts: number }
const mmMemo = new Map<string, MMCached>()
const LS_KEY = 'mmCache_v1'

function loadLS(): Record<string, MMCached> {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') } catch { return {} }
}
function saveLS(obj: Record<string, MMCached>) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(obj)) } catch {}
}
function getFromCache(vin: string): MM | null {
  const now = Date.now()

  // memoria
  const m = mmMemo.get(vin)
  if (m && now - m.ts < CACHE_TTL_MS) return { marca: m.marca, modelo: m.modelo }

  // localStorage
  const ls = loadLS()
  const e = ls[vin]
  if (e && now - e.ts < CACHE_TTL_MS) {
    mmMemo.set(vin, e)
    return { marca: e.marca, modelo: e.modelo }
  }
  return null
}
function setInCache(vin: string, mm: MM) {
  const e: MMCached = { ...mm, ts: Date.now() }
  mmMemo.set(vin, e)
  const ls = loadLS()
  ls[vin] = e
  saveLS(ls)
}

/** ====== Limitador de concurrencia simple ====== */
async function withConcurrency<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>,
) {
  let i = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const cur = items[i++]
      try { await worker(cur) } catch {}
    }
  })
  await Promise.all(runners)
}

/** ====== Normalización ====== */
export function normalizeDano(r: any) {
  const n: any = { ...r }
  n.tipo_dano = r?.tipo_dano ?? r?.tipo ?? null
  n.area_dano = r?.area_dano ?? r?.area ?? null
  n.severidad = r?.severidad ?? null
  n.descripcion = r?.descripcion ?? r?.observacion ?? null
  n.responsabilidad = r?.responsabilidad ?? null
  n.n_documento = r?.n_documento ?? r?.documento ?? null
  n.condicion = r?.condicion ?? null
  n.zonas = Array.isArray(r?.zonas) ? r.zonas : []
  n.imagenes = Array.isArray(r?.imagenes) ? r.imagenes : []
  n.create_at = r?.create_at ?? r?.created_at ?? r?.fecha ?? null
  n.vin = r?.vin ?? r?.num_vin ?? r?.numero_vin ?? null
  n.marca = r?.marca ?? null
  n.modelo = r?.modelo ?? null
  return n
}

/** ====== Hidratación VIN + (opcional) modelo/marca ====== */
export async function hydrateVins(
  list: any[],
  opts: { resolveModel?: boolean } = {},
) {
  if (!Array.isArray(list) || list.length === 0) return

  const resolveModel = opts.resolveModel ?? DEFAULT_RESOLVE_MODEL
  const token = await getToken()
  const headers = { Authorization: `Bearer ${token}` }

  // 1) Obtener VIN por condicion.id (solo si no trae vin)
  const condIds: number[] = Array.from(
    new Set(
      list
        .filter((r) => !r.vin && r?.condicion?.id != null)
        .map((r) => Number(r.condicion.id))
        .filter((x) => Number.isFinite(x))
    )
  )

  const condIdToVin = new Map<number, string>()
  await Promise.all(
    condIds.map(async (cid) => {
      // detail
      try {
        const r1 = await axios.get(endpoints.registroVinDetail(cid), { headers })
        const vin = r1?.data?.vin || r1?.data?.VIN
        if (vin) { condIdToVin.set(cid, vin); return }
      } catch {}

      // ?id=
      try {
        const r2 = await axios.get(endpoints.registroVinByIdQuery(cid), { headers })
        const first = Array.isArray(r2?.data?.results) ? r2.data.results[0] : null
        const vin = first?.vin || first?.VIN
        if (vin) { condIdToVin.set(cid, vin); return }
      } catch {}

      // ?search=
      try {
        const r3 = await axios.get(endpoints.registroVinSearch(cid), { headers })
        const first = Array.isArray(r3?.data?.results) ? r3.data.results[0] : null
        const vin = first?.vin || first?.VIN
        if (vin) { condIdToVin.set(cid, vin); return }
      } catch {}
    })
  )

  for (const r of list) {
    if (!r.vin && r?.condicion?.id != null) {
      const v = condIdToVin.get(Number(r.condicion.id))
      if (v) r.vin = v
    }
  }

  if (!resolveModel) return // ⚡ modo rápido: solo VIN

  /// 2) Modelo por VIN con batch + cache + concurrencia limitada
const vins = Array.from(new Set(list.map((r) => r?.vin).filter(Boolean))) as string[]

type MM = { marca: string|null, modelo: string|null }
const CACHE_TTL_MS = 1000 * 60 * 60 * 24
const MODEL_CONCURRENCY = 6
const mmMemo = new Map<string, { ts: number } & MM>()
const LS_KEY = 'mmCache_v1'

function loadLS(): Record<string, { ts: number } & MM> {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') } catch { return {} }
}
function saveLS(obj: Record<string, { ts: number } & MM>) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(obj)) } catch {}
}
function getFromCache(vin: string): MM | null {
  const now = Date.now()
  const m = mmMemo.get(vin)
  if (m && now - m.ts < CACHE_TTL_MS) return { marca: m.marca, modelo: m.modelo }
  const ls = loadLS()
  const e = ls[vin]
  if (e && now - e.ts < CACHE_TTL_MS) { mmMemo.set(vin, e); return { marca: e.marca, modelo: e.modelo } }
  return null
}
function setInCache(vin: string, mm: MM) {
  const e = { ...mm, ts: Date.now() }
  mmMemo.set(vin, e)
  const ls = loadLS()
  ls[vin] = e
  saveLS(ls)
}

const cached: Record<string, MM> = {}
const toResolve: string[] = []
for (const v of vins) {
  const c = getFromCache(v)
  if (c) cached[v] = c
  else toResolve.push(v)
}

// aplica cache inmediato a la lista
for (const r of list) {
  if (r?.vin && cached[r.vin]) {
    if (!r.modelo) r.modelo = cached[r.vin].modelo
    if (!r.marca)  r.marca  = cached[r.vin].marca
  }
}

// 2.1 Intento batch (una llamada) con vin__in y, si falla, VIN__in
async function tryBatch(vinList: string[]) {
  if (vinList.length === 0) return new Set<string>()
  const resolved = new Set<string>()
  try {
    const r = await axios.get(endpoints.registroGeneralBatchVinIn(vinList), { headers })
    const arr = Array.isArray(r?.data?.results) ? r.data.results : []
    for (const it of arr) {
      const vinKey = it?.VIN ?? it?.vin ?? it?.Num_VIN ?? it?.NUM_VIN
      const mm: MM = {
        marca:  it?.MARCA ?? it?.marca ?? null,
        modelo: it?.MODELO ?? it?.modelo ?? null,
      }
      if (vinKey) { setInCache(vinKey, mm); resolved.add(String(vinKey)) }
    }
    return resolved
  } catch { /* ignore */ }

  try {
    const r = await axios.get(endpoints.registroGeneralBatchVINIn(vinList), { headers })
    const arr = Array.isArray(r?.data?.results) ? r.data.results : []
    for (const it of arr) {
      const vinKey = it?.VIN ?? it?.vin ?? it?.Num_VIN ?? it?.NUM_VIN
      const mm: MM = {
        marca:  it?.MARCA ?? it?.marca ?? null,
        modelo: it?.MODELO ?? it?.modelo ?? null,
      }
      if (vinKey) { setInCache(vinKey, mm); resolved.add(String(vinKey)) }
    }
    return resolved
  } catch { /* ignore */ }

  return new Set<string>()
}

const batchResolved = await tryBatch(toResolve)
const pending = toResolve.filter(v => !batchResolved.has(v))

// 2.2 Fallback: individuales con concurrencia limitada
async function withConcurrency<T>(arr: T[], limit: number, worker: (x:T)=>Promise<void>) {
  let i = 0
  const runners = Array.from({ length: Math.min(limit, arr.length) }, async () => {
    while (i < arr.length) { const cur = arr[i++]; await worker(cur) }
  })
  await Promise.all(runners)
}

await withConcurrency(pending, MODEL_CONCURRENCY, async (vin) => {
  try {
    const rg = await axios.get(endpoints.registroGeneralSearch(vin), { headers })
    const first = Array.isArray(rg?.data?.results) ? rg.data.results[0] : null
    const mm: MM = {
      marca:  first?.MARCA ?? first?.marca ?? null,
      modelo: first?.MODELO ?? first?.modelo ?? null,
    }
    setInCache(vin, mm)
  } catch {
    setInCache(vin, { marca: null, modelo: null })
  }
})

// 2.3 Inyecta resultado a la lista
for (const r of list) {
  if (!r?.vin) continue
  const mm = getFromCache(r.vin)
  if (!mm) continue
  if (!r.modelo) r.modelo = mm.modelo
  if (!r.marca)  r.marca  = mm.marca
}
}
