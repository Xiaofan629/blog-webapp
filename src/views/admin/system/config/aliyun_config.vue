<template>
  <blog_config
      title="阿里云配置"
      name="aliyun"
      :left-width="isLaptops1 ? 55: 45"
      :right-with="isLaptops1 ? 45: 55"
      :label-span="isLaptops1 ? 5:4"
      :wrapper-span="isLaptops1?19:20"
      :column="column" :help-data="helpList">
    <template #alert>
      <a-alert style="margin-top: 20px">启用阿里云存储之后，图片上传将上传到阿里云上</a-alert>
    </template>
  </blog_config>

</template>
<script setup lang="ts">
import Blog_config from "@/components/admin/blog_config.vue";
import type {configColumnType} from "@/types";
import type {aliyunType} from "@/api/settings_api";

const isLaptops1 = isLaptops

const column: configColumnType<aliyunType>[] = [
  {field: "access_key", label: "access_key", rules: [{required: true, message: '请输入access_key'}]},
  {
    field: "secret_key",
    iptType: "password",
    label: "secret_key",
    rules: [{required: true, message: '请输入secret_key'}]
  },
  {field: "bucket", label: "存储桶", rules: [{required: true, message: '请输入存储桶'}]},
  {field: "cdn", label: "域名", rules: [{required: true, message: '请输入域名'}]},
  {field: "endpoint", label: "地区", rules: [{required: true, message: '请输入地区'}]},
  {field: "prefix", label: "图片前缀"},
  {field: "size", label: "大小限制", type: "number"},
  {field: "enable", label: "是否启用", type: "boolean"},
]

const helpList = [
  {
    title: "access_key，secret_key",
    abs: "个人中心 -> 秘钥管理",
    content: `
    <img src="https://xiaofan-image.oss-cn-beijing.aliyuncs.com/notion/1714497878591.png">
`
  },
  {
    title: 'bucket',
    abs: '对象存储 OSS -> bucket列表',
    content: '<img src="https://xiaofan-image.oss-cn-beijing.aliyuncs.com/notion/1714497951289.png" alt="">',
  },
  {
    title: '域名',
    abs: '阿里云的对象存储域名，后面要加上斜杠',
    content: '',
  },
  {
    title: '地区',
    abs: '概览 -> Endpoint（地域节点）',
    content: `
   <img src="https://xiaofan-image.oss-cn-beijing.aliyuncs.com/notion/1714498060277.png" alt="">`
  },
  {
    title: '图片前缀',
    abs: '可以理解为图片上传到哪一个目录',
    content: '',
  },
  {
    title: '大小限制',
    abs: '限制图片上传的大小，单位MB',
    content: '',
  },
]


</script>