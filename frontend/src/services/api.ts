import axios from 'axios'
import type { Attendee, Speaker, Session, DesignationBreakdown } from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add request interceptor to include auth token for protected endpoints
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token')
    // Add token for admin-protected endpoints
    if (token) {
      const url = config.url || ''
      const method = config.method?.toLowerCase() || ''
      const isProtectedEndpoint = 
        (url.includes('/attendees') && method === 'get' && url !== '/attendees/count') ||
        url.includes('/attendees/designation-breakdown') ||
        (url.includes('/speakers') && ['post', 'put', 'delete'].includes(method)) ||
        (url.includes('/sessions') && ['post', 'put', 'delete'].includes(method))
      
      if (isProtectedEndpoint) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token')
      if (window.location.pathname !== '/admin') {
        window.location.href = '/admin'
      }
    }
    return Promise.reject(error)
  }
)

// Attendees API
export const attendeesApi = {
  getAll: async (): Promise<Attendee[]> => {
    const response = await api.get<Attendee[]>('/attendees')
    return response.data
  },
  
  create: async (attendee: Omit<Attendee, 'id'>): Promise<Attendee> => {
    const response = await api.post<Attendee>('/attendees', attendee)
    return response.data
  },
  
  getCount: async (): Promise<number> => {
    const response = await api.get<{ count: number }>('/attendees/count')
    return response.data.count
  },
  
  getByDesignation: async (): Promise<DesignationBreakdown[]> => {
    const response = await api.get<DesignationBreakdown[]>('/attendees/designation-breakdown')
    return response.data
  },
}

// Speakers API
export const speakersApi = {
  getAll: async (): Promise<Speaker[]> => {
    const response = await api.get<Speaker[]>('/speakers')
    return response.data
  },
  
  getById: async (id: string): Promise<Speaker> => {
    const response = await api.get<Speaker>(`/speakers/${id}`)
    return response.data
  },
  
  create: async (speaker: Omit<Speaker, 'id'>): Promise<Speaker> => {
    const response = await api.post<Speaker>('/speakers', speaker)
    return response.data
  },
  
  update: async (id: string, speaker: Partial<Speaker>): Promise<Speaker> => {
    const response = await api.put<Speaker>(`/speakers/${id}`, speaker)
    return response.data
  },
  
  delete: async (id: string): Promise<void> => {
    await api.delete(`/speakers/${id}`)
  },
}

// Sessions API
export const sessionsApi = {
  getAll: async (): Promise<Session[]> => {
    const response = await api.get<Session[]>('/sessions')
    return response.data
  },
  
  getById: async (id: string): Promise<Session> => {
    const response = await api.get<Session>(`/sessions/${id}`)
    return response.data
  },
  
  create: async (session: Omit<Session, 'id'>): Promise<Session> => {
    const response = await api.post<Session>('/sessions', session)
    return response.data
  },
  
  update: async (id: string, session: Partial<Session>): Promise<Session> => {
    const response = await api.put<Session>(`/sessions/${id}`, session)
    return response.data
  },
  
  delete: async (id: string): Promise<void> => {
    await api.delete(`/sessions/${id}`)
  },
}

// Admin API
export const adminApi = {
  login: async (password: string): Promise<{ token: string }> => {
    const response = await api.post<{ token: string }>('/admin/login', { password })
    return response.data
  },
}

export default api

