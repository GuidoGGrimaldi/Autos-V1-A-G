import axios from 'axios'
import { getToken } from './auth'

const API_BASE_URL = 'https://www.aygajustadores.com/api/v1'

export async function fetchVinsByEmbarque(embarqueId: number, limit = 25, offset = 0) {
  const token = await getToken()

  const url = `${API_BASE_URL}/autos/registro-general/?embarque_id=${embarqueId}&limit=${limit}&offset=${offset}`

  const res = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return res.data
}
