import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sb_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Only redirect to signin if we're not already trying to log in
    if (err.response?.status === 401 && !err.config.url.includes('/auth/login')) {
      localStorage.removeItem('sb_token')
      window.location.href = '/signin'
    }
    return Promise.reject(err)
  }
)

// Auth
export const register = (data) => api.post('/auth/register', data)
export const login = (data) => api.post('/auth/login', data)
export const verifyEmail = (data) => api.post('/auth/verify-email', data)
export const resendOtp = (data) => api.post('/auth/resend-otp', data)
export const forgotPassword = (data) => api.post('/auth/forgot-password', data)
export const resetPassword = (data) => api.post('/auth/reset-password', data)
export const getMe = () => api.get('/auth/me')

// Stories
export const generateStory = (data) => api.post('/stories/generate', data)
export const listStories = (params) => api.get('/stories/', { params })
export const getStory = (id) => api.get(`/stories/${id}`)
export const deleteStory = (id) => api.delete(`/stories/${id}`)
export const getStoryTTS = (id) => api.get(`/stories/${id}/tts`)
