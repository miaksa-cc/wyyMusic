/** 毫秒 / 秒 -> mm:ss */
export function formatTime(time) {
  const total = Math.floor((Number(time) || 0) / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
}

/** 秒 -> mm:ss */
export function formatDuration(seconds) {
  return formatTime((Number(seconds) || 0) * 1000)
}

/** 播放量格式化 */
export function formatPlayCount(count) {
  const n = Number(count) || 0
  if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿'
  if (n >= 10000) return Math.floor(n / 10000) + '万'
  return String(n)
}

/** 时间戳 -> YYYY-MM-DD */
export function formatDate(ts) {
  if (!ts) return ''
  const d = new Date(Number(ts))
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** 把接口返回的歌曲对象统一成播放器使用的格式 */
export function normalizeSong(raw) {
  if (!raw) return null
  const song = raw.song || raw
  return {
    id: song.id,
    name: song.name,
    ar: song.ar || song.artists || [],
    al: song.al || song.album || {},
    picUrl: song.al?.picUrl || song.album?.picUrl || raw.picUrl || '',
    dt: song.dt || raw.duration || 0,
    mvid: song.mvid || raw.mvid || 0,
  }
}

export function artistNames(ar) {
  return (ar || []).map((a) => a.name).join(' / ')
}
