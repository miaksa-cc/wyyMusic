import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getSongUrl, getUserDetail, getUserPlaylist, getHotSearch, getSearchDefault } from '@/api/music'
import { normalizeSong } from '@/utils/format'

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export const useMusicStore = defineStore('music', () => {
  // 主题：red / light / dark
  const theme = ref(localStorage.getItem('wyy-theme') || 'red')
  // 当前登录用户
  const user = ref(readStorage('wyy-user', null))
  const userPlaylists = ref([])
  const showLogin = ref(false)
  const logoutDialogVisible = ref(false)
  const showPlaylistDrawer = ref(false)
  const searchPanelVisible = ref(false)

  // 搜索热词与历史
  const hotSearches = ref([])
  const searchPlaceholder = ref('搜索')
  const searchHistory = ref(readStorage('wyy-search-history', []))

  // 播放队列与播放状态
  const playlist = ref([])
  const currentIndex = ref(-1)
  const playing = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const volume = ref(0.7)
  const muted = ref(false)
  const playError = ref('')

  const audio = typeof Audio !== 'undefined' ? new Audio() : null
  const currentSong = computed(() => playlist.value[currentIndex.value] || null)

  if (audio) {
    audio.addEventListener('timeupdate', () => {
      currentTime.value = audio.currentTime || 0
    })
    audio.addEventListener('loadedmetadata', () => {
      duration.value = Number.isFinite(audio.duration) ? audio.duration : 0
    })
    audio.addEventListener('play', () => { playing.value = true })
    audio.addEventListener('pause', () => { playing.value = false })
    audio.addEventListener('ended', () => { nextSong() })
  }

  function setTheme(value) {
    theme.value = value
    document.documentElement.setAttribute('data-theme', value)
    localStorage.setItem('wyy-theme', value)
  }

  async function loadUserPlaylists() {
    const uid = user.value?.userId
    if (!uid) {
      userPlaylists.value = []
      return
    }
    const res = await getUserPlaylist(uid)
    userPlaylists.value = res?.playlist || []
  }

  async function login(uid) {
    const res = await getUserDetail(uid)
    if (res?.code === 200 && res.profile) {
      user.value = res.profile
      localStorage.setItem('wyy-user', JSON.stringify(res.profile))
      localStorage.removeItem('wyy-logged-out')
      showLogin.value = false
      await loadUserPlaylists()
      return { ok: true }
    }
    return { ok: false, message: res?.message || '获取用户信息失败，请检查 UID' }
  }

  function logout() {
    user.value = null
    userPlaylists.value = []
    logoutDialogVisible.value = false
    localStorage.removeItem('wyy-user')
    localStorage.setItem('wyy-logged-out', '1')
  }

  async function loadSearchMeta() {
    const [hot, def] = await Promise.all([getHotSearch(), getSearchDefault()])
    if (hot?.result?.hots) {
      hotSearches.value = hot.result.hots.map((h) => h.first).filter(Boolean)
    }
    if (def?.data?.showKeyword) {
      searchPlaceholder.value = def.data.showKeyword
    }
  }

  function addSearchHistory(keyword) {
    const kw = (keyword || '').trim()
    if (!kw) return
    searchHistory.value = [kw, ...searchHistory.value.filter((k) => k !== kw)].slice(0, 12)
    localStorage.setItem('wyy-search-history', JSON.stringify(searchHistory.value))
  }

  function clearSearchHistory() {
    searchHistory.value = []
    localStorage.removeItem('wyy-search-history')
  }

  async function loadCurrentAudio() {
    const song = currentSong.value
    playError.value = ''
    if (!song || !audio) return
    const res = await getSongUrl(song.id)
    const url = res?.data?.[0]?.url
    if (!url) {
      playError.value = '该歌曲暂无播放权限，已跳过'
      playing.value = false
      return
    }
    audio.src = url
    audio.volume = muted.value ? 0 : volume.value
    currentTime.value = 0
    duration.value = (song.dt || 0) / 1000
    try {
      await audio.play()
    } catch {
      playing.value = false
    }
  }

  /** 播放指定歌曲，可同时传入所属列表 */
  async function playSong(song, queue = null) {
    const normalized = normalizeSong(song)
    if (!normalized) return
    if (queue && queue.length) {
      playlist.value = queue.map(normalizeSong).filter(Boolean)
    }
    let index = playlist.value.findIndex((s) => s.id === normalized.id)
    if (index === -1) {
      playlist.value.push(normalized)
      index = playlist.value.length - 1
    }
    currentIndex.value = index
    await loadCurrentAudio()
  }

  async function togglePlay() {
    if (!audio) return
    if (!currentSong.value) {
      if (playlist.value.length) {
        currentIndex.value = 0
        await loadCurrentAudio()
      }
      return
    }
    if (audio.paused) {
      try { await audio.play() } catch { /* ignore */ }
    } else {
      audio.pause()
    }
  }

  async function nextSong() {
    if (!playlist.value.length) return
    currentIndex.value = (currentIndex.value + 1) % playlist.value.length
    await loadCurrentAudio()
  }

  async function prevSong() {
    if (!playlist.value.length) return
    currentIndex.value = (currentIndex.value - 1 + playlist.value.length) % playlist.value.length
    await loadCurrentAudio()
  }

  function seek(seconds) {
    if (!audio || !currentSong.value) return
    audio.currentTime = seconds
    currentTime.value = seconds
  }

  function setVolume(value) {
    volume.value = Math.min(1, Math.max(0, value))
    muted.value = volume.value === 0
    if (audio) audio.volume = muted.value ? 0 : volume.value
  }

  function toggleMute() {
    muted.value = !muted.value
    if (audio) audio.volume = muted.value ? 0 : volume.value
  }

  function removeFromPlaylist(id) {
    const idx = playlist.value.findIndex((s) => s.id === id)
    if (idx === -1) return
    playlist.value.splice(idx, 1)
    if (idx === currentIndex.value) {
      if (playlist.value.length === 0) {
        currentIndex.value = -1
        if (audio) audio.pause()
      } else {
        currentIndex.value = Math.min(idx, playlist.value.length - 1)
        loadCurrentAudio()
      }
    } else if (idx < currentIndex.value) {
      currentIndex.value--
    }
  }

  function clearPlaylist() {
    playlist.value = []
    currentIndex.value = -1
    if (audio) audio.pause()
    currentTime.value = 0
    duration.value = 0
  }

  return {
    theme, user, userPlaylists, showLogin, logoutDialogVisible,
    showPlaylistDrawer, searchPanelVisible,
    hotSearches, searchPlaceholder, searchHistory,
    playlist, currentIndex, currentSong, playing, currentTime, duration,
    volume, muted, playError,
    setTheme, login, logout, loadUserPlaylists, loadSearchMeta, addSearchHistory, clearSearchHistory,
    playSong, togglePlay, nextSong, prevSong, seek, setVolume, toggleMute,
    removeFromPlaylist, clearPlaylist,
  }
})
