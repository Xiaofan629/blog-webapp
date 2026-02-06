<template>
  <div class="blog_article_drawer">
    <a-drawer class="blog_article_drawer_inner" width="86%" :visible="props.visible" unmountOnClose title="编辑文章内容"
      @cancel="emits('update:visible', false)">
      <div>
        <MdEditor v-model="data.content" :on-upload-img="onUploadImg" :theme="store.themeString" />
      </div>
      <template #footer>
        <a-button @click="emits('update:visible', false)">取消</a-button>
        <a-button
          v-if="articleCategory !== '算法题'"
          type="primary"
          status="warning"
          :loading="aiOptimizeLoading"
          @click="handleAIOptimize">
          AI 优化
        </a-button>
        <a-button type="primary" @click="updateArticle">修改发布</a-button>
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
import { MdEditor } from "md-editor-v3";
import { reactive, ref, watch } from "vue";
import 'md-editor-v3/lib/style.css';
import { uploadImageApi } from "@/api/image_api";
import type { baseResponse } from "@/api";
import { Message } from "@arco-design/web-vue";
import { useStore } from "@/stores";
import type { articleUpdateType } from "@/api/article_api";
import { articleUpdateApi, articleDetailApi, articleAIOptimizeApi } from "@/api/article_api";
import { onUploadImg } from "@/api/image_api";
import BlogAiOptimizePreview from "@/components/common/blog_ai_optimize_preview.vue";

const store = useStore()
interface Props {
  visible: boolean
  id?: string
}

const data = reactive<articleUpdateType>({
  content: "",
})
const articleTitle = ref('')
const articleCategory = ref('')
const aiOptimizeLoading = ref(false)
const previewVisible = ref(false)
const optimizedContent = ref("")

const props = defineProps<Props>()
const emits = defineEmits(["update:visible", "ok"])

async function updateArticle() {
  if (data.content === "") {
    Message.warning("文章内容不能为空")
    return false
  }
  let res = await articleUpdateApi(data)
  Message.success("修改成功")
  emits("update:visible", false)
  emits("ok")
}

async function getData() {
  let res = await articleDetailApi(props.id as string)
  data.content = res.data.content
  data.id = props.id
  articleTitle.value = res.data.title || ''
  articleCategory.value = res.data.category || ''
}

watch(() => props.id, () => {
  if (props.id) getData()
}, { immediate: true })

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
      title: articleTitle.value,
      category: articleCategory.value,
    })
    if (res.data) {
      optimizedContent.value = res.data.content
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

</script>
<style lang="scss">
.blog_article_drawer_inner {
  .md-editor {
    height: calc(100vh - 137px);
  }
}
</style>