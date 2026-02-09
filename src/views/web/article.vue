<template>
  <div class="article_view">
    <blog_nav></blog_nav>
    <blog_banner :data="{
      abstract: data.abstract,
      banners: data.image_url,
      slogan: data.title
    }"></blog_banner>
    <main>
      <div class="container">
        <div class="article_container">
          <div class="head">
            <div class="title" :id="data.title">{{ data.title }}</div>
            <div class="date">
              发布时间：{{ dateFormat(data.created_at) }} （{{ relativeCurrentTime(data.created_at) }}）
            </div>
            <div class="tag">
              <IconTags></IconTags>
              <a-tag v-for="(item, index) in data.tags" :color="articleTagColorList[index]">{{ item }}</a-tag>
            </div>
            <!-- 算法题难度和平台信息 -->
            <div class="algorithm-meta" v-if="data.category === '算法题' && data.ext?.difficulty">
              <a-tag :color="difficultyColor">{{ difficultyText }}</a-tag>
              <a-tag v-if="data.ext?.platform" color="arcoblue">{{ data.ext.platform }}</a-tag>
              <a-button v-if="data.ext?.problem_link" type="outline" size="small" @click="openProblemLink">
                <template #icon><IconLink /></template>
                前往原题
              </a-button>
            </div>
          </div>
          <article>
            <MdPreview :editor-id="mdID" v-model="data.content" :theme="store.themeString"></MdPreview>
          </article>

          <!-- 算法题代码解法展示 -->
          <div class="algorithm-codes" v-if="data.category === '算法题' && data.ext?.code_list && data.ext.code_list.length > 0">
            <div class="codes-header">
              <IconCode /> 代码解法
            </div>
            <div class="code-item" v-for="(code, index) in data.ext.code_list" :key="index">
              <div class="code-title">
                <span class="code-index">解法 {{ index + 1 }}</span>
                <span class="code-name" v-if="code.title">{{ code.title }}</span>
                <a-tag size="small">{{ code.language }}</a-tag>
              </div>
              <div class="code-content">
                <MdPreview :editor-id="`code-${index}`" :model-value="'```' + code.language + '\n' + code.code + '\n```'" :theme="store.themeString"></MdPreview>
              </div>
            </div>
          </div>
          <div class="next_prev">
            <div class="prev">
              上一篇：
              <template v-if="data.prev">
                <a :href="`/article/${data.prev.id}`">{{ data.prev?.title }}</a>
              </template>
              <template v-else>已经是第一篇了</template>
            </div>
            <div class="next">
              下一篇：
              <template v-if="data.next">
                <a :href="`/article/${data.next.id}`" style="color: var(--active);">{{ data.next?.title }}</a>
              </template>
              <template v-else>已经是最后一篇了</template>
            </div>
          </div>

          <blog_comment ref="blogCommentRef" :article-id="id"></blog_comment>

        </div>
        <aside>
          <blog_user_info_preview :data="{
            avatar: data.user_avatar,
            nick_name: data.user_nick_name,
            sign: '欢迎来到我的主页',
            link: data.link,
            collects_count: data.collects_count,
            comment_count: data.comment_count,
            digg_count: data.digg_count,
            look_count: data.look_count,
          }"></blog_user_info_preview>
          <div :class="{ article_actions: true, isFixed: isFixed }">
            <blog_card title="文章目录" class="blog_article_dict">
              <MdCatalog :scroll-element="scorllElement" :offset-top="80" :theme="store.themeString"
                :scroll-element-offset-top="80" :editor-id="mdID"></MdCatalog>
            </blog_card>

            <div class="blog_article_action">
              <IconThumbUpFill :class="{ active: data.is_digg }" @click="articleDigg"></IconThumbUpFill>
              <IconStarFill :class="{ active: data.is_collect }" @click="articleColl"></IconStarFill>
              <IconDoubleUp @click="goTop"></IconDoubleUp>
              <IconMessage @click="goComment"></IconMessage>
            </div>
          </div>
        </aside>
      </div>
    </main>
    <blog_footer></blog_footer>
  </div>
</template>
<script setup lang="ts">
import Blog_nav from "@/components/web/blog_nav.vue";
import Blog_banner from "@/components/web/blog_banner.vue";
import { useRoute } from "vue-router";
import Blog_footer from "@/components/web/blog_footer.vue";
import Blog_user_info_preview from "@/components/common/blog_user_info_preview.vue";
import Blog_comment from "@/components/common/blog_comment.vue";
import { articleDetailApi } from "@/api/article_api";
import { nextTick, reactive, ref, watch, computed } from "vue";
import type { articleType } from "@/api/article_api";
import { dateFormat, relativeCurrentTime } from "@/utils/date";
import { MdPreview, MdCatalog } from "md-editor-v3";
import "md-editor-v3/lib/preview.css"
import { useStore } from "@/stores";
import { articleTagColorList } from "@/global/global";
import Blog_card from "@/components/common/blog_card.vue";
import { IconThumbUpFill, IconStarFill, IconDoubleUp, IconMessage, IconLink, IconCode } from "@arco-design/web-vue/es/icon";
import { articleDiggApi, articleCollectsPostApi } from "@/api/article_api";
import { Message } from "@arco-design/web-vue";
import { onUnmounted, onMounted } from "vue";
import { showLogin } from "@/components/common/blog_login";
import { IconTags } from "@arco-design/web-vue/es/icon";
import router from "@/router";


const mdID = "articleID_1007"

const top = ref(974 - 70)
const isFixed = ref(false)
const scorllElement = document.documentElement

const store = useStore()
const route = useRoute()
const id = ref<string>(route.params.id as string)
const data = reactive<articleType>({
  abstract: "",
  image_id: 0,
  image_url: "",
  category: "",
  collects_count: 0,
  comment_count: 0,
  created_at: "",
  digg_count: 0,
  id: "",
  link: "",
  look_count: 0,
  source: "",
  tags: [],
  title: "",
  updated_at: "",
  user_avatar: "",
  user_id: 0,
  user_nick_name: "",
})
const isCatalogShow = ref(false)

// 算法题难度显示
const difficultyText = computed(() => {
  const map: Record<number, string> = { 1: '简单', 2: '中等', 3: '困难' }
  return map[data.ext?.difficulty || 2] || '中等'
})

const difficultyColor = computed(() => {
  const map: Record<number, string> = { 1: 'green', 2: 'orange', 3: 'red' }
  return map[data.ext?.difficulty || 2] || 'orange'
})

function openProblemLink() {
  if (data.ext?.problem_link) {
    window.open(data.ext.problem_link, '_blank')
  }
}

async function getData() {
  try {
    isCatalogShow.value = false
    let res = await articleDetailApi(id.value)
    Object.assign(data, res.data)
    // 兼容旧数据：旧格式算法题字段在顶层，归并到 ext
    if (data.category === '算法题' && !data.ext) {
      const raw = res.data as any
      if (raw.difficulty || raw.platform || raw.problem_link || raw.code_list) {
        data.ext = {
          difficulty: raw.difficulty,
          platform: raw.platform,
          problem_link: raw.problem_link,
          problem_content: raw.problem_content,
          code_list: raw.code_list,
        }
      }
    }
    isCatalogShow.value = true
  } catch (error) {
    // 文章不存在
    Message.warning("文章不存在")
    router.push({
      name: "article_not_found"
    })
    return
  }
}

window.addEventListener("scroll", scroll)

function scroll() {
  if (document.documentElement.scrollTop >= top.value) {
    isFixed.value = true
  } else {
    isFixed.value = false
  }
}

onUnmounted(() => {
  window.removeEventListener("scroll", scroll)
})
onMounted(() => {
  let hash = route.hash
  if (hash !== "") {

    setTimeout(() => {
      let dom = document.querySelector(hash)
      if (dom) {
        let top = dom.getBoundingClientRect().top
        document.documentElement.scrollTo({
          top: top - 60,
          behavior: "smooth"
        })
      }
    }, 150)


  }
})


function goTop() {
  document.documentElement.scrollTo({
    top: 700 - 60,
    behavior: "smooth"
  })
}

const blogCommentRef = ref()

function goComment() {
  let box = document.querySelector(".add_comment") as HTMLElement
  if (!box) {
    return
  }

  let top = box.offsetTop
  document.documentElement.scrollTo({
    top: top - 60,
    behavior: "smooth"
  })
  setTimeout(() => {
    blogCommentRef.value.focus()
  }, 500)

}

async function articleDigg() {
  let res = await articleDiggApi(id.value)
  Message.success("点赞成功")
  data.digg_count++
  data.is_digg = true
  setTimeout(() => {
    data.is_digg = false
  }, 2000)
}

async function articleColl() {
  if (!store.isLogin) {
    Message.warning("请登录")
    showLogin()
    return
  }
  let res = await articleCollectsPostApi(id.value)
  data.is_collect = !data.is_collect as boolean
  if (data.is_collect) {
    data.collects_count++
  } else {
    data.collects_count--
  }
  Message.success("收藏成功")
}

watch(() => route.params, () => {
  if (route.params.id) {
    id.value = route.params.id as string
    getData()
  }
}, { immediate: true, deep: true })

</script>

<style lang="scss">
.article_view {
  main {
    width: 100%;
    display: flex;
    justify-content: center;
    background-color: var(--bg);
    padding-top: 20px;
    padding-bottom: 20px;

    .container {
      width: var(--container_width);
      display: flex;
      justify-content: space-between;

      aside {
        width: 300px;

        .blog_user_info_preview_component {
          margin-bottom: 20px;
        }

        .blog_article_dict {
          .body {
            max-height: calc(100vh - 400px);
            overflow: auto;
          }
        }


        .article_actions {

          position: relative;

          &.isFixed {
            position: fixed;
            top: 80px;
            width: 300px;
          }
        }


        .blog_article_action {
          margin-top: 20px;
          background-color: var(--color-bg-1);
          border-radius: 5px;
          height: 50px;
          display: flex;
          align-items: center;

          >svg {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 18px;
            color: var(--color-text-1);
            cursor: pointer;

            &:hover {
              color: var(--active);
            }

            &.active {
              color: var(--active);
            }
          }
        }

      }

      .article_container {
        width: calc(100% - 320px);

        .head {
          border-radius: 5px 5px 0 0;
          margin-bottom: 1px;
          background-color: var(--color-bg-1);
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;

          .title {
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 10px;
          }

          .date {
            margin-bottom: 10px;
            color: var(--color-text-2);
          }

          .tag {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-wrap: wrap;

            >svg {
              margin-right: 10px;
              font-size: 16px;
              font-weight: 600;
            }

            .arco-tag {
              margin-right: 10px;

              &:last-child {
                margin-right: 0;
              }
            }
          }

          .algorithm-meta {
            margin-top: 12px;
            display: flex;
            align-items: center;
            gap: 12px;
          }
        }

        .md-editor {
          background-color: var(--color-bg-1);
        }

        .algorithm-codes {
          background-color: var(--color-bg-1);
          margin-top: 1px;
          padding: 20px;

          .codes-header {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .code-item {
            margin-bottom: 16px;
            border: 1px solid var(--color-border);
            border-radius: 8px;
            overflow: hidden;

            &:last-child {
              margin-bottom: 0;
            }

            .code-title {
              padding: 12px 16px;
              background: var(--color-fill-1);
              display: flex;
              align-items: center;
              gap: 10px;
              border-bottom: 1px solid var(--color-border);

              .code-index {
                font-weight: 600;
                color: var(--active);
              }

              .code-name {
                color: var(--color-text-1);
              }
            }

            .code-content {
              .md-editor {
                border-radius: 0;
              }
            }
          }
        }

        .next_prev {
          background-color: var(--color-bg-1);
          border-radius: 0 0 5px 5px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          margin-top: 1px;
          margin-bottom: 20px;

          a {
            color: var(--color-text-2);
          }
        }
      }

      .md-editor-catalog-link span:hover {
        color: var(--active);
      }

      .md-editor-catalog-active>span {
        color: var(--active);
      }
    }
  }
}

// 移动端适配
@media screen and (max-width: 768px) {
  .article_view {
    main {
      padding-top: 10px;
      padding-bottom: 10px;

      .container {
        flex-direction: column;
        padding: 0 10px;

        aside {
          display: none;
        }

        .article_container {
          width: 100%;

          .head {
            padding: 15px;

            .title {
              font-size: 18px;
            }

            .date {
              font-size: 13px;
            }

            .algorithm-meta {
              flex-wrap: wrap;
              gap: 8px;
            }
          }

          .algorithm-codes {
            padding: 15px;

            .code-item .code-title {
              flex-wrap: wrap;
              padding: 10px 12px;
            }
          }

          .next_prev {
            flex-direction: column;
            gap: 10px;
            padding: 15px;
            font-size: 14px;
          }
        }
      }
    }
  }
}
</style>