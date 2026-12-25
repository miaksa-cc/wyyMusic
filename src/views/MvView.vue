<script setup>
import { ref, onMounted } from 'vue'
import { getMvAll } from '@/api/music'
import { formatPlayCount } from '@/utils/format'

const mvs = ref([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  const res = await getMvAll({ limit: 30 })
  mvs.value = res?.data || []
  loading.value = false
})
</script>

<template>
  <div class="mv-view" v-loading="loading">
    <h2>最新 MV</h2>
    <div class="mv-grid">
      <div class="mv-card" v-for="item in mvs" :key="item.id">
        <div class="cover-wrap">
          <img :src="item.cover" alt="">
          <span class="count">▶ {{ formatPlayCount(item.playCount) }}</span>
          <span class="play">▶</span>
        </div>
        <p class="name">{{ item.name }}</p>
        <p class="artist">{{ item.artistName }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mv-view { padding: 28px 40px 60px; max-width: 1360px; margin: 0 auto; }
.mv-view h2 { font-size: 20px; margin: 0 0 22px; }
.mv-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 22px; }
.cover-wrap { position: relative; aspect-ratio: 16 / 9; border-radius: 6px; overflow: hidden; }
.cover-wrap img { width: 100%; height: 100%; object-fit: cover; }
.count { position: absolute; top: 6px; right: 8px; color: #fff; font-size: 12px; text-shadow: 0 1px 3px #000; }
.play {
  position: absolute; right: 12px; bottom: 10px; width: 32px; height: 32px;
  border-radius: 50%; background: rgba(0,0,0,0.5); color: #fff;
  display: flex; align-items: center; justify-content: center; font-size: 12px;
}
.name { font-size: 13px; margin: 8px 2px 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.artist { font-size: 12px; color: var(--text-muted); margin: 0 2px; }
@media (max-width: 1100px) { .mv-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
</style>
