<template>
  <div class="blog_login">
    <!-- 背景装饰元素 -->
    <div class="decoration-elements">
      <div class="decoration-circle circle-1"></div>
      <div class="decoration-circle circle-2"></div>
      <div class="decoration-circle circle-3"></div>
      <div class="decoration-square square-1"></div>
      <div class="decoration-square square-2"></div>
      <div class="decoration-triangle triangle-1"></div>
      <div class="decoration-triangle triangle-2"></div>
    </div>
    
    <!-- 登录表单区域 -->
    <div class="blog_login_mask">
      <blog_login_form @ok="ok" :qq-redirect-path="back"></blog_login_form>
    </div>
  </div>
</template>
<script setup lang="ts">
import Blog_login_form from "@/components/common/blog_login_form.vue";
import router from "@/router";
import {useRoute} from "vue-router";
import {qqLoginApi} from "@/api/user_api";
import {Message} from "@arco-design/web-vue";
import {useStore} from "@/stores";

interface routerQuery {
  flag?: string
  code?: string
}
interface historyState {
  back: string
}

const store = useStore()
const route = useRoute()

// 获取返回路径
const historyState = window.history.state as historyState | null
const back: string = historyState?.back || ""

// 登录成功回调
function ok() {
  const backPath = window.history.state?.back
  // 拿不到之前的路径，就跳转首页
  if (backPath === null || backPath === undefined) {
    router.push({name: "index"})
    return
  }
  router.push(backPath)
}

async function init(query: routerQuery) {
  if (!query.code || !query.flag) {
    return
  }
  let res = await qqLoginApi(query.code)
  Message.success("登录成功")
  store.setToken(res.data)

  // 重定向到点击登录的页面
  let path = localStorage.getItem("redirectPath")
  if (path === null) {
    path = "/"
  }
  router.push(path)
}

init(route.query)


</script>
<style lang="scss">
.blog_login {
  width: 100%;
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4facfe 75%, #00f2fe 100%);
  background-size: 400% 400%;
  animation: gradientShift 15s ease infinite;
  display: flex;
  align-items: center;
  justify-content: center;

  // 装饰元素容器
  .decoration-elements {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    z-index: 1;
    pointer-events: none;
  }

  // 圆形装饰
  .decoration-circle {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    
    &.circle-1 {
      width: 300px;
      height: 300px;
      top: 10%;
      left: 10%;
      animation: float 20s ease-in-out infinite;
    }
    
    &.circle-2 {
      width: 200px;
      height: 200px;
      bottom: 15%;
      right: 10%;
      animation: float 25s ease-in-out infinite reverse;
    }
    
    &.circle-3 {
      width: 150px;
      height: 150px;
      top: 50%;
      right: 15%;
      animation: float 18s ease-in-out infinite;
    }
  }

  // 方形装饰
  .decoration-square {
    position: absolute;
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(15px);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transform: rotate(45deg);
    
    &.square-1 {
      width: 120px;
      height: 120px;
      top: 25%;
      right: 20%;
      animation: rotate 30s linear infinite;
    }
    
    &.square-2 {
      width: 80px;
      height: 80px;
      bottom: 25%;
      left: 15%;
      animation: rotate 25s linear infinite reverse;
    }
  }

  // 三角形装饰
  .decoration-triangle {
    position: absolute;
    width: 0;
    height: 0;
    border-style: solid;
    opacity: 0.15;
    
    &.triangle-1 {
      border-width: 0 60px 100px 60px;
      border-color: transparent transparent rgba(255, 255, 255, 0.3) transparent;
      top: 20%;
      right: 25%;
      animation: float 22s ease-in-out infinite;
    }
    
    &.triangle-2 {
      border-width: 100px 60px 0 60px;
      border-color: rgba(255, 255, 255, 0.3) transparent transparent transparent;
      bottom: 20%;
      left: 20%;
      animation: float 28s ease-in-out infinite reverse;
    }
  }

  // 登录表单区域
  .blog_login_mask {
    position: relative;
    width: 480px;
    max-width: 90%;
    background: linear-gradient(180deg, 
      rgba(255, 255, 255, 0.25) 0%, 
      rgba(255, 255, 255, 0.35) 100%);
    backdrop-filter: blur(30px) saturate(180%);
    -webkit-backdrop-filter: blur(30px) saturate(180%);
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 60px 50px;
    border-radius: 24px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12),
                0 0 0 1px rgba(255, 255, 255, 0.3) inset,
                0 0 80px rgba(255, 255, 255, 0.08) inset;
    z-index: 10;
    border: 1px solid rgba(255, 255, 255, 0.4);
  }
}

@keyframes gradientShift {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) scale(1);
    opacity: 0.6;
  }
  33% {
    transform: translate(30px, -30px) scale(1.1);
    opacity: 0.8;
  }
  66% {
    transform: translate(-20px, 20px) scale(0.9);
    opacity: 0.4;
  }
}

@keyframes rotate {
  0% {
    transform: rotate(45deg);
  }
  100% {
    transform: rotate(405deg);
  }
}


// 暗色主题适配
body[arco-theme='dark'] {
  .blog_login {
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #1a1a2e 100%);
    background-size: 400% 400%;

    .decoration-circle,
    .decoration-square {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.1);
    }

    .decoration-triangle {
      opacity: 0.08;
    }

    .blog_login_mask {
      background: linear-gradient(180deg, 
        rgba(0, 0, 0, 0.3) 0%, 
        rgba(0, 0, 0, 0.4) 100%);
      border: 1px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.25),
                  0 0 0 1px rgba(255, 255, 255, 0.15) inset,
                  0 0 80px rgba(255, 255, 255, 0.05) inset;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .blog_login {
    .blog_login_mask {
      width: 95%;
      padding: 40px 30px;
      border-radius: 16px;
    }
  }
}
</style>