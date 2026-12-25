<script setup>
import { ref } from 'vue'
import { useMusicStore } from '@/stores/music'

const store = useMusicStore()
const uid = ref('427519609')
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  const value = uid.value.trim()
  if (!value || !/^\d+$/.test(value)) {
    errorMsg.value = '请输入正确的数字 UID'
    return
  }
  loading.value = true
  errorMsg.value = ''
  const res = await store.login(value)
  loading.value = false
  if (res.ok) {
    uid.value = ''
  } else {
    errorMsg.value = res.message
  }
}
</script>

<template>
  <div class="mask" v-if="store.showLogin" @click.self="store.showLogin = false">
    <div class="login-dialog">
      <div class="dialog-header">
        <span>登录</span>
        <button class="close-btn" @click="store.showLogin = false" aria-label="关闭">
          <svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        </button>
      </div>

      <div class="dialog-body">
        <input
          v-model="uid"
          type="text"
          placeholder="请输入您的网易云uid"
          @keydown.enter="handleLogin"
        >
        <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

        <ol class="steps">
          <li>请 <a href="http://music.163.com" target="_blank" rel="noopener">点我(http://music.163.com)</a>打开网易云音乐官网</li>
          <li>点击页面右上角的“登录”</li>
          <li>点击您的头像，进入我的主页</li>
          <li>复制浏览器地址栏 /user/home?id= 后面的数字（网易云 UID）</li>
        </ol>

        <button class="submit-btn" :disabled="loading" @click="handleLogin">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}
.login-dialog {
  width: 440px;
  max-width: calc(100vw - 32px);
  background: #fff;
  color: #333;
  border-radius: 6px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25);
  overflow: hidden;
}
.dialog-header {
  height: 56px;
  padding: 0 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 17px;
  border-bottom: 1px solid #f0f0f0;
}
.close-btn {
  border: none;
  background: none;
  color: #888;
  cursor: pointer;
  display: flex;
  padding: 4px;
}
.close-btn:hover { color: #333; }
.dialog-body { padding: 24px 26px 28px; }
.dialog-body input {
  width: 100%;
  height: 40px;
  border: none;
  border-radius: 4px;
  background: #f2f2f5;
  color: #333;
  padding: 0 14px;
  font-size: 14px;
  outline: none;
}
.dialog-body input:focus { box-shadow: 0 0 0 2px rgba(194, 12, 12, 0.15); }
.error { color: #e53935; font-size: 12px; margin: 8px 0 0; }
.steps {
  margin: 22px 0 26px;
  padding-left: 20px;
  font-size: 14px;
  line-height: 1.9;
  color: #333;
}
.steps a { color: #e53935; }
.steps a:hover { text-decoration: underline; }
.submit-btn {
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 4px;
  background: #d33a31;
  color: #fff;
  font-size: 15px;
  cursor: pointer;
}
.submit-btn:hover { background: #b82d26; }
.submit-btn:disabled { opacity: 0.7; cursor: wait; }
</style>
