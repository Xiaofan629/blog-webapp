<template>
  <div>
    <a-modal
        :width="'40%'"
        :title="title"
        @before-open="beforeOpen"
        modal-class="blog_article_modal_body"
        :visible="props.visible" @cancel="cancel">
      <a-form ref="formRef" :model="form" :label-col-props="{span:4}" :wrapper-col-props="{span: 20}">
        <a-form-item field="title" label="文章标题" :rules="[{required:true,message:'请输入文章标题'}]"
                     :validate-trigger="['blur']">
          <a-input ref="titleIptRef" v-model="form.title" placeholder="文章标题"></a-input>
        </a-form-item>
        <a-form-item field="abstract" label="文章简介">
          <a-textarea v-model="form.abstract" placeholder="文章简介" :auto-size="{minRows: 4, maxRows: 5}"></a-textarea>
        </a-form-item>
        <a-form-item field="category" label="文章分类">
          <a-select placeholder="文章分类" v-model="form.category" allow-create :options="categoryOptions"></a-select>
        </a-form-item>
        <a-form-item field="tags" label="文章标签">
          <a-select placeholder="文章标签" multiple v-model="form.tags" allow-create :options="tagOptions"></a-select>
        </a-form-item>
        <a-form-item label="文章封面">
          <a-select v-model="form.image_id" placeholder="选择封面" @change="imageChange" allow-clear>
            <a-option v-for="item in imageIdList" :value="item.id" :key="item.id">
              <div class="image_image_div">
                <img height="40" :src="item.path" alt=""> {{ item.name }}
              </div>
            </a-option>
            <template #label="{ data }">
              <img :src="coverSrc(data.value).value" style="height: 30px; border-radius: 5px"/>
              <span style="margin-left: 10px">{{ data.label }}</span>
            </template>
            <template #footer>
              <div class="upload_footer">
                <a-upload
                    action="/api/image"
                    name="image"
                    :headers="{token: store.userInfo.token}"
                    :data="image_data"
                    :show-file-list="false"
                    @success="imageUploadSuccessEvent"
                    @error="imageUploadErrorEvent"
                >
                  <a-button type="outline" long>上传图片</a-button>
                </a-upload>
              </div>
            </template>
          </a-select>
          <a-button type="outline" style="margin-left: 10px" @click="randomCover">随机</a-button>
        </a-form-item>
        <a-form-item label="原文地址" v-if="form.category !== '算法题'">
          <a-input v-model="form.link" placeholder="原文地址"></a-input>
        </a-form-item>
        <a-form-item label="文章来源" v-if="form.category !== '算法题'">
          <a-input v-model="form.source" placeholder="文章来源"></a-input>
        </a-form-item>
        <a-form-item label="是否推荐">
          <a-switch v-model="form.is_recommend"></a-switch>
        </a-form-item>

        <!-- 算法题基础信息（原题链接、来源平台、难度） -->
        <template v-if="form.category === '算法题'">
          <a-divider>算法题信息</a-divider>
          <a-form-item label="原题链接">
            <a-input v-model="algorithmExt.problem_link" placeholder="原题链接"></a-input>
          </a-form-item>
          <a-form-item label="来源平台">
            <a-select v-model="algorithmExt.platform" placeholder="选择平台" allow-create>
              <a-option value="LeetCode">LeetCode</a-option>
              <a-option value="牛客">牛客</a-option>
              <a-option value="洛谷">洛谷</a-option>
              <a-option value="Codeforces">Codeforces</a-option>
            </a-select>
          </a-form-item>
          <a-form-item label="难度">
            <a-radio-group v-model="algorithmExt.difficulty">
              <a-radio :value="1"><a-tag color="green">简单</a-tag></a-radio>
              <a-radio :value="2"><a-tag color="orange">中等</a-tag></a-radio>
              <a-radio :value="3"><a-tag color="red">困难</a-tag></a-radio>
            </a-radio-group>
          </a-form-item>
        </template>

        <a-form-item label="预览" v-if="form.title && form.image_url && form.category" content-class="preview_body">
          <Blog_article_item :data="form" preview></Blog_article_item>
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button @click="cancel">取消</a-button>
        <a-button type="primary" @click="okHandler">确定</a-button>
        <a-button type="primary" v-if="props.type === 'add'" @click="sendArticle" status="danger">直接发布</a-button>
      </template>
    </a-modal>
  </div>
</template>
<script setup lang="ts">
import {nextTick, reactive, ref, watch} from "vue";
import type {articleDataType, articleUpdateType} from "@/api/article_api";
import {articleCategoryListApi} from "@/api/article_api";
import {tagOptionsApi} from "@/api/tag_api";
import type {optionType} from "@/types";
import {imageIdListApi} from "@/api/image_api";
import type {imageIdType} from "@/api/image_api";
import {articleUpdateApi} from "@/api/article_api";
import {Message} from "@arco-design/web-vue";
import Blog_article_item from "@/components/common/blog_article_item.vue";
import {Random} from "mockjs";
import {computed} from "vue";
import {useStore} from "@/stores";

const store = useStore()
const image_data = reactive({
  type: "article",
  save_to_db: true
})

const categoryOptions = ref<optionType[]>([])
const tagOptions = ref<optionType[]>([])

async function getArticleCategory() {
  let res = await articleCategoryListApi()
  categoryOptions.value = res.data
}

getArticleCategory()

async function getTags() {
  let res = await tagOptionsApi()
  tagOptions.value = res.data
}

getTags()

const imageIdList = ref<imageIdType[]>([])

async function getList() {
  let res = await imageIdListApi()
  imageIdList.value = res.data
}

getList()

function imageChange(val: any) {
  const image = imageIdList.value.find((item) => item.id === val)
  form.image_url = (image as imageIdType).path
}


interface Props {
  visible: boolean
  data: articleUpdateType
  title?: string
  type?: "add" | "update"
}

const props = defineProps<Props>()
const {title = "文章更新", type = "update"} = props

const titleIptRef = ref()


const form = reactive<articleUpdateType & articleDataType>({
  id: "",
  collects_count: Random.integer(0, 100),
  comment_count: Random.integer(0, 100),
  created_at: new Date().toDateString(),
  digg_count: Random.integer(0, 100),
  look_count: Random.integer(0, 100),
})

// 算法题基础信息
const algorithmExt = reactive({
  problem_link: '',
  platform: '',
  difficulty: 2,
})

watch(() => props.data, () => {
  Object.assign(form, props.data)
  // 同步算法题基础信息
  if (props.data.ext) {
    algorithmExt.problem_link = props.data.ext.problem_link || ''
    algorithmExt.platform = props.data.ext.platform || ''
    algorithmExt.difficulty = props.data.ext.difficulty || 2
  }
}, {deep: true, immediate: true})


const emits = defineEmits(["update:visible", "ok", "sendArticle"]) // 直接发送

const formRef = ref()

function cancel() {
  formRef.value.clearValidate(Object.keys(form))
  emits("update:visible", false)
}

const coverSrc = (value: number) => {
  return computed((): string => {
    return (imageIdList.value.find((item) => item.id === value) as imageIdType).path
  })
}

function randomCover() {
  const image: imageIdType = Random.pick(imageIdList.value)
  form.image_id = image.id
  form.image_url = image.path
}

function beforeOpen() {
  if (props.type === 'add') {
    nextTick(() => {
      titleIptRef.value.focus()
      randomCover()
    })
  }
}

// 保存前同步算法题基础信息到 form.ext，并自动填充标签
function syncAlgorithmExt() {
  if (form.category === '算法题') {
    form.ext = {
      ...form.ext,
      problem_link: algorithmExt.problem_link,
      platform: algorithmExt.platform,
      difficulty: algorithmExt.difficulty,
    }
    // 自动生成标签：来源平台 + 每个解法的思路
    const tags: string[] = []
    if (algorithmExt.platform) tags.push(algorithmExt.platform)
    const codeList = form.ext?.code_list as any[] || []
    for (const code of codeList) {
      if (code.title && !tags.includes(code.title)) tags.push(code.title)
    }
    if (tags.length > 0) form.tags = tags
  }
}

async function okHandler() {
  let v = await formRef.value.validate()
  if (v) return
  syncAlgorithmExt()
  if (type === "update") {
    let res = await articleUpdateApi(form)
    Message.success("修改成功")
    emits("update:visible", false)
    emits("ok")
  }
  if (type === "add") {
    emits("update:visible", false)
    emits("ok", form)
  }
}

async function sendArticle() {
  let v = await formRef.value.validate()
  if (v) return
  syncAlgorithmExt()
  if (type === "add") {
    emits("update:visible", false)
    emits("sendArticle", form)
  }
}

async function imageUploadSuccessEvent(file: any) {
  Message.success("上传成功")
  await getList()
  const newImage = imageIdList.value.find(item => item.name === file.name)
  if (newImage) {
    form.image_id = newImage.id
    form.image_url = newImage.path
  }
}

function imageUploadErrorEvent() {
  Message.error("上传失败")
}

</script>
<style lang="scss">
.image_image_div {
  display: flex;
  align-items: center;
  padding: 5px 0;

  img {
    margin-right: 5px;
    border-radius: 5px;
  }
}

.preview_body {
  max-width: inherit;
}

.blog_article_modal_body .arco-modal-body {
  overflow-x: hidden;
}

.upload_footer {
  padding: 10px;
  border-top: 1px solid var(--color-border);
}
</style>