import axios from 'axios'

function getOrCreateUserId() {
  let id = localStorage.getItem('daily_uid')
  if (!id) {
    id = 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
    localStorage.setItem('daily_uid', id)
  }
  return id
}

export const userId = getOrCreateUserId()

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'x-user-id': userId },
})

export default api
