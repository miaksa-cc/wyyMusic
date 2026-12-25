<script setup>
import { computed } from 'vue'
import { useMusicStore } from '@/stores/music'
import { formatDuration, artistNames } from '@/utils/format'

const store = useMusicStore()

const song = computed(() => store.currentSong)
const total = computed(() => store.duration || (song.value?.dt ? song.value.dt / 1000 : 0))
const progress = computed(() => store.playing ? store.currentTime : 0)
const volumePercent = computed(() => Math.round(store.volume * 100))

function format(sec) {
  return formatDuration(sec || 0)
}
</script>

<template>
  <footer class="player-bar">
    <!-- 左侧：当前歌曲信息 -->
    <div class="song-info">
      <img v-if="song" :src="song.picUrl" alt="" class="cover">
      <div v-else class="cover placeholder"></div>
      <div class="text">
        <p class="name">{{ song?.name || '暂无播放歌曲' }}</p>
        <p class="artist">{{ song ? artistNames(song.ar) : '' }}</p>
      </div>
    </div>

    <!-- 中间：播放控制 + 进度条 -->
    <div class="player-center">
      <div class="controls">
        <button title="上一首" @click="store.prevSong()">
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 5v14M19 5l-10 7 10 7V5z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </button>
        <button class="play-btn" :title="store.playing ? '暂停' : '播放'" @click="store.togglePlay()">
          <svg v-if="store.playing" viewBox="0 0 24 24" width="17" height="17"><rect x="6" y="5" width="4" height="14" rx="1" fill="#fff"/><rect x="14" y="5" width="4" height="14" rx="1" fill="#fff"/></svg>
          <svg v-else viewBox="0 0 24 24" width="17" height="17"><path d="M8 5l11 7-11 7V5z" fill="#fff"/></svg>
        </button>
        <button title="下一首" @click="store.nextSong()">
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M18 5v14M5 5l10 7-10 7V5z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        </button>
      </div>
      <div class="progress-row">
        <span class="time">{{ format(progress) }}</span>
        <input
          class="slider"
          type="range"
          min="0"
          :max="total || 1"
          step="0.1"
          :value="progress"
          :disabled="!song"
          @input="store.seek(Number($event.target.value))"
        >
        <span class="time">{{ format(total) }}</span>
      </div>
    </div>

    <!-- 右侧：播放列表 + 音量 -->
    <div class="player-right">
      <button class="tool-btn" title="播放列表" @click="store.showPlaylistDrawer = !store.showPlaylistDrawer">
        <svg viewBox="0 0 24 24" width="19" height="19"><path d="M4 6h16M4 11h16M4 16h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="18" cy="16" r="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
        <span class="count" v-if="store.playlist.length">{{ store.playlist.length }}</span>
      </button>
      <button class="tool-btn" :title="store.muted ? '取消静音' : '静音'" @click="store.toggleMute()">
        <svg v-if="store.muted || store.volume === 0" viewBox="0 0 24 24" width="19" height="19"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M17 9l5 6M22 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <svg v-else viewBox="0 0 24 24" width="19" height="19"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M17 9c1.5 1.5 1.5 4.5 0 6M19.5 6.5c3 3 3 8 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
      <input
        class="volume-slider"
        type="range"
        min="0"
        max="1"
        step="0.01"
        :value="store.muted ? 0 : store.volume"
        :title="volumePercent + '%'"
        @input="store.setVolume(Number($event.target.value))"
      >
    </div>
  </footer>
</template>

<style scoped>
.player-bar {
  height: 72px;
  flex-shrink: 0;
  background: var(--player-bg);
  border-top: 1px solid var(--player-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 80;
}
.song-info { display: flex; align-items: center; gap: 12px; width: 28%; min-width: 180px; }
.cover { width: 44px; height: 44px; border-radius: 4px; object-fit: cover; flex-shrink: 0; }
.cover.placeholder { background: var(--border); }
.text { min-width: 0; }
.name { font-size: 13px; color: var(--text-primary); margin: 0 0 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.artist { font-size: 11px; color: var(--text-muted); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.player-center { width: 42%; max-width: 520px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.controls { display: flex; align-items: center; gap: 20px; }
.controls button { border: none; background: none; color: var(--text-secondary); cursor: pointer; display: flex; padding: 0; }
.controls button:hover { color: var(--brand); }
.play-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--brand) !important;
  color: #fff;
  align-items: center;
  justify-content: center;
}
.play-btn:hover { background: var(--brand-hover) !important; color: #fff !important; }
.progress-row { display: flex; align-items: center; gap: 8px; width: 100%; }
.time { font-size: 11px; color: var(--text-muted); min-width: 34px; text-align: center; }
.slider, .volume-slider {
  -webkit-appearance: none;
  appearance: none;
  height: 3px;
  border-radius: 2px;
  background: var(--border);
  outline: none;
  cursor: pointer;
  accent-color: var(--brand);
}
.slider { flex: 1; }
.slider::-webkit-slider-thumb, .volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--brand);
  cursor: pointer;
}
.player-right { display: flex; align-items: center; justify-content: flex-end; gap: 12px; width: 28%; min-width: 180px; }
.tool-btn {
  border: none;
  background: none;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  position: relative;
  padding: 2px;
}
.tool-btn:hover { color: var(--brand); }
.count {
  position: absolute;
  top: -6px;
  right: -8px;
  font-size: 10px;
  color: var(--brand);
  font-weight: 600;
}
.volume-slider { width: 84px; }
</style>
