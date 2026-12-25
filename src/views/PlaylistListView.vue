<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getTopPlaylists, getHighQualityPlaylists } from '@/api/music'
import { formatPlayCount } from '@/utils/format'

const router = useRouter()
const categories = ['全部', '欧美', '华语', '流行', '说唱', '摇滚', '民谣', '电子', '轻音乐', '影视原声', 'ACG', '怀旧', '治愈', '旅行']
const activeCat = ref('全部')
const page = ref(1)
const total = ref(0)
const playlists = ref([])
const highQuality = ref(null)
const loading = ref(false)

async function loadHighQuality() {
  const params = { limit: 1 }
  if (activeCat.value !== '全部') params.cat = activeCat.value
  const res = await getHighQualityPlaylists(params)
  highQuality.value = res?.playlists?.[0] || null
}

async function loadPlaylists() {
  loading.value = true
  const params = {
    limit: 50,
    offset: (page.value - 1) * 50,
    order: 'hot',
  }
  if (activeCat.value !== '全部') params.cat = activeCat.value
  const res = await getTopPlaylists(params)
  playlists.value = res?.playlists || []
  total.value = res?.total || 0
  loading.value = false
}

function selectCat(cat) {
  activeCat.value = cat
  page.value = 1
}

watch(activeCat, () => {
  loadHighQuality()
  loadPlaylists()
})
onMounted(() => {
  loadHighQuality()
  loadPlaylists()
})
</script>

<template>
  <div class="playlist-list-view" v-loading="loading">
    <!-- 精品歌单横幅 -->
    <div class="hq-banner" v-if="highQuality" @click="router.push('/playlist/' + highQuality.id)">
      <img class="hq-cover" :src="highQuality.coverImgUrl" alt="">
      <div class="hq-info">
        <span class="hq-tag">精品歌单</span>
        <h2>{{ highQuality.name }}</h2>
        <p>{{ highQuality.description }}</p>
      </div>
    </div>

    <!-- 分类按钮 -->
    <div class="cat-bar">
      <button
        v-for="cat in categories"
        :key="cat"
        :class="{ active: activeCat === cat }"
        @click="selectCat(cat)"
      >{{ cat }}</button>
    </div>

    <!-- 歌单网格（每页 50 条） -->
    <div class="playlist-grid">
      <div class="playlist-card" v-for="item in playlists" :key="item.id" @click="router.push('/playlist/' + item.id)">
        <div class="cover-wrap">
          <img :src="item.coverImgUrl" alt="">
          <span class="play-count">▶ {{ formatPlayCount(item.playCount) }}</span>
        </div>
        <p class="card-name">{{ item.name }}</p>
      </div>
    </div>

    <!-- ElementPlus 分页组件 -->
    <div class="pagination-wrap" v-if="total > 50">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="Math.min(total, 1000)"
        :page-size="50"
        v-model:current-page="page"
        @current-change="loadPlaylists"
      />
    </div>
  </div>
</template>

<style scoped>
.playlist-list-view { padding: 28px 40px 60px; max-width: 1360px; margin: 0 auto; }
.hq-banner {
  height: 190px;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 20px 26px;
  margin-bottom: 28px;
  cursor: pointer;
  background: linear-gradient(90deg, #4a2323, #7a3636);
  color: #fff;
}
.hq-cover { width: 150px; height: 150px; border-radius: 6px; object-fit: cover; flex-shrink: 0; }
.hq-info { min-width: 0; flex: 1; }
.hq-tag {
  display: inline-block;
  border: 1px solid rgba(255, 220, 180, 0.8);
  color: #ffd9a8;
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 4px;
  margin-bottom: 10px;
}
.hq-info h2 { font-size: 22px; margin: 0 0 12px; font-weight: 600; }
.hq-info p {
  font-size: 12px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.78);
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.cat-bar { display: flex; flex-wrap: wrap; justify-content: center; gap: 24px; margin-bottom: 28px; }
.cat-bar button {
  border: none;
  background: none;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  padding: 4px 0;
}
.cat-bar button:hover, .cat-bar button.active { color: var(--brand); }
.playlist-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 24px 20px;
}
.playlist-card { cursor: pointer; }
.cover-wrap { position: relative; width: 100%; aspect-ratio: 1; border-radius: 6px; overflow: hidden; }
.cover-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
.play-count {
  position: absolute;
  top: 6px;
  right: 8px;
  color: #fff;
  font-size: 12px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
}
.card-name {
  font-size: 13px;
  color: var(--text-primary);
  margin: 8px 2px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pagination-wrap { display: flex; justify-content: center; margin-top: 36px; }
@media (max-width: 1100px) { .playlist-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
</style>
