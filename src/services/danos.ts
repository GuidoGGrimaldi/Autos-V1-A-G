// src/services/danos.ts
import axios from 'axios'
import { getToken } from './auth'
import { endpoints } from './api'
import { normalizeDano, hydrateVins } from './danos-join'

export type DanosFiltros = {
  search?: string
  severidad?: string
  marca?: string | number
  embarque_id?: string | number
  [k: string]: any
}

export default async function fetchDanos(
  limit = 25,
  offset = 0,
  filtros: DanosFiltros = {},
) {
  const token = await getToken()

  const params = new URLSearchParams()
  params.set('limit', String(limit))
  params.set('offset', String(offset))
  Object.entries(filtros).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.append(k, String(v))
  })

  const url = `${endpoints.danos()}?${params.toString()}`
  const { data } = await axios.get(url, {
    headers: { Authorization: `Bearer ${token}` },
  })

  const raw = Array.isArray(data) ? data : (data.results || [])
  const list = raw.map((r: any) => {
    const n = normalizeDano(r)
    // añadimos 'fecha' para que calce con tu tabla
    n.fecha = r.fecha || r.fecha_registro || r.created_at || r.create_at || null
    n.fotos_count = r.fotos_count ?? (Array.isArray(n.imagenes) ? n.imagenes.length : 0)
    return n
  })

  // 🔥 completa VIN para los que no lo traen
await hydrateVins(list, { resolveModel: true })   // VIN + modelo/marca (optimizado)

  const count = (Array.isArray(data) ? list.length : data.count) ?? list.length
  return { results: list, count }
}

export async function fetchDanosOptions() {
  try {
    const token = await getToken()
    const { data } = await axios.get(endpoints.danosOptions(), {
      headers: { Authorization: `Bearer ${token}` },
    })
    return data || {}
  } catch {
    return {}
  }
}
