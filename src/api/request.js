/**
 * 统一请求封装：代理到本机 NeteaseCloudMusicApi (http://localhost:3000)
 * 支持 GET（query 参数）与 POST（x-www-form-urlencoded 表单参数）
 */
export async function request(url, params = {}, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const isPost = method === 'POST'

  const query = new URLSearchParams()
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.append(key, String(value))
    }
  })
  const qs = query.toString()
  const fullUrl = '/api' + url + (!isPost && qs ? '?' + qs : '')

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), options.timeout || 12000)

  try {
    const res = await fetch(fullUrl, {
      method,
      signal: controller.signal,
      headers: isPost
        ? { 'Content-Type': 'application/x-www-form-urlencoded' }
        : { 'Content-Type': 'application/json' },
      body: isPost ? qs : undefined,
    })
    const data = await res.json()
    return data
  } catch (err) {
    console.warn('[API 请求失败]', url, err.message || err)
    return null
  } finally {
    clearTimeout(timer)
  }
}
