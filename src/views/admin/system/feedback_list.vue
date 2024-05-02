<template>
  <div class="feedback_list_view">
    <blog_table
        :url="feedbackListApi"
        :columns="columns"
        default-delete
        no-confirm
        ref="blogTable"
        search-placeholder="搜索邮箱|反馈内容"
        no-add
        no-edit>
    </blog_table>
  </div>
</template>

<script setup lang="ts">
import Blog_table from "@/components/admin/blog_table.vue";
import {reactive, ref} from "vue";
import {feedbackListApi} from "@/api/fade_back_api";
import type {fadeBackType} from "@/api/fade_back_api";

const blogTable = ref()


const columns = [
  {title: 'ID', dataIndex: 'id'},
  {title: '邮箱', dataIndex: 'email'},
  {title: '反馈内容', dataIndex: 'content'},
  {title: '更新人', dataIndex: 'updater'},
  {title: '更新时间', slotName: 'updated_at'},
  {title: '操作', slotName: 'action'},
]

const visible = ref(false)



function edit(record: fadeBackType) {
  visible.value = true
}


</script>
