<script setup>
import { onMounted } from 'vue'
import { useMusicStore } from '@/stores/music'
import AppSidebar from '@/components/AppSidebar.vue'
import AppHeader from '@/components/AppHeader.vue'
import PlayerBar from '@/components/PlayerBar.vue'
import PlaylistDrawer from '@/components/PlaylistDrawer.vue'
import LoginDialog from '@/components/LoginDialog.vue'
import LogoutDialog from '@/components/LogoutDialog.vue'

const store = useMusicStore()

const DEMO_UID = '427519609'

onMounted(() => {
  store.setTheme(store.theme)
  if (store.user) {
    store.loadUserPlaylists()
  } else if (localStorage.getItem('wyy-logged-out') !== '1') {
    // 示例登录：首次进入自动以示例 UID 登录，注销后不再自动登录
    store.login(DEMO_UID)
  }
})
</script>

<template>
  <div class="layout">
    <AppSidebar />
    <div class="main-column">
      <AppHeader />
      <main class="content">
        <router-view />
      </main>
    </div>
  </div>
  <PlayerBar />
  <PlaylistDrawer />
  <LoginDialog />
  <LogoutDialog />
</template>

<style scoped>
.layout {
  height: calc(100% - 72px);
  display: flex;
  overflow: hidden;
}
.main-column {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.content {
  flex: 1;
  overflow-y: auto;
  background: var(--main-bg);
}
</style>
