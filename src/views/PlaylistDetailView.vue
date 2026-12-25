<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getPlaylistDetail, getPlaylistAllTracks, getPlaylistComment } from '@/api/music'
import { useMusicStore } from '@/stores/music'
import { formatDate, normalizeSong } from '@/utils/format'
import SongTable from '@/components/SongTable.vue'

const route = useRoute()
const store = useMusicStore()

const detail = ref(null)
const allTracks = ref([])
const comments = ref([])
const activeTab = ref('songs')
const filterText = ref('')
const loading = ref(false)

const playlist = computed(() => detail.value?.playlist || null)
const tracks = computed(() => {
  const raw = allTracks.value.length ? allTracks.value : (playlist.value?.tracks || [])
  return raw.map(normalizeSong).filter(Boolean)
})
const filteredTracks = computed(() => {
  const kw = filterText.value.trim().toLowerCase()
  if (!kw) return tracks.value
  return tracks.value.filter(s =>
    s.name.toLowerCase().includes(kw) ||
    (s.ar || []).some(a => a.name.toLowerCase().includes(kw))
  )
})

async function loadDetail() {
  const id = route.params.id
  if (!id) return
  loading.value = true
  allTracks.value = []
  const [res, trackRes] = await Promise.all([getPlaylistDetail(id), getPlaylistAllTracks(id)])
  detail.value = res?.playlist ? res : null
  allTracks.value = trackRes?.songs || []
  loading.value = false
  if (activeTab.value === 'comments') loadComments()
}

async function loadComments() {
  const id = route.params.id
  if (!id) return
  const res = await getPlaylistComment(id, 20, 0)
  comments.value = res?.comments || []
}

function playAll() {
  if (tracks.value.length) store.playSong(tracks.value[0], tracks.value)
}
function playOne(song, queue) {
  store.playSong(song, queue)
}
function switchTab(tab) {
  activeTab.value = tab
  if (tab === 'comments') loadComments()
}

watch(() => route.params.id, loadDetail)
onMounted(loadDetail)
</script>

<template>
  <div class="detail-view" v-loading="loading">
    <div class="detail-header" v-if="playlist">
      <img class="detail-cover" :src="playlist.coverImgUrl" alt="">
      <div class="detail-info">
        <h1>{{ playlist.name }}</h1>
        <div class="creator">
          <img :src="playlist.creator?.avatarUrl" alt="">
          <span class="nickname">{{ playlist.creator?.nickname }}</span>
          <span class="date">{{ formatDate(playlist.createTime) }} 创建</span>
        </div>
        <div class="actions">
          <button class="play-all" @click="playAll">▶ 播放全部</button>
        </div>
        <p class="meta" v-if="playlist.tags?.length">标签：{{ playlist.tags.join(' / ') }}</p>
        <p class="meta desc">简介：{{ playlist.description }}</p>
      </div>
    </div>

    <div class="tabs-bar" v-if="playlist">
      <div class="tabs">
        <span :class="{ active: activeTab === 'songs' }" @click="switchTab('songs')">
          歌曲列表({{ playlist.trackCount }})
        </span>
        <span :class="{ active: activeTab === 'comments' }" @click="switchTab('comments')">
          评论({{ playlist.commentCount }})
        </span>
      </div>
      <div class="filter" v-if="activeTab === 'songs'">
        <svg viewBox="0 0 24 24" width="15" height="15"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2"/></svg>
        <input v-model="filterText" placeholder="搜索歌单音乐">
      </div>
    </div>

    <SongTable
      v-if="activeTab === 'songs'"
      :songs="filteredTracks"
      @play="playOne"
    />

    <div class="comment-list" v-else>
      <div class="comment" v-for="c in comments" :key="c.commentId">
        <img :src="c.user?.avatarUrl" alt="">
        <div>
          <p class="user">{{ c.user?.nickname }}：<span>{{ c.content }}</span></p>
          <p class="time">{{ formatDate(c.time) }}</p>
        </div>
      </div>
      <p v-if="!comments.length" class="empty">暂无评论</p>
    </div>
  </div>
</template>

<style scoped>
.detail-view { padding: 28px 40px 60px; max-width: 1360px; margin: 0 auto; }
.detail-header { display: flex; gap: 26px; margin-bottom: 32px; }
.detail-cover { width: 200px; height: 200px; border-radius: 6px; object-fit: cover; flex-shrink: 0; }
.detail-info { min-width: 0; flex: 1; }
.detail-info h1 { font-size: 22px; margin: 0 0 14px; color: var(--text-primary); }
.creator { display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--text-secondary); margin-bottom: 16px; }
.creator img { width: 26px; height: 26px; border-radius: 50%; object-fit: cover; }
.creator .nickname { color: #4a90e2; }
.play-all {
  border: none;
  border-radius: 4px;
  background: var(--brand);
  color: #fff;
  padding: 9px 22px;
  font-size: 14px;
  cursor: pointer;
}
.play-all:hover { background: var(--brand-hover); }
.meta { font-size: 12px; color: var(--text-secondary); margin: 12px 0 0; line-height: 1.7; }
.meta.desc { color: var(--text-muted); }
.tabs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
  margin-bottom: 6px;
}
.tabs { display: flex; gap: 28px; }
.tabs span {
  padding: 10px 2px;
  font-size: 15px;
  color: var(--text-secondary);
  cursor: pointer;
  border-bottom: 2px solid transparent;
}
.tabs span.active { color: var(--brand); border-bottom-color: var(--brand); }
.filter { display: flex; align-items: center; gap: 6px; color: var(--text-muted); }
.filter input {
  border: 1px solid var(--border);
  border-radius: 14px;
  background: transparent;
  color: var(--text-primary);
  padding: 5px 12px;
  font-size: 12px;
  outline: none;
  width: 150px;
}
.comment-list { padding: 20px 10px; }
.comment { display: flex; gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--border); }
.comment img { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; }
.comment .user { font-size: 13px; color: #4a90e2; margin: 0 0 6px; }
.comment .user span { color: var(--text-primary); }
.comment .time { font-size: 11px; color: var(--text-muted); margin: 0; }
.empty { color: var(--text-muted); text-align: center; padding: 40px; }
</style>
