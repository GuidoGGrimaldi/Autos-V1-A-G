// src/services/tokenManager.ts
let accessToken: string | null = null
let refreshToken: string | null = null

export function setTokens(access: string, refresh: string) {
  accessToken = access
  refreshToken = refresh
}

export function getAccessToken() {
  return accessToken
}

export function getRefreshToken() {
  return refreshToken
}
