<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { search } from '@/api/music'
import { useMusicStore } from '@/stores/music'
import { formatPlayCount, normalizeSong } from '@/utils/format'
import SongTable from '@/components/SongTable.vue'

const route = useRoute()
const router = useRouter()
const store = useMusicStore()

const tabs = [
  { label: '歌曲', type: 1, countKey: 'songCount' },
  { label: '歌单', type: 1000, countKey: 'playlistCount' },
  { label: 'MV', type: 1004, countKey: 'mvCount' },
]
const pageSize = 30
const activeType = ref(1)
const page = ref(1)
const total = ref(0)
const songs = ref([])
const playlists = ref([])
const mvs = ref([])
const loading = ref(false)

async function doSearch() {
  const keywords = route.query.keywords
  if (!keywords) {
    total.value = 0
    songs.value = []
    playlists.value = []
    mvs.value = []
    return
  }
  loading.value = true
  const res = await search(keywords, activeType.value, pageSize, (page.value - 1) * pageSize)
  const result = res?.result || {}
  const tab = tabs.find((t) => t.type === activeType.value)
  total.value = Number(result[tab.countKey]) || 0
  songs.value = (result.songs || []).map(normalizeSong).filter(Boolean)
  playlists.value = result.playlists || []
  mvs.value = result.mvs || []
  loading.value = false
}

function selectType(type) {
  if (activeType.value === type) return
  activeType.value = type
  page.value = 1
  doSearch()
}

function handlePageChange(p) {
  page.value = p
  doSearch()
  document.querySelector('.content')?.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(() => route.query.keywords, () => {
  page.value = 1
  doSearch()
})
onMounted(doSearch)
</script>

<template>
  <div class="search-view" v-loading="loading">
    <div class="search-head">
      <h2>
        <span class="keyword-title">{{ route.query.keywords }}</span>
        <span class="result-count">找到 {{ total }} 个结果</span>
      </h2>
      <div class="tabs">
        <span
          v-for="t in tabs"
          :key="t.type"
          :class="{ active: activeType === t.type }"
          @click="selectType(t.type)"
        >{{ t.label }}</span>
      </div>
    </div>

    <SongTable
      v-if="activeType === 1"
      :songs="songs"
      :keyword="route.query.keywords"
      striped
      compact
      :show-cover="false"
      link-album
      hide-index-label
      @play="(s, q) => store.playSong(s, q)"
    />

    <div class="card-grid" v-else-if="activeType === 1000">
      <div class="card" v-for="p in playlists" :key="p.id" @click="router.push('/playlist/' + p.id)">
        <div class="cover-wrap">
          <img :src="p.coverImgUrl" alt="">
        </div>
        <p>{{ p.name }}</p>
      </div>
    </div>

    <div class="card-grid" v-else-if="activeType === 1004">
      <div class="card" v-for="m in mvs" :key="m.id" @click="router.push('/mv')">
        <div class="cover-wrap">
          <img :src="m.cover" alt="">
          <span class="count">▶ {{ formatPlayCount(m.playCount) }}</span>
        </div>
        <p>{{ m.name }}</p>
      </div>
    </div>

    <div class="pagination" v-if="total > pageSize">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="total"
        :page-size="pageSize"
        :current-page="page"
        @current-change="handlePageChange"
      />
    </div>

    <p class="empty" v-if="!loading && !songs.length && !playlists.length && !mvs.length">未找到相关内容</p>
  </div>
</template>

<style scoped>
.search-view { padding: 26px 40px 60px; max-width: 1400px; margin: 0 auto; }
.search-head { margin-bottom: 4px; }
.search-head h2 {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 18px;
  color: var(--text-primary);
}
.result-count { font-size: 12px; font-weight: 400; color: var(--text-muted); }
.tabs { display: flex; gap: 26px; border-bottom: 1px solid var(--border); }
.tabs span {
  padding: 8px 0 12px;
  font-size: 14px;
  color: var(--text-secondary);
  cursor: pointer;
  border-bottom: 2px solid transparent;
}
.tabs span:hover { color: var(--text-primary); }
.tabs span.active {
  color: var(--text-primary);
  font-weight: 600;
  border-bottom-color: var(--brand);
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 24px 18px;
  margin-top: 24px;
}
.card { cursor: pointer; min-width: 0; }
.cover-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 4px;
  overflow: hidden;
  background: var(--row-hover);
}
.cover-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
.card:hover .cover-wrap img { filter: brightness(0.95); }
.count {
  position: absolute;
  top: 6px;
  right: 8px;
  color: #fff;
  font-size: 12px;
  text-shadow: 0 1px 3px #000;
}
.card p {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 8px 2px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card:hover p { color: var(--text-primary); }
.pagination { display: flex; justify-content: center; margin-top: 32px; }
.pagination :deep(.el-pagination.is-background .el-pager li.is-active) {
  background-color: var(--brand);
}
.empty { text-align: center; color: var(--text-muted); padding: 60px 0; }
@media (max-width: 1100px) { .card-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 860px) { .card-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
</style>
