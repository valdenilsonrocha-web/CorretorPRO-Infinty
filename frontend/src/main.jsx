import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import './index.css'
import App from './App.jsx'
import { getApiBaseUrl } from './config/api.config'

const apiBaseUrl = getApiBaseUrl()

axios.defaults.baseURL = apiBaseUrl

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers || {}
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

if (typeof window !== 'undefined' && window.fetch) {
  const originalFetch = window.fetch.bind(window)

  window.fetch = (input, init = {}) => {
    try {
      const url = typeof input === 'string' ? input : input?.url
      const isRelativeApiRequest = typeof url === 'string' && (url.startsWith('/api/') || url === '/api' || url.startsWith('/health'))
      const isAbsoluteApiRequest = typeof url === 'string' && url.startsWith(apiBaseUrl)
      const isApiRequest = isRelativeApiRequest || isAbsoluteApiRequest
      if (!isApiRequest) {
        return originalFetch(input, init)
      }

      const token = localStorage.getItem('token')
      const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined))

      if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`)
      }

      if (input instanceof Request) {
        const request = new Request(input, { ...init, headers })
        return originalFetch(request)
      }

      return originalFetch(input, { ...init, headers })
    } catch (error) {
      return originalFetch(input, init)
    }
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

