<template>
  <div class="role_list_view">
    <a-modal title="创建角色" width="45%" v-model:visible="visible" :on-before-ok="ok" :mask-closable="false">
      <div class="role_add_modal">
        <div class="left">
          <a-form ref="formRef" :model="form">
            <a-form-item field="name" label="角色名称" :rules="[{required:true,message:'请输入角色名称'}]"
                         :validate-trigger="['blur']">
              <a-input v-model="form.name" placeholder="角色名称"></a-input>
            </a-form-item>
            <a-form-item field="image_id" label="角色图标" :rules="[{required:true,message:'请选择角色图标'}]"
                         :validate-trigger="['blur']">
              <a-select v-model="form.image_id" placeholder="角色图标" :style="{ width: '280px' }">
                <a-option v-for="item in imageIdList" :value="item.id" :key="item.id">
                  <div style="display: flex; align-items: center; width: 230px">
                    <img height="30" width="30" style="border-radius: 5px; margin-right: 8px; flex-shrink: 0" :src="item.path" alt="">
                    <span style="flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{{ item.name }}</span>
                  </div>
                </a-option>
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
              <a-image width="30px" height="30px" v-if="form.image_id" style="border-radius: 5px; margin-left: 5px"
                       :src="getImagePath(form.image_id)"></a-image>
            </a-form-item>
            <a-form-item  label="消耗积分">
              <a-input-number v-model="form.scope" placeholder="消耗积分"></a-input-number>
            </a-form-item>
            <a-form-item field="tag_list" label="角色标签" :rules="[{required:true,message:'请选择角色标签'}]"
                         :validate-trigger="['blur']">
              <a-select v-model="form.tag_list" multiple placeholder="角色标签" :options="tagOptions"></a-select>
            </a-form-item>
            <a-form-item field="abstract" label="角色简介" :rules="[{required:true,message:'请输入角色简介'}]"
                         :validate-trigger="['blur']">
              <a-textarea v-model="form.abstract" placeholder="角色简介"
                          :auto-size="{minRows: 3, maxRows: 4}"></a-textarea>
            </a-form-item>
            <a-form-item field="prologue" label="开场白" :rules="[{required:true,message:'请输入开场白'}]"
                         :validate-trigger="['blur']">
              <a-textarea v-model="form.prologue" placeholder="开场白"
                          :auto-size="{minRows: 3, maxRows: 4}"></a-textarea>
            </a-form-item>
            <a-form-item field="prompt" label="角色设定" :rules="[{required:true,message:'请输入角色设定'}]"
                         :validate-trigger="['blur']">
              <a-textarea v-model="form.prompt" placeholder="角色设定"
                          :auto-size="{minRows: 5, maxRows: 8}"></a-textarea>
            </a-form-item>
            <a-form-item label="自动回复">
              <a-switch v-model="form.auto_reply"></a-switch>
            </a-form-item>
            <a-form-item label="是否启用">
              <a-switch v-model="form.enable"></a-switch>
            </a-form-item>
          </a-form>
        </div>
        <div class="right">
          <big_model_role_preview v-if="form.name !== '' && form.image !== '' && form.prologue !== ''"
                                  :data="form"></big_model_role_preview>
        </div>
      </div>
    </a-modal>
    <blog_table
        :url="bigModelRoleListApi"
        :columns="columns"
        default-delete
        add-label="创建角色"
        no-confirm
        ref="blogTable"
        no-check
        no-action-group
        search-placeholder="搜索角色名称"
        @add="add"
        @edit="edit">
      <template #enable="{record}:{record: bigModelRoleType}">
        <a-switch :model-value="record.enable"></a-switch>
      </template>
      <template #auto_reply="{record}:{record: bigModelRoleType}">
        <a-switch :model-value="record.auto_reply"></a-switch>
      </template>
      <template #image="{record}:{record: bigModelRoleType}">
        <a-image width="40px" height="40px" :src="record.image"></a-image>
      </template>
      <template #tags="{record}:{record: bigModelRoleType}">
        <div class="col_tag">
          <a-tag v-for="item in record.tags" :color="item.color">
            {{ item.title }}
          </a-tag>
        </div>
      </template>
      <template #abstract="{record}:{record: bigModelRoleType}">
        <a-typography-text :ellipsis="{rows: 1}">{{ record.abstract }}</a-typography-text>
      </template>
      <template #prologue="{record}:{record: bigModelRoleType}">
        <a-typography-text :ellipsis="{rows: 1}">{{ record.prologue }}</a-typography-text>
      </template>
      <template #prompt="{record}:{record: bigModelRoleType}">
        <a-typography-text :ellipsis="{rows: 1}">{{ record.prompt }}</a-typography-text>
      </template>
    </blog_table>
  </div>
</template>

<script setup lang="ts">
import Blog_table from "@/components/admin/blog_table.vue";
import {h, reactive, ref} from "vue";
import {Message} from "@arco-design/web-vue";
import {bigModelRoleListApi, bigModelRoleCreateApi, bigModelRoleUpdateApi} from "@/api/big_model_api";
import type {bigModelRoleType} from "@/api/big_model_api";
import {bigModelRoleTagOptionsApi} from "@/api/big_model_api";
import type {baseResponse, optionsResponse} from "@/api";
import Big_model_role_preview from "@/components/admin/big_model_role_preview.vue";
import {imageIdListApi} from "@/api/image_api";
import {useStore} from "@/stores";

const store = useStore()

const form = reactive<bigModelRoleType>({
  id: 0,
  created_at: "",
  name: "",
  enable: false,
  image: "",
  image_id: null as unknown as number,
  abstract: "",
  tags: [],
  scope: 2,
  prologue: "",
  prompt: "",
  auto_reply: false,
  tag_list: []
})

const emptyForm = {
  id: 0,
  name: "",
  enable: false,
  image: "",
  image_id: null as unknown as number,
  abstract: "",
  tags: [],
  scope: 2,
  prologue: "",
  prompt: "",
  auto_reply: false,
  tag_list: []
}

const blogTable = ref()
const columns = [
  {title: '角色名称', dataIndex: 'name'},
  {title: '是否启用', slotName: 'enable'},
  {title: '角色图标', slotName: 'image'},
  {title: '角色简介', slotName: 'abstract'},
  {title: '角色标签', slotName: 'tags'},
  {title: '消耗积分', dataIndex: 'scope'},
  {title: '对话开场白', slotName: 'prologue'},
  {title: '角色设定', slotName: 'prompt'},
  {title: '是否启用自动回复', slotName: 'auto_reply'},
  {title: '添加时间', slotName: 'created_at'},
  {title: '操作', slotName: 'action'},
]

const visible = ref(false)

// 根据图片ID获取图片路径
function getImagePath(imageId: number) {
  const image = imageIdList.value.find(item => item.id === imageId)
  return image ? image.path : ''
}

function edit(record: bigModelRoleType) {
  if (formRef.value) {
    formRef.value.clearValidate(Object.keys(form))
  }
  form.id = record.id
  form.name = record.name
  form.enable = record.enable
  form.image = record.image
  form.image_id = record.image_id
  form.abstract = record.abstract
  form.scope = record.scope
  form.prologue = record.prologue
  form.prompt = record.prompt
  form.auto_reply = record.auto_reply
  let tag_list = []
  for (const tag of record.tags) {
    tag_list.push(tag.id)
  }
  form.tag_list = tag_list
  visible.value = true
}

function add() {
  formRef.value.clearValidate(Object.keys(form))
  Object.assign(form, emptyForm)
  // 在新增时默认选择第一张图片
  if (imageIdList.value.length > 0) {
    form.image_id = imageIdList.value[0].id
    form.image = imageIdList.value[0].path
  }
  visible.value = true
}

const tagOptions = ref<optionsResponse<number>[]>([])

async function getTagOptions() {
  let res = await bigModelRoleTagOptionsApi()
  tagOptions.value = res.data
}

getTagOptions()
const formRef = ref()

const imageIdList = ref<any[]>([])

// 获取图片列表
async function getImageList() {
  const res = await imageIdListApi()
  if (res.error) return
  imageIdList.value = res.data
  // 默认选择第一张图片
  if (imageIdList.value.length > 0) {
    form.image_id = imageIdList.value[0].id
    form.image = imageIdList.value[0].path
  }
}

// 在组件挂载时获取图片列表
getImageList()

const image_data = reactive({
  type: "role",
  save_to_db: true
})

async function imageUploadSuccessEvent(file: any) {
  Message.success("上传成功")
  await getImageList()
  const newImage = imageIdList.value.find(item => item.name === file.name)
  if (newImage) {
    form.image_id = newImage.id
    form.image = newImage.path
  }
}

function imageUploadErrorEvent() {
  Message.error("上传失败")
}

async function ok() {
  let val = await formRef.value.validate()
  if (val) return false
  
  // 设置图片路径
  if (form.image_id) {
    form.image = getImagePath(form.image_id)
  } else {
    form.image = ''
  }
  
  try {
    let res: baseResponse<string>
    if (form.id === 0) {
      // 添加
      res = await bigModelRoleCreateApi(form)
      Message.success("创建成功")
    } else {
      res = await bigModelRoleUpdateApi(form)
      Message.success("更新成功")
    }
    visible.value = false
    blogTable.value.getList()
    return true
  } catch (error) {
    return false
  }
}

</script>


<style lang="scss">
.role_list_view {
  .arco-typography {
    margin-bottom: 0;
  }

  .col_tag {
    display: flex;

    .arco-tag {
      margin-left: 10px;

      &:first-child {
        margin-left: 0;
      }
    }
  }
}

.role_add_modal {
  display: flex;

  .left {
    width: 50%;
  }

  .right {
    width: 50%;
    padding-left: 20px;
  }
}

.image_option_div {
  display: flex;
  align-items: center;
  gap: 10px;
  
  img {
    border-radius: 5px;
    object-fit: cover;
  }
}

.image-select-wrapper {
  display: flex;
  align-items: center;
}

.upload_footer {
  padding: 10px;
  border-top: 1px solid var(--color-border);
}

@media screen and (max-width: 768px) {
  .role_add_modal {
    flex-direction: column;

    .left {
      width: 100%;
    }

    .right {
      width: 100%;
      padding-left: 0;
      margin-top: 15px;
    }
  }

  .role_list_view .col_tag {
    flex-wrap: wrap;
    gap: 5px;

    .arco-tag {
      margin-left: 0;
    }
  }
}
</style>