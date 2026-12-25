<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMusicStore } from '@/stores/music'

const router = useRouter()
const route = useRoute()
const store = useMusicStore()
const collapsed = ref(false)

const menus = [
  { path: '/', label: '发现音乐', icon: 'disc' },
  { path: '/playlist', label: '推荐歌单', icon: 'list' },
  { path: '/newsong', label: '最新音乐', icon: 'note' },
  { path: '/mv', label: '最新MV', icon: 'video' },
]

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
</script>

<template>
  <aside class="sidebar" :class="{ collapsed }">
    <div
      class="user-bar"
      :title="store.user ? '点击注销' : '点击登录'"
      @click="store.user ? (store.logoutDialogVisible = true) : (store.showLogin = true)"
    >
      <img v-if="store.user" :src="store.user.avatarUrl" class="user-avatar" alt="avatar">
      <span v-else class="user-avatar placeholder">
        <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>
      </span>
      <span class="user-text">{{ store.user ? store.user.nickname : '未登录' }}</span>
    </div>

    <nav class="menu-list">
      <div
        v-for="item in menus"
        :key="item.path"
        class="menu-item"
        :class="{ active: isActive(item.path) }"
        :title="item.label"
        @click="router.push(item.path)"
      >
        <svg v-if="item.icon === 'disc'" viewBox="0 0 24 24" width="17" height="17">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/>
          <circle cx="12" cy="12" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/>
        </svg>
        <svg v-else-if="item.icon === 'list'" viewBox="0 0 24 24" width="17" height="17">
          <path d="M4 6h16M4 12h16M4 18h11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="19" cy="18" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/>
        </svg>
        <svg v-else-if="item.icon === 'note'" viewBox="0 0 24 24" width="17" height="17">
          <path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="6" cy="18" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/>
          <circle cx="17" cy="16" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" width="17" height="17">
          <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>
          <path d="M10 9l5 3-5 3V9z" fill="currentColor"/>
        </svg>
        <span class="menu-label">{{ item.label }}</span>
      </div>
    </nav>

    <!-- 创建的歌单（登录后按 /user/playlist 加载） -->
    <div class="created-section" v-if="store.user && store.userPlaylists.length">
      <div class="section-title">创建的歌单</div>
      <div
        v-for="item in store.userPlaylists"
        :key="item.id"
        class="playlist-item"
        :title="item.name"
        @click="router.push('/playlist/' + item.id)"
      >
        <svg viewBox="0 0 24 24" width="15" height="15">
          <path d="M4 6h16M4 12h16M4 18h11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
        <span>{{ item.name }}</span>
      </div>
    </div>

    <button class="collapse-btn" :title="collapsed ? '展开侧边栏' : '收起侧边栏'" @click="collapsed = !collapsed">
      <svg viewBox="0 0 24 24" width="12" height="12" :style="{ transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)' }">
        <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 200px;
  flex-shrink: 0;
  background: var(--sidebar-bg);
  border-right: 1px solid var(--sidebar-border);
  color: var(--sidebar-text);
  display: flex;
  flex-direction: column;
  position: relative;
  transition: width 0.2s;
}
.sidebar.collapsed { width: 60px; }
.user-bar {
  height: 66px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  font-size: 13px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--sidebar-border);
}
.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}
.user-avatar.placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--sidebar-active-bg);
  color: var(--text-secondary);
}
.user-text { white-space: nowrap; overflow: hidden; }
.menu-list { padding-top: 10px; }
.menu-item {
  height: 44px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.15s;
}
.menu-item:hover { background: var(--sidebar-hover); }
.menu-item.active {
  background: var(--sidebar-active-bg);
  color: var(--sidebar-active-text);
  font-weight: 600;
}
.menu-label { white-space: nowrap; }
.created-section {
  flex: 1;
  overflow-y: auto;
  padding: 18px 0 24px;
  border-top: 1px solid var(--sidebar-border);
  margin-top: 10px;
}
.section-title {
  padding: 0 18px 10px;
  font-size: 12px;
  color: var(--text-muted);
}
.playlist-item {
  height: 38px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
}
.playlist-item:hover { background: var(--sidebar-hover); }
.playlist-item span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sidebar.collapsed .user-text,
.sidebar.collapsed .menu-label,
.sidebar.collapsed .created-section { display: none; }
.sidebar.collapsed .menu-item,
.sidebar.collapsed .user-bar { justify-content: center; padding: 0; }
.collapse-btn {
  position: absolute;
  right: -11px;
  top: 50%;
  transform: translateY(-50%);
  width: 22px;
  height: 36px;
  border-radius: 0 18px 18px 0;
  border: 1px solid var(--sidebar-border);
  border-left: none;
  background: var(--sidebar-bg);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 40;
}
.collapse-btn:hover { color: var(--brand); }
</style>
