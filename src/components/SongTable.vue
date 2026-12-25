<script setup>
import { useMusicStore } from '@/stores/music'
import { formatTime, artistNames, normalizeSong } from '@/utils/format'

const props = defineProps({
  songs: { type: Array, default: () => [] },
  showAlbum: { type: Boolean, default: true },
  showCover: { type: Boolean, default: true },
  showIndex: { type: Boolean, default: true },
  keyword: { type: String, default: '' },
  striped: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
  linkAlbum: { type: Boolean, default: false },
  hideIndexLabel: { type: Boolean, default: false },
})
const emit = defineEmits(['play'])
const store = useMusicStore()

const rows = () => (props.songs || []).map(normalizeSong).filter(Boolean)

function isCurrent(song) {
  return store.currentSong?.id === song.id
}
function handlePlay(song) {
  emit('play', song, rows())
}

/** 将歌名中匹配关键词的部分拆出来做高亮 */
function highlightParts(text) {
  const value = String(text || '')
  const kw = (props.keyword || '').trim()
  if (!kw) return [{ text: value, hit: false }]
  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return value.split(new RegExp(`(${escaped})`, 'ig')).filter(Boolean).map((part) => ({
    text: part,
    hit: part.toLowerCase() === kw.toLowerCase(),
  }))
}
</script>

<template>
  <div class="song-table">
    <div class="thead" :class="{ 'with-album': showAlbum }">
      <div class="col-index">{{ hideIndexLabel ? '' : '#' }}</div>
      <div class="col-title">音乐标题</div>
      <div class="col-artist">歌手</div>
      <div v-if="showAlbum" class="col-album">专辑</div>
      <div class="col-duration">时长</div>
    </div>

    <div
      v-for="(raw, index) in songs"
      :key="raw.id || index"
      class="trow"
      :class="{
        'with-album': showAlbum,
        'is-striped': striped && index % 2 === 1,
        compact,
        active: isCurrent(normalizeSong(raw)),
      }"
      @dblclick="handlePlay(normalizeSong(raw))"
    >
      <div class="col-index">
        <span v-if="isCurrent(normalizeSong(raw)) && store.playing" class="playing-bars">
          <i></i><i></i><i></i>
        </span>
        <span v-else class="row-num">{{ String(index + 1).padStart(2, '0') }}</span>
        <button class="row-play" title="播放" @click.stop="handlePlay(normalizeSong(raw))">▶</button>
      </div>

      <div class="col-title">
        <img v-if="showCover" class="cover" :src="normalizeSong(raw)?.picUrl" alt="">
        <span class="name" :class="{ current: isCurrent(normalizeSong(raw)) }">
          <template v-for="(part, pi) in highlightParts(normalizeSong(raw)?.name)" :key="pi">
            <em v-if="part.hit" class="keyword">{{ part.text }}</em><span v-else>{{ part.text }}</span>
          </template>
        </span>
        <span v-if="normalizeSong(raw)?.mvid" class="mv-badge" title="MV">MV</span>
      </div>

      <div class="col-artist">{{ artistNames(normalizeSong(raw)?.ar) }}</div>
      <div v-if="showAlbum" class="col-album" :class="{ link: linkAlbum }">{{ normalizeSong(raw)?.al?.name }}</div>
      <div class="col-duration">{{ formatTime(normalizeSong(raw)?.dt) }}</div>
    </div>

    <div v-if="!songs || songs.length === 0" class="empty">暂无歌曲</div>
  </div>
</template>

<style scoped>
.song-table { width: 100%; }
.thead, .trow {
  display: grid;
  grid-template-columns: 56px minmax(200px, 1fr) minmax(120px, 0.7fr) 90px;
  align-items: center;
  padding: 0 16px;
}
.thead.with-album, .trow.with-album {
  grid-template-columns: 56px minmax(200px, 1.2fr) minmax(120px, 0.7fr) minmax(140px, 0.8fr) 80px;
}
.thead {
  height: 36px;
  font-size: 12px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
}
.trow {
  height: 56px;
  font-size: 13px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border);
  cursor: pointer;
}
.trow:hover { background: var(--row-hover); }
.trow.active { background: var(--row-active); }
.trow.is-striped { background: #f8f8fa; }
.trow.is-striped:hover { background: var(--row-hover); }
.trow.compact { height: 36px; font-size: 13px; }
.trow.compact .cover { width: 30px; height: 30px; }
[data-theme='dark'] .trow.is-striped { background: #26272e; }
[data-theme='dark'] .trow.is-striped:hover { background: var(--row-hover); }
.col-index {
  position: relative;
  display: flex;
  align-items: center;
  color: var(--text-muted);
  font-size: 12px;
}
.row-play {
  display: none;
  position: absolute;
  left: 0;
  border: none;
  background: none;
  color: var(--brand);
  cursor: pointer;
  font-size: 12px;
  padding: 4px;
}
.trow:hover .row-play { display: block; }
.trow:hover .row-num { visibility: hidden; }
.playing-bars { display: flex; align-items: flex-end; gap: 2px; height: 14px; }
.playing-bars i {
  width: 2px;
  background: var(--brand);
  animation: bounce 0.9s infinite ease-in-out;
}
.playing-bars i:nth-child(1) { height: 6px; animation-delay: 0s; }
.playing-bars i:nth-child(2) { height: 12px; animation-delay: 0.2s; }
.playing-bars i:nth-child(3) { height: 8px; animation-delay: 0.4s; }
@keyframes bounce { 0%, 100% { transform: scaleY(0.5); } 50% { transform: scaleY(1); } }
.col-title { display: flex; align-items: center; gap: 10px; min-width: 0; }
.cover {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  object-fit: cover;
  flex-shrink: 0;
  background: var(--row-hover);
}
.name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-primary);
}
.name.current { color: var(--brand); }
.keyword { color: #0c73c2; font-style: normal; }
[data-theme='dark'] .keyword { color: #6cb3ff; }
.mv-badge {
  flex-shrink: 0;
  background: #e53935;
  color: #fff;
  font-size: 9px;
  line-height: 1;
  padding: 2px 3px;
  border-radius: 2px;
  letter-spacing: -0.3px;
  cursor: pointer;
}
.col-artist, .col-album { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-right: 10px; }
.col-album.link { color: #0c73c2; }
[data-theme='dark'] .col-album.link { color: #6cb3ff; }
.col-duration { color: var(--text-muted); text-align: right; }
.empty { padding: 40px; text-align: center; color: var(--text-muted); }
@media (max-width: 860px) {
  .thead, .trow { grid-template-columns: 46px minmax(160px, 1fr) minmax(100px, 0.6fr) 70px; }
  .thead.with-album .col-album, .trow.with-album .col-album { display: none; }
  .thead.with-album, .trow.with-album { grid-template-columns: 46px minmax(160px, 1fr) minmax(100px, 0.6fr) 70px; }
}
</style>
