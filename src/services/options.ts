// src/services/options.ts
import axios from 'axios'
import { getToken } from './auth'
import { endpoints } from './api'

export async function fetchEmbarqueOptions() {
  const token = await getToken()

  const response = await axios.get(endpoints.embarqueOptions(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return response.data
}
