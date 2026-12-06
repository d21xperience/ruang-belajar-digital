import { API_BASE_URL, AUTH_STORAGE_KEYS } from '../config/app'

function buildUrl(path, params) {
  const base = API_BASE_URL || window.location.origin
  const url = new URL(path, base)

  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value))
      }
    })
  }

  return API_BASE_URL ? url.toString() : url.pathname + url.search
}

function buildHeaders(extra = {}) {
  const headers = { 'Content-Type': 'application/json', ...extra }
  const token = localStorage.getItem(AUTH_STORAGE_KEYS.token)

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

async function request(method, path, { body, params, headers } = {}) {
  let response

  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers: buildHeaders(headers),
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (networkError) {
    const err = new Error('Tidak dapat terhubung ke server. Periksa koneksi Anda.')
    err.code = 'NETWORK_ERROR'
    err.cause = networkError
    throw err
  }

  const contentType = response.headers.get('content-type') || ''
  let payload = null

  if (contentType.includes('application/json')) {
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    const err = new Error(payload?.message || `Permintaan gagal (HTTP ${response.status}).`)
    err.status = response.status
    err.code = payload?.code || null
    err.errors = payload?.errors || null
    err.payload = payload
    throw err
  }

  return payload
}

export function httpGet(path, options) {
  return request('GET', path, options)
}

export function httpPost(path, body, options = {}) {
  return request('POST', path, { ...options, body })
}

export function httpPut(path, body, options = {}) {
  return request('PUT', path, { ...options, body })
}

export function httpDelete(path, options) {
  return request('DELETE', path, options)
}
