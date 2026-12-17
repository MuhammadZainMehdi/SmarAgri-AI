import axios from 'axios'

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/+$/, '')

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData && config.headers) {
    delete config.headers['Content-Type']
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError = {
      message:
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        'An unexpected network error occurred.',
      status: error.response?.status ?? null,
      data: error.response?.data ?? null,
    }
    return Promise.reject(normalizedError)
  },
)

export const healthService = {
  checkHealth: () => apiClient.get('/api/health', { timeout: 10000 }),
}

export const chatbotService = {
  askQuestion: (question, topK = 5) =>
    apiClient.post('/api/chat', { question, top_k: topK }, { timeout: 90000 }),
}

export const diseaseService = {
  getSupportedCrops: () => apiClient.get('/api/disease/crops'),
  predictDisease: (crop, imageFile) => {
    const formData = new FormData()
    formData.append('crop', crop)
    formData.append('file', imageFile)
    return apiClient.post('/api/disease/predict', formData, { timeout: 90000 })
  },
}

export const irrigationService = {
  getStatus: () => apiClient.get('/api/irrigation/status', { timeout: 15000 }),
  predictIrrigation: (payload) =>
    apiClient.post('/api/irrigation/predict', payload),
}

export default apiClient
