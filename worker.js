// 前端 Worker：静态资源由 Cloudflare Assets 提供，/api/* 转发到后端 Worker
const API_ORIGIN = 'https://wyy-music-api.3514826031.workers.dev'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      const target =
        API_ORIGIN + url.pathname.slice(4) + url.search
      const headers = new Headers(request.headers)
      headers.set('Host', new URL(API_ORIGIN).host)
      return fetch(new Request(target, {
        method: request.method,
        headers,
        body: ['GET', 'HEAD'].includes(request.method.toUpperCase())
          ? undefined
          : request.body,
        redirect: 'follow',
      }))
    }
    return env.ASSETS.fetch(request)
  },
}
