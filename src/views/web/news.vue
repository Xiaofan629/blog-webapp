<template>
  <div class="news_view">
    <blog_nav></blog_nav>
    <blog_banner></blog_banner>
    <main>
      <div class="container">
        <div class="news_detail">
          <aside>
            <div @click="checkAside(item)" :class="{item: true, active: params.id === item.id}"
                 v-for="item in newsAside">
              <img :src="item.font" alt="">
              <span>{{ item.name }}</span>
            </div>
          </aside>
          <div class="content">
            <div class="head">
              <img :src="activeFont" alt="">
              <span>{{ activeName }} · 热搜榜</span>
            </div>
            <div class="body">
              <div class="item" v-for="item in newsList">
                <span class="index">{{ item.index }}</span>
                <span class="title">
                  <a :href="item.link" target="_blank">{{ item.title }}</a>
                </span>
                <span class="hot">{{ item.hotValue }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
    <blog_footer></blog_footer>
  </div>
</template>
<script setup lang="ts">
import Blog_nav from "@/components/web/blog_nav.vue";
import Blog_banner from "@/components/web/blog_banner.vue";
import Blog_footer from "@/components/web/blog_footer.vue";
import {reactive, ref, onMounted, onUnmounted} from "vue";
import {computed} from "vue";
import type {newsType} from "@/api/news_api";
import {newsListApi} from "@/api/news_api";

interface newsAsideType {
  id: string
  name: string
  font: string
}

const isMobile = ref(false);

// 检测设备类型
const checkMobile = () => {
  isMobile.value = window.innerWidth <= 768;
};

onMounted(() => {
  checkMobile();
  window.addEventListener('resize', checkMobile);
});

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile);
});

const newsAside: newsAsideType[] = [
  {
    name: '微博',
    id: 'KqndgxeLl9',
    font: '/image/new/weibo.png',
  },
  {
    name: '知乎',
    id: 'mproPpoq6O',
    font: '/image/new/zhihu.png',
  },
  {
    name: '哔哩哔哩',
    id: '74KvxwokxM',
    font: '/image/new/bilibili.png',
  },
  {
    name: '微信',
    id: 'WnBe01o371',
    font: '/image/new/weixin.png',
  },
  {
    name: '百度',
    id: 'Jb0vmloB1G',
    font: '/image/new/baidu.png',
  },
  {
    name: '36氪',
    id: 'Q1Vd5Ko85R',
    font: '/image/new/36ker.png',
  },
  {
    name: '抖音',
    id: 'DpQvNABoNE',
    font: '/image/new/douyin.png',
  },
  {
    name: '拼多多',
    id: 'ARe1QZ2e7n',
    font: '/image/new/pingduoduo.png',
  }
]

const params = reactive({
  id: "KqndgxeLl9",
  size: 50,
  type: "hot",
  page: 1
})


function checkAside(item: newsAsideType) {
  params.id = item.id
  getData()
}


const activeFont = computed(() => {
  return (newsAside.find((item) => params.id === item.id) as newsAsideType).font
})

const activeName = computed(() => {
  return (newsAside.find((item) => params.id === item.id) as newsAsideType).name
})

const newsList = ref<newsType[]>([])

async function getData() {
  let res = await newsListApi(params)
  newsList.value = res.data
}

getData()

</script>
<style lang="scss">
.news_view {
  main {
    display: flex;
    margin-top: 20px;
    justify-content: center;
    margin-bottom: 20px;

    .container {
      width: var(--container_width);
      display: flex;
      flex-direction: column;
      align-items: center;

      .news_detail {
        width: 100%;
        background-color: var(--color-bg-1);
        border-radius: 5px;
        margin-bottom: 10px;
        display: flex;

        aside {
          width: 240px;
          border-right: 1px solid var(--bg);
          padding: 20px 0;

          .item {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 40px;
            color: var(--color-text-2);
            cursor: pointer;
            transition: all .3s;

            &:hover {
              color: var(--active);
            }

            &.active {
              background-color: var(--active);
              color: white;
            }

            img {
              width: 30px;
              height: 30px;
              border-radius: 5px;
            }

            span {
              margin-left: 10px;
            }
          }
        }

        .content {
          width: calc(100% - 240px);

          .head {
            height: 60px;
            border-bottom: 1px solid var(--bg);
            display: flex;
            align-items: center;
            padding: 0 20px;

            img {
              width: 35px;
              height: 35px;
              border-radius: 50%;
              display: block;
            }

            span {
              font-size: 18px;
              margin-left: 10px;
            }
          }

          .body {
            padding: 20px;

            .item {
              display: flex;
              justify-content: space-between;
              color: var(--color-text-2);
              margin-bottom: 10px;
              align-items: center;

              .index {
                background-color: var(--color-fill-2);
                width: 20px;
                height: 20px;
                border-radius: 5px;
                display: flex;
                justify-content: center;
                align-items: center;
                margin-right: 5px;
              }

              a {
                color: var(--color-text-2);
              }

              .title {
                width: 90%;
              }

              .hot {
                white-space: nowrap;
              }

              &:nth-child(1) {
                .index {
                  background-color: #fe2d46;
                  color: white;
                }
              }

              &:nth-child(2) {
                .index {
                  background-color: #ff6600;
                  color: white;
                }
              }

              &:nth-child(3) {
                .index {
                  background-color: #faa90e;
                  color: white;
                }
              }
            }
          }
        }
      }

      .link a {
        color: var(--color-text-2);
      }

    }
  }
}

// 移动端适配
@media screen and (max-width: 768px) {
  .news_view {
    main {
      .container {
        padding: 0 10px;

        .news_detail {
          flex-direction: row;
          overflow: hidden;

          aside {
            min-width: 80px;
            width: 80px;
            flex-shrink: 0;
            padding: 5px 0;

            .item {
              height: 50px;
              flex-direction: column;
              font-size: 12px;

              img {
                width: 22px;
                height: 22px;
              }

              span {
                margin-left: 0;
                margin-top: 3px;
                font-size: 10px;
                width: 100%;
                text-align: center;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            }
          }

          .content {
            width: calc(100% - 80px);
            min-width: 0;

            .head {
              padding: 0 5px;
              height: 50px;

              img {
                width: 24px;
                height: 24px;
                flex-shrink: 0;
              }

              span {
                font-size: 14px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }
            }

            .body {
              padding: 5px;

              .item {
                margin-bottom: 8px;

                .index {
                  width: 16px;
                  height: 16px;
                  margin-right: 3px;
                  flex-shrink: 0;
                  font-size: 11px;
                }

                .title {
                  width: calc(100% - 60px);
                  font-size: 13px;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                }

                .hot {
                  font-size: 11px;
                  max-width: 50px;
                  text-align: right;
                  flex-shrink: 0;
                }
              }
            }
          }
        }
      }
    }
  }
}
</style>