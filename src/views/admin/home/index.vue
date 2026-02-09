<template>
  <div class="home_view">
    <blog_home_welcome></blog_home_welcome>
    <div class="main">
      <div class="left">
        <blog_card title="快捷入口" class="quick_entry">
          <div class="item" v-for="item in quickEntryList">
            <div class="icon" @click="goLink(item)">
              <component :is="item.font"></component>
            </div>
            <div class="text">{{ item.text }}</div>
          </div>
        </blog_card>
        <blog_card class="statistics" title="数据统计">
          <login_data_charts></login_data_charts>
        </blog_card>
      </div>
      <div class="right">
        <blog_card title="更新日志" class="update_log">
          <div class="item" v-for="(item, index) in updateLogList">
            <div class="line1">
                   <span>
             <span class="index">{{ index + 1 }}.</span>
             <span class="content"><a-typography-paragraph :ellipsis="{
        rows: 1,
        showTooltip: true,
        css: true
      }">{{ item.title }}</a-typography-paragraph></span>
           </span>
              <span class="date" :title="dateFormat(item.created_at)">{{ relativeCurrentTime(item.created_at) }}</span>
            </div>
            <ul class="line2" v-if="item.items">
              <li v-for="li in item.items">{{ li }}</li>
            </ul>
          </div>
        </blog_card>
      </div>
    </div>

  </div>
</template>

<script lang="ts" setup>
import Blog_card from "@/components/common/blog_card.vue";
import type {Component} from "vue";
import {IconSettings, IconUser, IconMessage, IconBook, IconUserGroup} from "@arco-design/web-vue/es/icon";
import router from "@/router";
import {relativeCurrentTime, dateFormat} from "@/utils/date";
import Login_data_charts from "@/components/charts/login_data_charts.vue";
import Blog_home_welcome from "@/components/admin/blog_home_welcome.vue";
import {h} from "vue";
import {defineComponent} from "vue";
import {useStore} from "@/stores";


const store = useStore()
interface quickEntryType {
  font: Component
  text: string // 文字
  name?: string // 路由的名称
  link?: string // 可以跳外部链接
}

let quickEntryList: quickEntryType[] = [
  {
    font: IconUser,
    text: "个人信息",
    name: "user_info"
  },
  {
    font: IconMessage,
    text: "群聊管理",
    name: "chat_list"
  },
  {
    font: IconSettings,
    text: "系统日志",
    name: "log_list"
  },
  {
    font: defineComponent({
      render: () => {
        return h("i", {class: "fa fa-comments"})
      }
    }),
    text: "评论列表",
    name: "comment_list"
  },
  {
    font: IconBook,
    text: "文章列表",
    name: "article_list"
  },
  {
    font: IconUserGroup,
    text: "用户列表",
    name: "user_list"
  },
]

if (store.isGeneral){
  quickEntryList = [
    {
      font: IconUser,
      text: "个人信息",
      name: "user_info"
    }
  ]
}


function goLink(item: quickEntryType) {
  if (item.name) {
    router.push({
      name: item.name
    })
    return
  }
  if (item.link) {
    window.open(item.link, "_blank")
  }

}


interface updateLogType {
  id?: number
  title: string
  created_at: string
  items?: string[]
}

const updateLogList: updateLogType[] = [
  {
    title: "博客初开发",
    created_at: "2024-4-24",
    items: [
      "技术栈：gin + vue3",
    ]
  },
  {
    title: "博客正式部署上线",
    created_at: "2025-3-31",
    items: [
      "包含 用户、文章、评论、图片、聊天室、系统管理等模块",
    ]
  },
  {
    title: "博客新增大模型模块",
    created_at: "2025-4-21",
    items: [
      "新增大模型模块，支持多种自定义大模型的对话",
    ]
  },
  {
    title: "博客完善权限控制",
    created_at: "2025-4-27",
    items: [
      "完善权限控制，对 api 以及 web 页面根据角色进行权限控制",
    ]
  }
]


</script>

<style lang="scss">
.home_view {

  .main {
    display: flex;
    justify-content: space-between;
    margin-top: 20px;

    .left {
      width: 70%;

      .quick_entry {
        .body {
          display: flex;
          overflow: hidden;
        }

        .item {
          display: flex;
          flex-direction: column;
          justify-content: center;
          margin-right: 50px;
          align-items: center;

          &:last-child {
            margin-right: 0;
          }

          .icon {
            background-color: var(--color-fill-2);
            border-radius: 10px;
            width: 60px;
            height: 60px;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 24px;
            transition: all .3s;
            cursor: pointer;

            svg {
              transition: all .3s;
            }

            &:hover {
              transform: scale(1.05);

              svg {
                transform: scale(1.20);
              }
            }
          }

          .text {
            margin-top: 5px;
            color: var(--color-text-2);
          }
        }
      }

      .statistics {
        margin-top: 20px;
      }
    }

    .right {
      width: calc(30% - 20px);

      .update_log {
        .item {
          color: var(--color-text-2);
          margin-bottom: 15px;

          .line1 {
            display: flex;
            align-items: center;
            justify-content: space-between;

            > span {
              display: flex;
              align-items: center;
              white-space: nowrap;

              .index {
                margin-right: 10px;
              }
            }

            .content {
              display: flex;

              .arco-typography {
                margin-bottom: 0;
                display: inline-block;
              }
            }
          }

          .line2 {
            margin: 5px 0;
            line-height: 1.5rem;
          }

        }
      }
    }
  }
}

@media screen and (max-width: 768px) {
  .home_view {
    .main {
      flex-direction: column;

      .left {
        width: 100%;

        .quick_entry .body {
          flex-wrap: wrap;
          gap: 10px;
        }

        .quick_entry .item {
          margin-right: 0;
        }
      }

      .right {
        width: 100%;
        margin-top: 20px;
      }
    }
  }
}
</style>