import axios from 'axios'
import { getToken } from './auth'
import { endpoints } from './api'

// Obtener lista de embarques con filtros y paginación
export default async function fetchEmbarques(limit = 25, offset = 0, filtros = {}) {
  const token = await getToken()

  const params = new URLSearchParams()
  params.append('limit', limit.toString())
  params.append('offset', offset.toString())

  if (filtros.marca_id) params.append('marca_id', filtros.marca_id)
  if (filtros.origen_id) params.append('origen_id', filtros.origen_id)
  if (filtros.nave_descarga_id) params.append('nave_descarga_id', filtros.nave_descarga_id)

  const url = `${endpoints.embarques()}?${params.toString()}`
  console.log('URL con filtros:', url)

  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return response.data
}

// Obtener embarque individual por ID
export async function fetchEmbarqueById(id: number) {
  const token = await getToken()
  const url = `${endpoints.embarques()}${id}/`

  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return response.data
}
