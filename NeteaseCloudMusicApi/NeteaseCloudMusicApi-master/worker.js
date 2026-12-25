// Cloudflare Workers 入口：兼容原 NeteaseCloudMusicApi 的接口路由与加解密逻辑，
// 用 Web Fetch API 替代 Express / axios / Node http，使其可在 Workers 边缘运行时部署。
import crypto from 'node:crypto'
import encrypt from './util/crypto.js'
import config from './util/config.json'
import moduleDefs from './worker-module-defs.js'

const UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1'

const corsHeaders = (origin) => ({
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Allow-Origin': origin || '*',
  'Access-Control-Allow-Headers': 'X-Requested-With, Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Content-Type': 'application/json; charset=utf-8',
})

const jsonResponse = (body, status, origin, setCookies = []) => {
  const headers = corsHeaders(origin)
  if (setCookies.length) headers['Set-Cookie'] = setCookies.join(', ')
  return new Response(JSON.stringify(body), { status, headers })
}

// 与 util/request.js 等价的 Workers 版本，保留 weapi / linuxapi / eapi 加密
const createRequest = async (method, url, data = {}, options = {}) => {
  const headers = { 'User-Agent': options.ua || UA }
  if (method.toUpperCase() === 'POST') {
    headers['Content-Type'] = 'application/x-www-form-urlencoded'
  }
  if (url.includes('music.163.com')) headers['Referer'] = 'https://music.163.com'

  const ip = options.realIP || options.ip || ''
  if (ip) {
    headers['X-Real-IP'] = ip
    headers['X-Forwarded-For'] = ip
  }

  let cookieObj = options.cookie
  if (cookieObj && typeof cookieObj === 'object') {
    cookieObj = {
      ...cookieObj,
      __remember_me: true,
      NMTID: crypto.randomBytes(16).toString('hex'),
      _ntes_nuid: crypto.randomBytes(16).toString('hex'),
    }
    if (!cookieObj.MUSIC_U && !cookieObj.MUSIC_A) {
      cookieObj.MUSIC_A = config.anonymous_token
    }
    headers['Cookie'] = Object.keys(cookieObj)
      .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(cookieObj[k]))
      .join('; ')
  } else if (typeof cookieObj === 'string' && cookieObj) {
    headers['Cookie'] = cookieObj
  } else {
    headers['Cookie'] = '__remember_me=true; NMTID=xxx'
  }

  if (options.crypto === 'weapi') {
    const csrfToken = (headers['Cookie'] || '').match(/_csrf=([^(;|$)]+)/)
    data.csrf_token = csrfToken ? csrfToken[1] : ''
    data = encrypt.weapi(data)
    url = url.replace(/\w*api/, 'weapi')
  } else if (options.crypto === 'linuxapi') {
    data = encrypt.linuxapi({
      method,
      url: url.replace(/\w*api/, 'api'),
      params: data,
    })
    headers['User-Agent'] =
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/60.0.3112.90 Safari/537.36'
    url = 'https://music.163.com/api/linux/forward'
  } else if (options.crypto === 'eapi') {
    const cookie = cookieObj || {}
    const csrfToken = cookie.__csrf || ''
    const header = {
      osver: cookie.osver,
      deviceId: cookie.deviceId,
      appver: cookie.appver || '8.9.70',
      versioncode: cookie.versioncode || '140',
      mobilename: cookie.mobilename,
      buildver: cookie.buildver || Date.now().toString().substr(0, 10),
      resolution: cookie.resolution || '1920x1080',
      __csrf: csrfToken,
      os: cookie.os || 'android',
      channel: cookie.channel,
      requestId: `${Date.now()}_${Math.floor(Math.random() * 1000)
        .toString()
        .padStart(4, '0')}`,
    }
    if (cookie.MUSIC_U) header.MUSIC_U = cookie.MUSIC_U
    if (cookie.MUSIC_A) header.MUSIC_A = cookie.MUSIC_A
    headers['Cookie'] = Object.keys(header)
      .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(header[k]))
      .join('; ')
    data.header = header
    data = encrypt.eapi(options.url, data)
    url = url.replace(/\w*api/, 'eapi')
  }

  const answer = { status: 502, body: {}, cookie: [] }
  try {
    const isGet = method.toUpperCase() === 'GET'
    let body
    if (isGet) {
      const qs = new URLSearchParams(data).toString()
      if (qs) url += (url.includes('?') ? '&' : '?') + qs
    } else {
      body = new URLSearchParams(data).toString()
    }

    const res = await fetch(url, { method, headers, body })
    answer.cookie = (res.headers.getSetCookie
      ? res.headers.getSetCookie()
      : (res.headers.get('set-cookie') || '').split(/,(?=\s*[^;]+=)/)
    )
      .filter(Boolean)
      .map((x) => x.replace(/\s*Domain=[^(;|$)]+;*/, ''))

    if (options.crypto === 'eapi') {
      const buf = Buffer.from(await res.arrayBuffer())
      try {
        answer.body = JSON.parse(encrypt.decrypt(buf).toString())
      } catch {
        // 部分 eapi 接口（如 interface3 的 song/url）直接返回明文 JSON
        answer.body = JSON.parse(buf.toString('utf8'))
      }
    } else {
      const text = await res.text()
      try {
        answer.body = JSON.parse(text)
      } catch {
        answer.body = text
      }
    }

    answer.status = answer.body?.code || res.status
    if ([201, 302, 400, 502, 800, 801, 802, 803].includes(answer.body?.code)) {
      answer.status = 200
    }
    if (answer.status <= 100 || answer.status >= 600) answer.status = 400
    if (answer.status !== 200) throw answer
    return answer
  } catch (err) {
    if (err?.body !== undefined) throw err
    throw { status: 502, body: { code: 502, msg: String(err) }, cookie: [] }
  }
}

const parseCookies = (header) => {
  const cookies = {}
  ;(header || '').split(/;\s*/).forEach((pair) => {
    const idx = pair.indexOf('=')
    if (idx > 0) {
      try {
        cookies[decodeURIComponent(pair.slice(0, idx).trim())] = decodeURIComponent(
          pair.slice(idx + 1).trim(),
        )
      } catch {
        cookies[pair.slice(0, idx).trim()] = pair.slice(idx + 1).trim()
      }
    }
  })
  return cookies
}

const parseBody = async (request) => {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method.toUpperCase())) {
    return {}
  }
  const type = request.headers.get('content-type') || ''
  try {
    if (type.includes('application/json')) return await request.json()
    if (type.includes('application/x-www-form-urlencoded')) {
      const params = {}
      new URLSearchParams(await request.text()).forEach((v, k) => {
        params[k] = v
      })
      return params
    }
  } catch {
    return {}
  }
  return {}
}

const sortedRoutes = [...moduleDefs].sort((a, b) => b.route.length - a.route.length)

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin')
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) })
    }

    const url = new URL(request.url)
    const pathname = decodeURIComponent(url.pathname)

    if (pathname === '/' || pathname === '/health') {
      return jsonResponse(
        { code: 200, msg: 'NeteaseCloudMusicApi on Cloudflare Workers', routes: moduleDefs.length },
        200,
        origin,
      )
    }

    const def = sortedRoutes.find((d) => pathname === d.route || pathname.startsWith(d.route + '/'))
    if (!def) {
      return jsonResponse({ code: 404, data: null, msg: 'Not Found' }, 404, origin)
    }

    const query = Object.fromEntries(url.searchParams.entries())
    const body = await parseBody(request)
    const cookies = parseCookies(request.headers.get('Cookie'))

    for (const item of [query, body]) {
      if (typeof item.cookie === 'string') {
        item.cookie = parseCookies(item.cookie)
      }
    }

    // Express 版 cookieParser 总会提供 cookie 对象，模块中直接写 query.cookie.os = ...
    const merged = { cookie: cookies, ...cookies, ...query, ...body }
    if (typeof merged.cookie === 'string') merged.cookie = parseCookies(merged.cookie)
    const clientIP = request.headers.get('CF-Connecting-IP') || ''

    try {
      const res = await def.module(merged, (...params) => {
        const obj = [...params]
        obj[3] = { ...(obj[3] || {}), ip: clientIP }
        return createRequest(...obj)
      })
      const setCookies = !merged.noCookie && Array.isArray(res.cookie) ? res.cookie : []
      return jsonResponse(res.body, res.status || 200, origin, setCookies)
    } catch (err) {
      const res = err?.body !== undefined ? err : { status: 500, body: { code: 500, msg: String(err) }, cookie: [] }
      const setCookies = !merged.noCookie && Array.isArray(res.cookie) ? res.cookie : []
      return jsonResponse(res.body, res.status || 500, origin, setCookies)
    }
  },
}
