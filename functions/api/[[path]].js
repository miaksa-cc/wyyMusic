// Cloudflare Pages Functions：/api/* 在 Cloudflare 内部转发到后端 Worker
// 浏览器只访问可达的 *.pages.dev，不直接请求被 DNS 污染的 *.workers.dev
const API_ORIGIN = 'https://wyy-music-api.3514826031.workers.dev'

export async function onRequest(context) {
  const { request, params } = context
  const path = Array.isArray(params.path) ? params.path.join('/') : (params.path || '')
  const search = new URL(request.url).search || ''
  const target = API_ORIGIN + '/' + path + search

  // Cloudflare Workers 禁止设置 Host 请求头，只透传必要请求头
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
