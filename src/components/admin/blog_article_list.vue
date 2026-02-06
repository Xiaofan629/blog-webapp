<template>
  <div class="article_list_view">
    <blog_article_update v-model:visible="updateVisible" :data="recordData" @ok="getList"></blog_article_update>
    <blog_article_drawer v-model:visible="createVisible" @ok="getList"></blog_article_drawer>
    <Blog_article_content_drawer v-model:visible="articleContentVisible"
                                :id="articleUpdateId"></Blog_article_content_drawer>
    <blog_table
        :url="articleListApi"
        :columns="columns"
        default-delete
        add-label="发布文章"
        no-confirm
        :filter-group="filterGroup"
        ref="blogTable"
        :default-params="params"
        @edit="editArticleInfo"
        @add="createVisible = true"
        search-placeholder="搜索文章标题">
      <template #image_url="{record}:{record: articleType}">
        <a-image :src="record.image_url" height="50px" style="border-radius: 5px"></a-image>
      </template>
      <template #is_recommend="{record}:{record: articleType}">
        <a-switch :model-value="record.is_recommend"></a-switch>
      </template>
      <template #data="{record}:{record: articleType}">
        <div class="article_data_col">
          <span>
             <i class="fa fa-eye"></i>
          <span>{{ record.look_count }}</span>
          </span>
          <span>
                     <i class="fa fa-thumbs-o-up"></i>
          <span>{{ record.digg_count }}</span>
         </span>
          <span>
                     <i class="fa fa-comments"></i>
          <span>{{ record.comment_count }}</span>
          </span>
          <span>
            <i class="fa fa-star"></i>
          <span>{{ record.collects_count }}</span>
        </span>
        </div>
      </template>
      <template #tags="{record}:{record: articleType}">
        <div class="article_tags_col">
          <a-tag v-for="(item, index) in record.tags" :color="articleTagColorList[index]">{{ item }}</a-tag>
        </div>
      </template>
      <template #title="{record}:{record: articleType}">
        <div class="article_title_col">
          <div v-html="record.title"></div>
          <a :href="`/article/${record.id}`" target="_blank">访问</a>
        </div>
      </template>
      <template #action_middle="{record}:{record: articleType}">
        <a-button type="outline" @click="editArticleContent(record)">编辑正文</a-button>
      </template>
    </blog_table>
  </div>
</template>

<script setup lang="ts">
import Blog_table from "@/components/admin/blog_table.vue";
import type {RecordType} from "@/components/admin/blog_table.vue";
import {h, reactive, ref} from "vue";
import {articleListApi} from "@/api/article_api";
import type {articleType, articleUpdateType} from "@/api/article_api";
import type {filterOptionType} from "@/components/admin/blog_table.vue";
import {articleCategoryListApi} from "@/api/article_api";
import {tagOptionsApi} from "@/api/tag_api";
import Blog_article_update from "@/components/common/blog_article_update.vue";
import Blog_article_drawer from "@/components/common/blog_article_drawer.vue";
import Blog_article_content_drawer from "@/components/common/blog_article_content_drawer.vue";
import type {paramsType} from "@/api";
import {articleTagColorList} from "@/global/global";

interface Props {
  isUser?: boolean
}

const props = defineProps<Props>()

const {isUser = false} = props

const blogTable = ref()

const params = reactive<paramsType & { is_user: boolean }>({
  is_user: isUser
})
const filterGroup: filterOptionType[] = [
  {
    label: "文章分类",
    column: "category",
    source: articleCategoryListApi,
  },
  {
    label: "文章标签",
    column: "tag",
    source: tagOptionsApi,
  }
]


const columns = [
  {title: '标题', slotName: 'title', width: 200},
  {title: '分类', dataIndex: 'category', width: 80},
  {title: '封面', slotName: 'image_url', width: 100},
  {title: '推荐', slotName: 'is_recommend', width: 80},
  {title: '作者', dataIndex: 'user_nick_name', width: 90},
  {title: '标签', slotName: 'tags', width: 160},
  {title: '文章数据', slotName: 'data', width: 140},
  {title: '发布时间', slotName: 'created_at', width: 130},
  {title: '操作', slotName: 'action', width: 260, fixed: 'right'},
]

const updateVisible = ref(false)
const recordData = reactive<articleUpdateType>({
  id: ""
})

function editArticleInfo(record: articleType) {
  updateVisible.value = true
  recordData.abstract = record.abstract
  recordData.image_id = record.image_id
  recordData.category = record.category
  recordData.id = record.id
  recordData.link = record.link
  recordData.source = record.source
  recordData.tags = record.tags
  recordData.title = record.title
  recordData.image_url = record.image_url
  recordData.is_recommend = record.is_recommend
  recordData.ext = record.ext
}

function getList() {
  // ES 索引有延迟，等待 1 秒后再刷新列表
  setTimeout(() => {
    blogTable.value.getList()
  }, 1000)
}

const createVisible = ref(false)
const articleContentVisible = ref(false)
const articleUpdateId = ref<string | undefined>(undefined)

function editArticleContent(record: articleType) {
  articleContentVisible.value = true
  articleUpdateId.value = record.id
}


</script>

<style lang="scss">
@mixin marginRight($width) {
  margin-right: $width;
  &:last-child {
    margin-right: 0;
  }
}

.article_list_view {
  .article_data_col {
    white-space: nowrap;

    > span {
      color: var(--color-text-2);
      @include marginRight(10px);

      i {
        margin-right: 5px;
      }
    }
  }

  .article_tags_col {
    .arco-tag {
      @include marginRight(5px);
    }
  }

  .article_title_col {
    display: flex;
    align-items: center;

    em {
      color: rgb(var(--red-6));
    }
    a{
      margin-left: 5px;
    }
  }
}

@media screen and (min-width: 1400px) and (max-width: 1800px) {
  .arco-table-th:nth-child(7) {
    display: none;
  }
  .arco-table-td:nth-child(7) {
    display: none;
  }

  .arco-table-th:nth-child(8) {
    display: none;
  }
  .arco-table-td:nth-child(8) {
    display: none;
  }
}


</style>