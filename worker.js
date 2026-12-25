// 前端 Worker：静态资源由 Cloudflare Assets 提供，/api/* 转发到后端 Worker
const API_ORIGIN = 'https://wyy-music-api.3514826031.workers.dev'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      const target = API_ORIGIN + url.pathname.slice(4) + url.search
      // 只透传必要请求头，不能修改/透传 Host（Cloudflare Workers 禁止设置 Host）
      const headers = new Headers()
      for (const key of ['content-type', 'accept', 'user-agent', 'referer', 'origin', 'authorization', 'cookie']) {
        const value = request.headers.get(key)
        if (value) headers.set(key, value)
      }
      const init = { method: request.method, headers, redirect: 'follow' }
      if (!['GET', 'HEAD'].includes(request.method.toUpperCase())) {
        init.body = request.body
      }
      try {
        return await fetch(target, init)
      } catch (err) {
        return new Response(
          JSON.stringify({ code: 502, message: 'API 代理失败: ' + (err?.message || String(err)) }),
          { status: 502, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
        )
      }
    }
    return env.ASSETS.fetch(request)
  },
}
