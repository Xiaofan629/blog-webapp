<template>
  <div class="menu_list_view">
    <menu_create v-model:visible="visible" @ok="blogTable.getList()" :record="recordData"></menu_create>
    <blog_table
        :url="menuListApi"
        :columns="columns"
        default-delete
        add-label="创建菜单"
        no-confirm
        ref="blogTable"
        no-check
        no-action-group
        search-placeholder="搜索菜单名称"
        @add="add"
        @edit="edit">
      <template #path="{record}:{record: menuType}">
        <a-typography-paragraph
            style="margin-bottom: 0; max-width: 250px"
            :ellipsis="{
        rows: 1,
        css: true
      }"
        >
          {{ record.path }}
        </a-typography-paragraph>
      </template>
      <template #image="{record}:{record: menuType}">
        <div class="menu_column_image">
          <a-image
              v-for="item in record.image"
              height="40px"
              :key="item.id" :src="item.path"></a-image>
        </div>
      </template>
    </blog_table>
  </div>
</template>

<script setup lang="ts">
import {menuListApi} from "@/api/menu_api";
import Blog_table from "@/components/admin/blog_table.vue";
import {reactive, ref} from "vue";
import type {menuType, menuCreateRequest, imageType} from "@/api/menu_api";
import Menu_create from "@/components/admin/menu_create.vue";
import {defaultMenuForm} from "@/api/menu_api";

const blogTable = ref()
const recordData = reactive<menuCreateRequest & { image: imageType[], id?: number }>({
  abstract: [],
  abstract_time: 500,
  image_time: 7,
  image_sort_list: [],
  path: "",
  slogan: "",
  sort: 1,
  title: "",
  image: []
})
const columns = [
  {title: '序号', dataIndex: 'sort'},
  {title: '菜单标题', dataIndex: 'title'},
  {title: '路径', slotName: 'path'},
  {title: 'slogan', dataIndex: 'slogan'},
  {title: '简介', dataIndex: 'abstract'},
  {title: 'banner切换时间', dataIndex: 'image_time'},
  {title: '简介切换时间', dataIndex: 'abstract_time'},
  {title: 'banner', slotName: 'image'},
  {title: '更新时间', slotName: 'created_at'},
  {title: '操作', slotName: 'action'},
]

const visible = ref(false)

function edit(record: menuType) {
  Object.assign(recordData, record)
  visible.value = true
}

function add() {
  Object.assign(recordData, defaultMenuForm)
  recordData.id = undefined
  recordData.image = []
  visible.value = true
}

</script>


<style lang="scss">
.menu_list_view {
  .menu_column_image {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-row-gap: 5px;

    .arco-image-img {
      border-radius: 5px;
    }
  }
}

</style>