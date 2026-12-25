<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { getHomepageBlocks, getBanner, getPersonalized, getNewSongs } from '@/api/music'
import { useMusicStore } from '@/stores/music'
import { formatPlayCount, artistNames, normalizeSong } from '@/utils/format'

const router = useRouter()
const store = useMusicStore()

const banners = ref([])
const bannerIndex = ref(0)
const playlists = ref([])
const newSongs = ref([])
const loading = ref(true)
let timer = null

function nextBanner() {
  if (!banners.value.length) return
  bannerIndex.value = (bannerIndex.value + 1) % banners.value.length
}
function prevBanner() {
  if (!banners.value.length) return
  bannerIndex.value = (bannerIndex.value - 1 + banners.value.length) % banners.value.length
}
function startCarousel() {
  if (banners.value.length > 1 && !timer) timer = setInterval(nextBanner, 5000)
}
function pauseCarousel() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function playSong(song, queue) {
  store.playSong(song, queue)
}

onMounted(async () => {
  const [blocks, b, p, n] = await Promise.all([
    getHomepageBlocks(),
    getBanner(0),
    getPersonalized(10),
    getNewSongs(10),
  ])
  // 文档指定 /homepage/block/page 中的 HOMEPAGE_BANNER 轮播数据
  const bannerBlock = (blocks?.data?.blocks || []).find(
    (item) => item.blockCode === 'HOMEPAGE_BANNER'
  )
  const blockBanners = bannerBlock?.extInfo?.banners || []
  banners.value = blockBanners.length
    ? blockBanners
    : (b?.banners || [])
  playlists.value = p?.result || []
  newSongs.value = (n?.result || []).map(normalizeSong).filter(Boolean)
  loading.value = false
  startCarousel()
})
onBeforeUnmount(pauseCarousel)
</script>

<template>
  <div class="home-view" v-loading="loading">
    <!-- 轮播图 -->
    <div class="carousel" v-if="banners.length" @mouseenter="pauseCarousel" @mouseleave="startCarousel">
      <div class="carousel-window">
        <div
          class="carousel-inner"
          :style="{ transform: `translateX(-${bannerIndex * 746}px)` }"
        >
          <div
            v-for="(item, index) in banners"
            :key="item.bannerId || index"
            class="carousel-slide"
            :class="{ active: index === bannerIndex }"
            @click="item.targetId > 0 && router.push('/playlist/' + item.targetId)"
          >
            <img :src="item.imageUrl || item.bigImageUrl || item.pic" alt="banner">
          </div>
        </div>

        <button class="arrow left" @click.stop="prevBanner" aria-label="上一张">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button class="arrow right" @click.stop="nextBanner" aria-label="下一张">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
      <div class="dots">
        <span
          v-for="(item, index) in banners"
          :key="index"
          :class="{ active: index === bannerIndex }"
          @click="bannerIndex = index"
        ></span>
      </div>
    </div>

    <!-- 推荐歌单 -->
    <section class="section">
      <div class="section-head">
        <h2>推荐歌单</h2>
        <span class="more" @click="router.push('/playlist')">更多 ></span>
      </div>
      <div class="playlist-grid">
        <div class="playlist-card" v-for="item in playlists" :key="item.id" @click="router.push('/playlist/' + item.id)">
          <div class="cover-wrap">
            <img :src="item.picUrl" alt="">
            <span class="play-count">▶ {{ formatPlayCount(item.playCount) }}</span>
            <button class="cover-play" title="查看歌单" @click.stop="router.push('/playlist/' + item.id)">▶</button>
          </div>
          <p class="card-name">{{ item.name }}</p>
        </div>
      </div>
    </section>

    <!-- 最新音乐（双列） -->
    <section class="section">
      <div class="section-head">
        <h2>最新音乐</h2>
        <span class="more" @click="router.push('/newsong')">更多 ></span>
      </div>
      <div class="newsong-grid">
        <div
          class="newsong-item"
          v-for="(song, index) in newSongs"
          :key="song.id"
          @click="playSong(song, newSongs)"
        >
          <span class="num">{{ String(index + 1).padStart(2, '0') }}</span>
          <div class="cover-wrap">
            <img :src="song.picUrl" alt="">
            <span class="play-mask">▶</span>
          </div>
          <div class="info">
            <p class="song-name">{{ song.name }}</p>
            <p class="artist">{{ artistNames(song.ar) }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-view { padding: 28px 40px 60px; max-width: 1360px; margin: 0 auto; }
.carousel { position: relative; margin-bottom: 42px; }
.carousel-window { height: 220px; overflow: hidden; position: relative; }
.carousel-inner {
  position: absolute;
  top: 10px;
  left: 50%;
  margin-left: -365px;
  display: flex;
  gap: 16px;
  transition: transform 0.45s ease;
}
.carousel-slide {
  width: 730px;
  height: 200px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  background: linear-gradient(135deg, #c20c0c, #4a90e2);
  opacity: 0.72;
  cursor: pointer;
  transition: opacity 0.3s;
}
.carousel-slide.active { opacity: 1; }
.carousel-slide img { width: 100%; height: 100%; object-fit: cover; display: block; }
.arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
}
.arrow.left { left: calc(50% - 365px - 20px); }
.arrow.right { right: calc(50% - 365px - 20px); }
.arrow:hover { background: rgba(0, 0, 0, 0.55); }
.dots { display: flex; justify-content: center; gap: 8px; margin-top: 14px; }
.dots span {
  width: 8px;
  height: 3px;
  border-radius: 2px;
  background: var(--border);
  cursor: pointer;
}
.dots span.active { background: var(--brand); width: 18px; }

.section { margin-bottom: 46px; }
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 20px;
}
.section-head h2 { font-size: 20px; font-weight: 600; color: var(--text-primary); margin: 0; }
.more { font-size: 12px; color: var(--text-muted); cursor: pointer; }
.more:hover { color: var(--brand); }

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 22px;
}
.playlist-card { cursor: pointer; }
.cover-wrap { position: relative; width: 100%; aspect-ratio: 1; border-radius: 6px; overflow: hidden; }
.cover-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.3s; }
.playlist-card:hover .cover-wrap img { transform: scale(1.04); }
.play-count {
  position: absolute;
  top: 6px;
  right: 8px;
  color: #fff;
  font-size: 12px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
}
.cover-play {
  position: absolute;
  right: 10px;
  bottom: 10px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
}
.cover-wrap:hover .cover-play { opacity: 1; }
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

.newsong-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 36px;
}
.newsong-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.newsong-item:hover { background: var(--row-hover); }
.newsong-item .num { width: 26px; color: var(--text-muted); font-size: 13px; text-align: center; }
.newsong-item .cover-wrap { width: 52px; height: 52px; flex-shrink: 0; }
.play-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  opacity: 0;
}
.newsong-item:hover .play-mask { opacity: 1; }
.info { min-width: 0; }
.song-name { font-size: 14px; color: var(--text-primary); margin-bottom: 5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.artist { font-size: 12px; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 1100px) {
  .playlist-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
</style>
