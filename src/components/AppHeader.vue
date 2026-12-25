<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useMusicStore } from '@/stores/music'

const router = useRouter()
const store = useMusicStore()

const keyword = ref('')
const themeMenuVisible = ref(false)
const userMenuVisible = ref(false)
const headerRef = ref(null)

const themes = [
  { key: 'dark', label: '深色', color: '#1f1f22' },
  { key: 'light', label: '浅色', color: '#f2f2f2' },
  { key: 'red', label: '红色', color: '#d33a31' },
]

function doSearch(kw) {
  const value = (kw ?? keyword.value).trim() || store.searchPlaceholder
  if (!value) return
  keyword.value = value
  store.addSearchHistory(value)
  store.searchPanelVisible = false
  router.push({ path: '/search', query: { keywords: value } })
}

function chooseTheme(key) {
  store.setTheme(key)
  themeMenuVisible.value = false
}

function goBack() { router.back() }
function goForward() { router.forward() }

function handleOutsideClick(e) {
  if (headerRef.value && !headerRef.value.contains(e.target)) {
    store.searchPanelVisible = false
    themeMenuVisible.value = false
    userMenuVisible.value = false
  }
}

onMounted(() => {
  store.loadSearchMeta()
  document.addEventListener('click', handleOutsideClick)
})
onBeforeUnmount(() => document.removeEventListener('click', handleOutsideClick))
</script>

<template>
  <header class="app-header" ref="headerRef">
    <div class="header-left">
      <button class="nav-arrow" title="后退" @click="goBack">
        <svg viewBox="0 0 24 24" width="17" height="17"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <button class="nav-arrow" title="前进" @click="goForward">
        <svg viewBox="0 0 24 24" width="17" height="17"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>

      <div class="search-box">
        <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16">
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/>
          <path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        <input
          v-model="keyword"
          type="text"
          :placeholder="store.searchPlaceholder"
          @focus="store.searchPanelVisible = true; themeMenuVisible = false; userMenuVisible = false"
          @keydown.enter="doSearch()"
        >
        <!-- 搜索面板：热门搜索 + 搜索历史 -->
        <div class="search-panel" v-if="store.searchPanelVisible">
          <div class="panel-section" v-if="store.hotSearches.length">
            <h3>热门搜索</h3>
            <div class="tag-list">
              <button
                v-for="(word, i) in store.hotSearches"
                :key="word + i"
                class="tag"
                :class="{ highlighted: i === 0 }"
                @click="doSearch(word)"
              >{{ word }}</button>
            </div>
          </div>

          <div class="panel-section" v-if="store.searchHistory.length">
            <div class="section-title">
              <h3>搜索历史</h3>
              <button class="clear-history" title="清空搜索历史" @click="store.clearSearchHistory()">
                <svg viewBox="0 0 24 24" width="15" height="15"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
            </div>
            <div class="tag-list">
              <button
                v-for="(word, i) in store.searchHistory"
                :key="word + i"
                class="tag"
                @click="doSearch(word)"
              >{{ word }}</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="header-right">
      <!-- 换肤按钮 -->
      <div class="dropdown-wrap">
        <button class="icon-btn" title="换肤" @click.stop="themeMenuVisible = !themeMenuVisible; store.searchPanelVisible = false; userMenuVisible = false">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path d="M8 3l-4 3 2.5 3L9 7V4.5C9 3.7 8.6 3 8 3zM16 3c-.6 0-1 .7-1 1.5V7l2.5 2L21 6l-4-3h-1zM7 9l-3 3 3.5 3.5L10 13 7 9zM6.5 15.5L3 19a2 2 0 004 0l-.5-3.5zM17 9l-3 4 3.5 3.5L21 12l-4-3zM17.5 15.5L17 19a2 2 0 004 0l-3.5-3.5zM10 11l2 2 2-2-2-2-2 2zM9 14l3 7 3-7-3 2-3-2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
          </svg>
        </button>
        <div class="theme-menu" v-if="themeMenuVisible">
          <div class="theme-item" v-for="t in themes" :key="t.key" @click="chooseTheme(t.key)">
            <span class="swatch" :style="{ background: t.color }"></span>
            <span>{{ t.label }}</span>
          </div>
        </div>
      </div>

      <!-- 登录 / 用户信息 -->
      <div class="dropdown-wrap" v-if="store.user">
        <button class="user-entry" @click.stop="userMenuVisible = !userMenuVisible; store.searchPanelVisible = false; themeMenuVisible = false">
          <img :src="store.user.avatarUrl" alt="avatar" class="avatar">
          <span class="nickname">{{ store.user.nickname }}</span>
        </button>
        <div class="user-menu" v-if="userMenuVisible">
          <div @click="userMenuVisible = false; router.push('/')">我的主页</div>
          <div @click="userMenuVisible = false; store.logoutDialogVisible = true">退出登录</div>
        </div>
      </div>
      <button v-else class="login-btn" @click="store.showLogin = true">登录</button>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  height: 60px;
  flex-shrink: 0;
  background: var(--header-bg);
  color: var(--header-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  position: relative;
  z-index: 60;
  transition: background 0.2s;
}
.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.nav-arrow {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: transparent;
  color: var(--header-text);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0.8;
}
.nav-arrow:hover {
  background: rgba(128, 128, 128, 0.18);
  opacity: 1;
}
.search-box {
  position: relative;
  width: 240px;
  height: 34px;
  border-radius: 17px;
  background: var(--header-search-bg);
  display: flex;
  align-items: center;
  padding: 0 14px;
  margin-left: 8px;
  color: var(--header-search-placeholder);
}
.search-icon { flex-shrink: 0; }
.search-box input {
  border: none;
  outline: none;
  background: transparent;
  color: var(--header-search-text);
  padding-left: 8px;
  width: 100%;
  font-size: 13px;
}
.search-box input::placeholder { color: var(--header-search-placeholder); }

.search-panel {
  position: absolute;
  top: 42px;
  left: 0;
  width: 420px;
  max-height: 70vh;
  overflow-y: auto;
  background: var(--card-bg);
  color: var(--text-primary);
  border-radius: 8px;
  box-shadow: var(--shadow);
  padding: 20px 22px;
  z-index: 100;
}
.panel-section { margin-bottom: 22px; }
.panel-section:last-child { margin-bottom: 0; }
.panel-section h3 {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 14px;
  color: var(--text-primary);
}
.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.clear-history {
  border: none;
  background: none;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  padding: 2px;
}
.clear-history:hover { color: var(--brand); }
.tag-list { display: flex; flex-wrap: wrap; gap: 10px; }
.tag {
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-primary);
  border-radius: 4px;
  padding: 6px 14px;
  font-size: 13px;
  cursor: pointer;
}
.tag:hover { background: var(--row-hover); }
.tag.highlighted { color: #e53935; border-color: #f3c6c6; }

.icon-btn {
  border: none;
  background: transparent;
  color: var(--header-text);
  cursor: pointer;
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}
.icon-btn:hover { background: rgba(128, 128, 128, 0.18); }
.dropdown-wrap { position: relative; }

.theme-menu {
  position: absolute;
  top: 44px;
  right: -10px;
  width: 190px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  box-shadow: var(--shadow);
  padding: 16px 10px;
  display: flex;
  justify-content: space-around;
  color: var(--text-primary);
  z-index: 100;
}
.theme-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13px;
}
.theme-item:hover { color: var(--brand); }
.swatch {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.12);
  display: block;
}
.login-btn {
  border: 1px solid var(--header-search-placeholder);
  background: transparent;
  color: var(--header-text);
  border-radius: 14px;
  padding: 4px 16px;
  font-size: 13px;
  cursor: pointer;
}
.login-btn:hover { border-color: var(--header-text); }
.user-entry {
  display: flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: transparent;
  color: var(--header-text);
  cursor: pointer;
  font-size: 13px;
}
.avatar { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; }
.user-menu {
  position: absolute;
  top: 42px;
  right: 0;
  width: 140px;
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  box-shadow: var(--shadow);
  color: var(--text-primary);
  z-index: 100;
  padding: 6px 0;
}
.user-menu div { padding: 9px 16px; cursor: pointer; font-size: 13px; }
.user-menu div:hover { background: var(--row-hover); }
</style>
