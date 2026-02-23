<template>
  <div class="blog_article_drawer">
    <blog_article_update v-model:visible="updateVisible" :data="data" title="文章信息" type="add"
                        @send-article="sendArticle"
                        @ok="okHandler"></blog_article_update>

    <a-drawer class="blog_article_drawer_inner" width="86%" :visible="props.visible"
              unmountOnClose title="发布文章"
              @before-open="openDrawer"
              @cancel="emits('update:visible', false)">
      <div class="drawer-content">
        <!-- 顶部分类选择 -->
        <div class="category-bar">
          <span class="category-label">文章分类</span>
          <a-select
            v-model="data.category"
            placeholder="选择分类"
            allow-create
            :options="categoryOptions"
            style="width: 200px"
          ></a-select>
        </div>

        <!-- 算法题编辑区域 -->
        <template v-if="data.category === '算法题'">
          <a-divider>算法题信息</a-divider>
          <BlogAlgorithmEditor v-model="algorithmForm" @ai-generated="onAIGenerated" @title-fetched="(t: string) => data.title = t" />
        </template>

        <!-- Markdown 编辑器 -->
        <MdEditor ref="mdEditorRef" v-model="data.content" :on-upload-img="onUploadImg" :theme="store.themeString"/>
      </div>
      <template #footer>
        <a-button @click="emits('update:visible', false)">取消</a-button>
        <a-button
          v-if="data.category && data.category !== '算法题'"
          type="primary"
          status="warning"
          :loading="aiOptimizeLoading"
          @click="handleAIOptimize">
          AI 优化
        </a-button>
        <a-button type="primary" status="success" @click="openUpdateModal">完善信息</a-button>
        <a-button type="primary" @click="createArticle">发布</a-button>
      </template>
    </a-drawer>

    <BlogAiOptimizePreview
      v-model:visible="previewVisible"
      :original="data.content || ''"
      :optimized="optimizedContent"
      @accept="handleAcceptOptimize"
    />
  </div>
</template>
<script setup lang="ts">
import {MdEditor} from "md-editor-v3";
import {nextTick, reactive, ref} from "vue";
import 'md-editor-v3/lib/style.css';
import {uploadImageApi} from "@/api/image_api";
import type {baseResponse} from "@/api";
import {Message} from "@arco-design/web-vue";
import {useStore} from "@/stores";
import Blog_article_update from "@/components/common/blog_article_update.vue";
import type {articleUpdateType, CodeSolution} from "@/api/article_api";
import {articleCreateApi, articleCategoryListApi, articleAIOptimizeApi} from "@/api/article_api";
import type {optionType} from "@/types";
import BlogAlgorithmEditor from "@/components/common/blog_algorithm_editor.vue";
import BlogAiOptimizePreview from "@/components/common/blog_ai_optimize_preview.vue";

const store = useStore()
const updateVisible = ref(false)

// 分类选项
const categoryOptions = ref<optionType[]>([])
async function getArticleCategory() {
  let res = await articleCategoryListApi()
  categoryOptions.value = res.data
}
getArticleCategory()

// 算法题表单
const algorithmForm = reactive({
  platform: '',
  difficulty: 2,
  problem_link: '',
  problem_content: '',
  code_list: [{ title: '', language: 'go', code: '' }] as CodeSolution[]
})

// AI 生成回调
function onAIGenerated(aiData: { title: string; abstract: string; content: string }) {
  if (!data.title) data.title = aiData.title
  data.abstract = aiData.abstract
  data.content = aiData.content
}

interface Props {
  visible: boolean
}

const mdEditorRef = ref()
const data = reactive<articleUpdateType>({})

function openDrawer(){
  nextTick(()=>{
    mdEditorRef.value.focus()
  })
}

// 打开完善信息弹窗前，先同步算法题数据到 data.ext
function openUpdateModal() {
  if (data.category === '算法题') {
    data.ext = {
      platform: algorithmForm.platform,
      difficulty: algorithmForm.difficulty,
      problem_link: algorithmForm.problem_link,
      problem_content: algorithmForm.problem_content,
      code_list: algorithmForm.code_list,
    }
  }
  updateVisible.value = true
}

const text = ref("")
const aiOptimizeLoading = ref(false)
const previewVisible = ref(false)
const optimizedContent = ref("")

const props = defineProps<Props>()
const emits = defineEmits(["update:visible", "ok"])

async function onUploadImg(files: Array<File>, callback: (urls: Array<string>) => void): Promise<void> {
  let resList: baseResponse<string>[] = []

  try {
    resList = await Promise.all(files.map(file => uploadImageApi(file)))
  } catch (e) {
    // Message.error(e.message)
    return
  }

  const urlList: string[] = []
  resList.forEach(res => {
    urlList.push(res.data)
  })
  callback(urlList)
}

// AI 优化文章内容
async function handleAIOptimize() {
  if (!data.content || data.content.trim() === '') {
    Message.warning('请先输入文章内容')
    return
  }
  aiOptimizeLoading.value = true
  try {
    const res = await articleAIOptimizeApi({
      content: data.content,
      title: data.title,
      category: data.category,
    })
    if (res.data) {
      optimizedContent.value = res.data.content
      if (!data.title && res.data.title) {
        data.title = res.data.title
      }
      if (!data.abstract && res.data.abstract) {
        data.abstract = res.data.abstract
      }
      previewVisible.value = true
    }
  } catch (e) {
    Message.error('AI 优化失败，请重试')
  } finally {
    aiOptimizeLoading.value = false
  }
}

function handleAcceptOptimize() {
  data.content = optimizedContent.value
  Message.success('已采用 AI 优化内容')
}

function okHandler(record: articleUpdateType) {
  Object.assign(data, record)
}
function sendArticle(record: articleUpdateType){
  Object.assign(data, record)
  createArticle()
}

interface articleSaveStoreType {
  category?: string
  tags?: string[]
  date: Date
}

async function createArticle() {
  if (data.title === "" || data.title === undefined) {
    Message.warning("文章标题不能为空，请完善信息")
    return false
  }
  if (data.content === "") {
    Message.warning("文章内容不能为空")
    return false
  }
  // 如果是算法题，同步算法表单数据到 ext，并自动填充标签
  if (data.category === '算法题') {
    data.ext = {
      platform: algorithmForm.platform,
      difficulty: algorithmForm.difficulty,
      problem_link: algorithmForm.problem_link,
      problem_content: algorithmForm.problem_content,
      code_list: algorithmForm.code_list,
    }
    const tags: string[] = []
    if (algorithmForm.platform) tags.push(algorithmForm.platform)
    for (const code of algorithmForm.code_list) {
      if (code.title && !tags.includes(code.title)) tags.push(code.title)
    }
    if (tags.length > 0) data.tags = tags
  }
  let res = await articleCreateApi(data)
  Message.success("发布成功")
  emits("update:visible", false)
  // 除了分类和标签不清除，其他都要清除  一个小时内     写入到store
  data.title = ""
  data.content = ""
  data.abstract = ""
  data.image_id = undefined
  data.image_url = ""

  const saveStore: articleSaveStoreType = {
    category: data.category,
    tags: data.tags,
    date: new Date()
  }

  sessionStorage.setItem("saveStore", JSON.stringify(saveStore))

  emits("ok")
}

function getData() {
  let item = sessionStorage.getItem("saveStore")
  if (item === null) return
  try {
    const obj: articleSaveStoreType = JSON.parse(item)
    data.category = obj.category
    data.tags = obj.tags
  } catch (e) {
    return;
  }
}


getData()


</script>
<style lang="scss">
.blog_article_drawer_inner {
  .drawer-content {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 137px);
  }

  .category-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    background: var(--color-fill-1);
    border-radius: 4px;
    flex-shrink: 0;

    .category-label {
      font-size: 14px;
      color: var(--color-text-2);
      white-space: nowrap;
    }
  }

  .arco-divider {
    flex-shrink: 0;
  }

  .algorithm-editor {
    flex-shrink: 0;
    max-height: 50vh;
    overflow-y: auto;
  }

  .md-editor {
    flex: 1;
    min-height: 300px;
  }
}
</style>