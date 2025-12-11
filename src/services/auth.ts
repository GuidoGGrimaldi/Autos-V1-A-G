// src/services/auth.ts
import axios from 'axios'
import { endpoints } from './api'

const credentials = {
  username: 'ggrimaldim',
  password: 'lapelote0207',
}

let cachedToken: string | null = null

export async function getToken(): Promise<string> {
  if (cachedToken) return cachedToken

  try {
    const response = await axios.post(endpoints.login, credentials)
    const { access } = response.data
    cachedToken = access
    return access
  } catch (error) {
    console.error('Error al obtener el token:', error)
    throw error
  }
}
