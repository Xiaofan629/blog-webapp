<template>
  <div class="blog_admin">
    <div class="mobile_menu_overlay" v-if="mobileMenuVisible" @click="mobileMenuVisible = false"></div>
    <aside :class="{collapsed: store.collapsed, mobile_show: mobileMenuVisible}">
      <Blog_logo></Blog_logo>
      <Blog_menu @menu-click="mobileMenuVisible = false"></Blog_menu>
    </aside>
    <main :class="{isLaptops: isLaptops1}">
      <div class="blog_head">
        <div class="mobile_menu_btn" @click="mobileMenuVisible = !mobileMenuVisible">
          <IconMenu></IconMenu>
        </div>
        <Blog_bread_crumb></Blog_bread_crumb>
        <div class="blog_function_area">
          <IconHome class="action_icon" @click="goIndex"></IconHome>
          <Blog_theme></Blog_theme>
          <Blog_user_info_menu></Blog_user_info_menu>
        </div>
      </div>
      <Blog_tabs></Blog_tabs>
      <div class="blog_container">
        <router-view v-slot="{Component}">
          <transition name="fade" mode="out-in">
            <component :is="Component"></component>
          </transition>
        </router-view>
      </div>
    </main>

  </div>
</template>
<script setup lang="ts">
import Blog_menu from "@/components/admin/blog_menu.vue";
import {IconHome, IconDown, IconMenu} from '@arco-design/web-vue/es/icon';
import type {Component} from "vue";
import {useRouter} from "vue-router";
import {useRoute} from "vue-router";
import {ref} from "vue";
import Blog_bread_crumb from "@/components/admin/blog_bread_crumb.vue";
import Blog_logo from "@/components/admin/blog_logo.vue";
import Blog_tabs from "@/components/admin/blog_tabs.vue";
import Blog_theme from "@/components/common/blog_theme.vue";
import {useStore} from "@/stores";
import Blog_user_info_menu from "@/components/common/blog_user_info_menu.vue";
const isLaptops1 = isLaptops

const store = useStore()
const route = useRoute()
const router = useRouter()

const mobileMenuVisible = ref(false)

router.afterEach(() => {
  mobileMenuVisible.value = false
})

function goIndex() {
  router.push({
    name: "index"
  })
}


</script>
<style lang="scss">
.blog_admin {
  display: flex;
  color: var(--color-text-1);
  height: 100vh;
  overflow-y: hidden;

  aside {
    width: 240px;
    border-right: 1px solid var(--bg);
    height: 100vh;
    background-color: var(--color-bg-1);
    transition: all .3s;
    position: relative;

    .blog_menu{
      height: calc(100vh - 90px);
      overflow-y: auto;
      overflow-x: hidden;
    }
  }

  aside.collapsed {
    width: 48px;

    & ~ main {
      width: calc(100% - 48px);
    }
  }

  main {
    width: calc(100% - 240px);
    transition: all .3s;

    .blog_head {
      width: 100%;
      height: 60px;
      border-bottom: 1px solid var(--bg);
      display: flex;
      justify-content: space-between;
      padding: 0 20px;
      align-items: center;
      background-color: var(--color-bg-1);

      .mobile_menu_btn {
        display: none;
        cursor: pointer;
        font-size: 20px;
        margin-right: 10px;
      }

      .blog_function_area {
        display: flex;
        align-items: center;

        .action_icon {
          margin-right: 10px;
          cursor: pointer;
          font-size: 16px;
          transition: color .3s;

          &:hover {
            color: var(--active);
          }
        }
      }
    }


    .blog_container {
      background-color: var(--bg);
      height: calc(100vh - 90px);
      padding: 20px;
      overflow-y: auto;
      overflow-x: hidden;
    }

  }
}

.mobile_menu_overlay {
  display: none;
}

.fade-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

.fade-enter-active {
  transform: translateX(-30px);
  opacity: 0;
}

.fade-enter-to {
  transform: translateX(0px);
  opacity: 1;
}

.fade-leave-active, .fade-enter-active {
  transition: all 0.3s ease-out;
}

@media screen and (max-width: 768px) {
  .mobile_menu_overlay {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.4);
    z-index: 999;
  }

  .blog_admin {
    aside {
      position: fixed;
      left: -240px;
      top: 0;
      z-index: 1000;
      box-shadow: none;

      &.mobile_show {
        left: 0;
        box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
      }
    }

    aside.collapsed {
      left: -48px;

      &.mobile_show {
        left: 0;
      }
    }

    main {
      width: 100% !important;

      .blog_head {
        padding: 0 10px;

        .mobile_menu_btn {
          display: flex !important;
          align-items: center;
        }
      }

      .blog_container {
        padding: 10px;
        height: calc(100vh - 90px);
      }
    }
  }
}

</style>