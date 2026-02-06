<template>
  <div :class="{blog_nav: true, isShow: isShow}">
    <div class="blog_nav_container">
      <!-- 移动端菜单按钮 -->
      <div class="mobile-menu-toggle" v-if="isMobile" @click="toggleMobileMenu">
        <i class="menu-icon">≡</i>
      </div>
      
      <div class="left" :class="{ 'mobile': isMobile }">
        <a class="logo" href="/">
          <div class="slogan">
            <span v-for="(char, index) in store.siteInfo.slogan" :key="index" :class="{ 'no-char': char === 'の' }">{{ char }}</span>
          </div>
          <div class="en_slogan">{{ store.siteInfo.slogan_en }}</div>
        </a>
        
        <!-- 移动端导航 -->
        <div class="mobile-nav" v-if="isMobile" :class="{ 'active': showMobileMenu }">
          <div class="mobile-nav-header">
            <span>菜单</span>
            <span class="close-btn" @click="toggleMobileMenu">×</span>
          </div>
          <div class="nav">
            <template v-for="item in navList">
              <a target="_blank" :href="item.path" v-if="item.path.startsWith('http')"
                :title="item.title" @click="toggleMobileMenu">{{ item.title }}</a>
              <router-link :to="item.path" v-else @click="toggleMobileMenu">{{ item.title }}</router-link>
            </template>
          </div>
          <div class="mobile-nav-footer">
            <blog_search></blog_search>
            <div class="login" v-if="!store.isLogin">
              <router-link :to="{name: 'login'}" @click="toggleMobileMenu">登录</router-link>
            </div>
            <div class="user_info" v-else>
              <blog_user_info_menu></blog_user_info_menu>
            </div>
            <div class="theme">
              <blog_theme/>
            </div>
          </div>
        </div>
        
        <!-- 桌面端导航 -->
        <template v-if="!isMobile">
          <div class="nav">
            <template v-for="item in navList">
              <a target="_blank" :href="item.path" v-if="item.path.startsWith('http')"
                 :title="item.title">{{ item.title }}</a>
              <router-link :to="item.path" v-else>{{ item.title }}</router-link>
            </template>
          </div>
          <blog_search></blog_search>
        </template>
      </div>
      
      <!-- 桌面端右侧区域 -->
      <div class="right" v-if="!isMobile">
        <div class="login" v-if="!store.isLogin">
          <router-link :to="{name: 'login'}">登录</router-link>
        </div>
        <div class="user_info" v-else>
          <blog_user_info_menu></blog_user_info_menu>
        </div>
        <div class="theme">
          <blog_theme/>
        </div>
      </div>
    </div>
    
    <!-- 移动端导航背景遮罩 -->
    <div class="mobile-nav-overlay" v-if="isMobile && showMobileMenu" @click="toggleMobileMenu"></div>
  </div>
</template>

<script setup lang="ts">
import {IconSearch} from "@arco-design/web-vue/es/icon";
import Blog_theme from "@/components/common/blog_theme.vue";
import {useStore} from "@/stores";
import Blog_user_info_menu from "@/components/common/blog_user_info_menu.vue";
import {menuNameListApi} from "@/api/menu_api";
import type {menuNameType} from "@/api/menu_api";
import {reactive, ref, onMounted} from "vue";
import {onUnmounted} from "vue";
import Blog_search from "@/components/web/blog_search.vue";
import {bigModelSettingsApi} from "@/api/big_model_api";
import type {bigModelSettingsType} from "@/api/big_model_api";

interface Props {
  noScroll?: boolean // 不需要滚动监听
}

const props = defineProps<Props>()
const {noScroll = false} = props

const store = useStore()

const navList = ref<menuNameType[]>([])

const isShow = ref(true)
const isMobile = ref(false)
const showMobileMenu = ref(false)

// 检测移动端
const checkMobile = () => {
  isMobile.value = window.innerWidth <= 768;
  if (!isMobile.value) {
    showMobileMenu.value = false; // 切换到桌面端时关闭移动端菜单
  }
};

// 切换移动端菜单
const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value;
  // 打开菜单时禁止滚动
  if (showMobileMenu.value) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
};

onMounted(() => {
  checkMobile();
  window.addEventListener('resize', checkMobile);
});

if (!noScroll) {
  isShow.value = false
  window.addEventListener("scroll", scroll)
  scroll()
}

function scroll() {
  let top = document.documentElement.scrollTop
  if (top >= 200) {
    isShow.value = true
  } else {
    isShow.value = false
  }
}

onUnmounted(() => {
  if (!noScroll) {
    window.removeEventListener("scroll", scroll)
  }
  window.removeEventListener('resize', checkMobile);
  document.body.style.overflow = ''; // 恢复滚动
})

async function getData() {
  const val = sessionStorage.getItem("navList")
  if (val !== null) {
    try {
      navList.value = JSON.parse(val)
      return
    } catch (e) {
    }
  }
  let res = await menuNameListApi()
  navList.value = res.data
  if (store.bigModelInfo.enable){
    // 大模型启用
    // 在特定位置加入大模型菜单
    // navList.value
    navList.value.splice(store.bigModelInfo.order, 0, {
      id: 12345,
      title: "大模型",
      path: "/bigModel/square"
    })
  }
  sessionStorage.setItem("navList", JSON.stringify(navList.value))
}

getData()

</script>
<style lang="scss">
.blog_nav {
  width: 100%;
  top: 0;
  display: flex;
  justify-content: center;
  position: fixed;
  transition: all .3s;
  color: var(--color-text-1);
  z-index: 100;

  a, .slogan, .en_slogan, .menu-icon {
    color: #555555;
    font-weight: 600;
  }

  &:not(.isShow) {
    background: linear-gradient(to right, rgba(252, 252, 252, 0.9), rgba(255, 255, 255, 0.9), rgba(252, 252, 252, 0.9));
    backdrop-filter: blur(5px);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.02);
    border-bottom: 1px solid rgba(0, 0, 0, 0.03);
    
    a, .slogan, .en_slogan, .menu-icon {
      color: #555555;
      font-weight: 600;
    }
  }

  &.isShow {
    background: linear-gradient(to right, rgba(253, 253, 253, 0.97), rgba(255, 255, 255, 0.97), rgba(253, 253, 253, 0.97));
    backdrop-filter: blur(5px);
    color: #555555;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);
    border-bottom: 1px solid rgba(0, 0, 0, 0.05);

    a, .slogan, .en_slogan, .menu-icon {
      color: #555555;
    }
  }

  a {
    text-decoration: none;
    color: #555555;
    transition: all 0.3s ease;
    font-weight: 600;
    letter-spacing: 0.5px;
    font-size: 17px;

    &.router-link-exact-active {
      color: #333;
      font-weight: 700;
    }
    
    &:hover {
      color: #333;
      transform: translateY(-1px);
    }
  }

  .blog_nav_container {
    width: var(--container_width);
    height: 60px;
    display: flex;
    align-items: center;
    position: relative;
    
    // 移动端菜单按钮
    .mobile-menu-toggle {
      width: 40px;
      height: 40px;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      position: absolute;
      left: 10px;
      border-radius: 50%;
      transition: all 0.3s ease;
      background: rgba(255, 255, 255, 0.3);
      box-shadow: none;
      
      &:hover {
        transform: scale(1.1);
        background: rgba(255, 255, 255, 0.5);
      }
      
      .menu-icon {
        font-size: 26px;
        color: #555555;
      }
    }

    .left {
      flex: 1;
      display: flex;
      align-items: center;
      min-width: 0;
      
      &.mobile {
        width: 100%;
        justify-content: center;
      }

      .logo {
        margin-right: 30px;
        flex-shrink: 0;
        transition: all 0.3s ease;
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        
        &:after {
          content: '';
          position: absolute;
          bottom: -6px;
          left: 0;
          width: 30px;
          height: 2px;
        }
        
        &:hover {
          transform: translateY(-1px);
          
          &:after {
            width: 100%;
          }
        }

        .slogan {
          font-size: 26px;
          font-weight: 700;
          color: #555555;
          letter-spacing: 0.8px;
          
          span {
            background: linear-gradient(to right, #555555, #777777);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          
          .no-char {
            display: inline-block;
            transform-origin: center center;
            -webkit-text-fill-color: #555555 !important;
            background: none !important;
            color: #555555;
          }
        }
        
        &:hover .slogan .no-char {
          animation: rotateNoChar 1.5s linear infinite;
        }

        .en_slogan {
          width: 100%;
          text-align: center;
          font-size: 14px;
          font-weight: 600;
          color: #888888;
          font-style: italic;
        }
      }

      .nav {
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        gap: 24px;

        > a {
          font-size: 17px;
          position: relative;
          color: #555555;
          padding: 5px 0;
          white-space: nowrap;
          
          &:after {
            content: '';
            position: absolute;
            width: 0;
            height: 2px;
            bottom: 0;
            left: 50%;
            background: linear-gradient(to right, #555555, rgba(85, 85, 85, 0.3));
            transition: all 0.3s ease;
            border-radius: 2px;
          }
          
          &:hover:after, &.router-link-exact-active:after {
            width: 100%;
            left: 0;
          }
        }
      }

      .blog_search {
        margin-left: 16px;

        svg {
          cursor: pointer;
          transition: all 0.3s ease;
          
          &:hover {
            transform: scale(1.1);
            color: var(--active);
          }
        }
      }
      
      // 移动端导航
      .mobile-nav {
        position: fixed;
        top: 0;
        left: -280px;
        width: 280px;
        height: 100vh;
        background: rgba(255, 255, 255, 0.9);
        backdrop-filter: blur(10px);
        z-index: 1000;
        transition: left 0.3s ease;
        display: flex;
        flex-direction: column;
        border-right: none;
        
        &.active {
          left: 0;
          box-shadow: none;
        }
        
        .mobile-nav-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 15px;
          border-bottom: 1px solid var(--color-border);
          background: var(--color-bg-1);
          
          span {
            font-size: 18px;
            font-weight: 600;
            color: var(--color-text-1);
          }
          
          .close-btn {
            font-size: 24px;
            cursor: pointer;
            width: 30px;
            height: 30px;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 50%;
            transition: all 0.2s ease;
            background-color: var(--color-fill-2);
            
            &:hover {
              background-color: var(--color-fill-3);
              transform: rotate(90deg);
            }
          }
        }
        
        .nav {
          padding: 20px 15px;
          display: flex;
          flex-direction: column;
          
          > a {
            margin: 0 0 15px 0;
            padding: 10px 15px;
            border-radius: 8px;
            transition: all 0.2s ease;
            background-color: transparent;
            
            &:last-child {
              margin-bottom: 0;
            }
            
            &:hover, &.router-link-exact-active {
              background: var(--color-fill-2);
            }
          }
        }
        
        .mobile-nav-footer {
          margin-top: auto;
          padding: 15px;
          border-top: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          gap: 15px;
          background: var(--color-bg-1);
          
          .login, .user_info, .theme {
            margin: 10px 0;
            
            a {
              display: inline-block;
              padding: 8px 15px;
              background: var(--color-fill-2);
              border-radius: 20px;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
              transition: all 0.3s ease;
              
              &:hover {
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                transform: translateY(-2px);
                background: var(--color-fill-3);
              }
            }
          }
        }
      }
    }

    .right {
      flex-shrink: 0;
      display: flex;
      justify-content: flex-end;
      align-items: center;

      .login, .user_info {
        a {
          display: inline-block;
          padding: 8px 20px;
          background: #f5f5f5;
          color: #666666;
          border-radius: 20px;
          transition: all 0.3s ease;
          font-weight: 600;
          font-size: 15px;
          border: none;
          
          &:hover {
            background: #eeeeee;
            color: #333333;
            transform: translateY(-1px);
          }
          
          &:active {
            transform: translateY(0);
            background: #e0e0e0;
          }
        }
      }

      .theme {
        margin-left: 20px;
        display: flex;
        align-items: center;

        svg {
          cursor: pointer;
          transition: all 0.3s ease;
          color: #555555;
          
          &:hover {
            color: #333;
          }
        }
      }
    }
  }
  
  // 移动端导航背景遮罩
  .mobile-nav-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 999;
    backdrop-filter: blur(3px);
  }
}

// 中等屏幕媒体查询
@media screen and (min-width: 769px) and (max-width: 1200px) {
  .blog_nav {
    .blog_nav_container {
      .left {
        .logo {
          margin-right: 20px;

          .slogan {
            font-size: 20px;
          }

          .en_slogan {
            font-size: 11px;
          }
        }

        .nav {
          gap: 16px;

          > a {
            font-size: 15px;
          }
        }
      }
    }
  }
}

// 移动端媒体查询
@media screen and (max-width: 768px) {
  .blog_nav {
    .blog_nav_container {
      padding: 0 15px;
      justify-content: center;
      
      .left {
        .logo {
          margin-right: 0;
          
          .slogan {
            font-size: 18px;
          }
          
          .en_slogan {
            font-size: 10px;
          }
        }
      }
    }
  }
}

@keyframes rotateNoChar {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>