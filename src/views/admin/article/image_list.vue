<template>
  <div class="image_list_view">
    <a-modal title="图片上传" v-model:visible="visible" @ok="okHandler">
      <a-upload
          list-type="picture-card"
          action="/api/image"
          name="image"
          :headers="{token: store.userInfo.token}"
          :data="image_data"
          v-model:file-list="fileList"
          image-preview
          class="blog_image_upload"
          multiple
          @success="imageUploadSuccessEvent"
          @error="imageUploadErrorEvent"
      ></a-upload>
    </a-modal>
    <blog_table
        :url="imageListApi"
        :columns="columns"
        default-delete
        add-label="图片上传"
        no-confirm
        no-edit
        ref="blogTable"
        search-placeholder="搜索图片名称"
        @add="visible=true">
      <template #path="{record}: {record: imageType}">
        <a-image :src="record.path" style="border-radius: 5px" height="50px"></a-image>
      </template>
      <template #action_left="{record}: {record: imageType}">
        <a style="margin-right: 10px" :href="record.path" :download="record.name">
          <a-button type="primary">
            <template #icon>
              <IconDownload></IconDownload>
            </template>
            图片下载
          </a-button>
        </a>
      </template>
    </blog_table>
  </div>
</template>

<script setup lang="ts">
import Blog_table from "@/components/admin/blog_table.vue";
import type {RecordType} from "@/components/admin/blog_table.vue";
import {h, ref} from "vue";
import {imageListApi} from "@/api/image_api";
import type {imageType, imagesUploadResponse} from "@/api/image_api";
import {Message, Tag} from "@arco-design/web-vue";
import {IconDownload} from "@arco-design/web-vue/es/icon";
import type {FileItem} from "@arco-design/web-vue";
import {useStore} from "@/stores";
import type {baseResponse} from "@/api";

const store = useStore()
const fileList = ref<FileItem[]>([])


const blogTable = ref()

function okHandler() {
  blogTable.value.getList()
  fileList.value = []
}

const image_data = {
  save_to_db: true as unknown, 
} as Record<string, string | Blob>;
const columns = [
  {title: '文件名', dataIndex: 'name'},
  {
    title: '上传类型', dataIndex: 'image_type', render: (data: any) => {
      const record = data.record as imageType
      let color = "red"
      if (record.image_type === "本地") {
        color = "blue"
      }
      return h(Tag, {color: color}, {default: () => record.image_type})
    }
  },
  {title: '预览', slotName: 'path'},
  {title: '菜单数', dataIndex: 'menu_count'},
  {title: '文章数', dataIndex: 'article_count'},
  {title: '上传时间', slotName: 'created_at'},
  {title: '操作', slotName: 'action'},
]

const visible = ref(false)


function imageUploadSuccessEvent(fileItem: FileItem) {
  const response = fileItem.response as baseResponse<imagesUploadResponse[]>
  if (response.data.length > 0) {
    // 找里面有没有 is_success 为false的
    response.data.forEach((item) => {
      if (!item.is_success) {
        Message.error("上传失败")
        return
      }
      Message.success("上传成功")
    })
  }
}

function imageUploadErrorEvent(file: FileItem) {
  if (file.response.error.msg) {  
    Message.error(file.response.error.msg)
    return
  } 
  Message.error("上传失败")
}

</script>

<style lang="scss">

.blog_image_upload {
  .arco-upload-list-picture {
    width: inherit;
  }
}

</style>