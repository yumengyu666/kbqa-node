<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="not-found">
    <div class="not-found-card">
      <h1>404</h1>
      <p>页面未找到</p>
      <button class="home-btn" @click="goHome">返回首页</button>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: #f5f6fa;
}

.not-found-card {
  text-align: center;
}

.not-found-card h1 {
  font-size: 72px;
  font-weight: 700;
  color: #6366f1;
  margin-bottom: 8px;
}

.not-found-card p {
  font-size: 16px;
  color: #6b7280;
  margin-bottom: 24px;
}

.home-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: opacity 0.15s;
}

.home-btn:hover {
  opacity: 0.9;
}
</style>
