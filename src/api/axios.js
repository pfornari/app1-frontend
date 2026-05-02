import axios from 'axios'

const api = axios.create({
  baseURL: 'https://agroconexion.com.ar',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor de request: agrega el token JWT
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor de response: maneja errores 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config

    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = sessionStorage.getItem('refresh_token')

      if (refresh) {
        try {
          const res = await axios.post(
            'https://api.agroconexion.com.ar/api/token/refresh/',
            { refresh }
          )
          sessionStorage.setItem('access_token', res.data.access)
          original.headers.Authorization = `Bearer ${res.data.access}`
          return api(original)
        } catch {
          sessionStorage.removeItem('access_token')
          sessionStorage.removeItem('refresh_token')
          window.location.href = '/login'
        }
      } else {
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export default api