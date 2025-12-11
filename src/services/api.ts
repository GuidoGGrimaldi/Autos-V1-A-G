// src/services/api.ts
import axios from 'axios'

export const API_BASE_URL = 'https://www.aygajustadores.com/api/v1'

export const endpoints = {
  // Auth
  login: `${API_BASE_URL}/token/`,
  refresh: `${API_BASE_URL}/token/refresh/`,
  checkAuth: `${API_BASE_URL}/check-auth/`,

  // Embarques
  embarques: () => `${API_BASE_URL}/autos/embarques/`,
  embarqueOptions: () => `${API_BASE_URL}/autos/embarques/options/`,

  // Daños
  danos: () => `${API_BASE_URL}/autos/danos/`,
  danosOptions: () => `${API_BASE_URL}/autos/danos/options/`,

  // ✅ VIN por condicion.id (id de registro) y Modelo/Marca por VIN
  registroVinDetail: (id: number | string) => `${API_BASE_URL}/autos/registro-vin/${id}/`,
  registroVinSearch: (q: string | number) => `${API_BASE_URL}/autos/registro-vin/?search=${encodeURIComponent(String(q))}`,
  registroVinByIdQuery: (id: number | string) => `${API_BASE_URL}/autos/registro-vin/?id=${encodeURIComponent(String(id))}`,

  registroGeneralSearch: (vin: string) =>
    `${API_BASE_URL}/autos/registro-general/?search=${encodeURIComponent(vin)}`,
  registroGeneralBatchVinIn: (vins: string[]) =>
    `${API_BASE_URL}/autos/registro-general/?vin__in=${encodeURIComponent(vins.join(','))}&limit=${vins.length}`,
  registroGeneralBatchVINIn: (vins: string[]) =>
    `${API_BASE_URL}/autos/registro-general/?VIN__in=${encodeURIComponent(vins.join(','))}&limit=${vins.length}`,
}

// Cliente HTTP base
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
})

export default api
