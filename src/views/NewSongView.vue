<script setup>
import { ref, onMounted } from 'vue'
import { getTopSongs } from '@/api/music'
import { useMusicStore } from '@/stores/music'
import { normalizeSong } from '@/utils/format'
import SongTable from '@/components/SongTable.vue'

const store = useMusicStore()
const areas = [
  { label: '全部', type: 0 },
  { label: '华语', type: 7 },
  { label: '欧美', type: 96 },
  { label: '日本', type: 8 },
  { label: '韩国', type: 16 },
]
const activeType = ref(0)
const songs = ref([])
const loading = ref(false)

async function loadSongs() {
  loading.value = true
  const res = await getTopSongs(activeType.value)
  songs.value = (res?.data || []).map(normalizeSong).filter(Boolean)
  loading.value = false
}

function selectArea(type) {
  activeType.value = type
  loadSongs()
}

function playOne(song, queue) {
  store.playSong(song, queue)
}

onMounted(loadSongs)
</script>

<template>
  <div class="newsong-view" v-loading="loading">
    <div class="area-tabs">
      <button
        v-for="area in areas"
        :key="area.type"
        :class="{ active: activeType === area.type }"
        @click="selectArea(area.type)"
      >{{ area.label }}</button>
    </div>
    <SongTable :songs="songs" @play="playOne" />
  </div>
</template>

<style scoped>
.newsong-view { padding: 26px 40px 60px; max-width: 1360px; margin: 0 auto; }
.area-tabs { display: flex; justify-content: flex-end; gap: 24px; margin-bottom: 18px; }
.area-tabs button {
  border: none;
  background: none;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  padding: 4px 2px;
}
.area-tabs button:hover, .area-tabs button.active { color: var(--brand); }
</style>
