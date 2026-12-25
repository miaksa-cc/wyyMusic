<script setup>
import { useMusicStore } from '@/stores/music'
import { formatTime, artistNames } from '@/utils/format'

const store = useMusicStore()

function playAt(index) {
  const song = store.playlist[index]
  if (song) store.playSong(song)
}
</script>

<template>
  <transition name="slide">
    <div class="drawer" v-if="store.showPlaylistDrawer">
      <div class="drawer-head">
        <h3>播放列表</h3>
        <button class="close" title="关闭" @click="store.showPlaylistDrawer = false">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
      </div>

      <div class="drawer-sub">
        <span>总共{{ store.playlist.length }}首</span>
        <button class="clear-btn" @click="store.clearPlaylist()">
          <svg viewBox="0 0 24 24" width="15" height="15"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          清空
        </button>
      </div>

      <div class="table-head">
        <span>音乐标题</span>
        <span>歌手</span>
        <span>时长</span>
      </div>

      <div class="rows">
        <div
          v-for="(song, index) in store.playlist"
          :key="song.id + '-' + index"
          class="row"
          :class="{ current: store.currentIndex === index }"
          @click="playAt(index)"
        >
          <div class="col-title">
            <span class="name" :class="{ current: store.currentIndex === index }">{{ song.name }}</span>
            <span v-if="song.mvid" class="mv">MV</span>
            <button class="remove" title="删除" @click.stop="store.removeFromPlaylist(song.id)">×</button>
          </div>
          <div class="col-artist">{{ artistNames(song.ar) }}</div>
          <div class="col-duration">{{ formatTime(song.dt) }}</div>
        </div>
        <p v-if="!store.playlist.length" class="empty">播放列表为空</p>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 72px;
  width: 440px;
  max-width: 100vw;
  background: var(--card-bg);
  border-left: 1px solid var(--border);
  box-shadow: -6px 0 24px rgba(0, 0, 0, 0.12);
  z-index: 120;
  display: flex;
  flex-direction: column;
}
.drawer-head {
  height: 58px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.drawer-head h3 { margin: 0; font-size: 17px; font-weight: 600; }
.close { border: none; background: none; color: var(--text-muted); cursor: pointer; display: flex; }
.close:hover { color: var(--brand); }
.drawer-sub {
  padding: 0 20px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
}
.clear-btn {
  border: none;
  background: none;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
}
.clear-btn:hover { color: var(--brand); }
.table-head, .row {
  display: grid;
  grid-template-columns: minmax(150px, 1.2fr) minmax(90px, 0.9fr) 52px;
  gap: 8px;
  padding: 0 20px;
  align-items: center;
}
.table-head {
  height: 34px;
  font-size: 12px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
}
.rows { flex: 1; overflow-y: auto; }
.row {
  height: 40px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
}
.row:hover { background: var(--row-hover); }
.row.current { background: var(--row-active); }
.col-title { display: flex; align-items: center; gap: 6px; min-width: 0; }
.name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-primary); }
.name.current { color: var(--brand); }
.mv { border: 1px solid #e53935; color: #e53935; font-size: 9px; padding: 1px 2px; border-radius: 2px; flex-shrink: 0; }
.remove { display: none; border: none; background: none; color: var(--text-muted); cursor: pointer; font-size: 16px; padding: 0 2px; }
.row:hover .remove { display: block; }
.remove:hover { color: var(--brand); }
.col-artist { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.col-duration { text-align: right; color: var(--text-muted); font-size: 12px; }
.empty { text-align: center; color: var(--text-muted); padding: 40px 0; }
.slide-enter-active, .slide-leave-active { transition: transform 0.25s ease; }
.slide-enter-from, .slide-leave-to { transform: translateX(100%); }
</style>
