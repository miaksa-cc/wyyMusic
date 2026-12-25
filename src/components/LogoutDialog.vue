<script setup>
import { useMusicStore } from '@/stores/music'

const store = useMusicStore()
</script>

<template>
  <div class="mask" v-if="store.logoutDialogVisible" @click.self="store.logoutDialogVisible = false">
    <div class="logout-dialog">
      <div class="dialog-header">
        <span>提示</span>
        <button class="close-btn" title="关闭" @click="store.logoutDialogVisible = false">
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
      </div>
      <div class="dialog-body">
        <p class="message">确定要注销吗？</p>
        <button class="confirm-btn" @click="store.logout()">确认</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mask {
  position: fixed;
  inset: 0;
  padding-left: 270px;
  background: rgba(0, 0, 0, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}
.logout-dialog {
  width: 380px;
  max-width: calc(100vw - 32px);
  background: #fff;
  color: #333;
  border-radius: 2px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}
.dialog-header {
  height: 58px;
  padding: 0 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
}
.close-btn {
  border: none;
  background: none;
  color: #999;
  cursor: pointer;
  display: flex;
  padding: 4px;
}
.close-btn:hover { color: #333; }
.dialog-body { padding: 4px 22px 26px; }
.message { font-size: 15px; margin: 12px 0 26px; }
.confirm-btn {
  width: 100%;
  height: 42px;
  border: none;
  border-radius: 4px;
  background: #d33a31;
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.confirm-btn:hover { background: #bd2e26; }
</style>
