<template>
  <div class="chat_group_config_view">
    <blog_title title="群聊设置"></blog_title>
    <div class="chat_group" v-if="isShow" style="margin-top: 20px">
      <a-form :model="form" :label-col-props="{span: 6}" :wrapper-col-props="{span:18}">
        <a-form-item label="匿名群聊">
          <a-switch v-model="form.is_anonymous"></a-switch>
          <template #extra>开启后，用户不用登录也能聊</template>
        </a-form-item>
        <a-form-item label="显示时间">
          <a-switch v-model="form.is_show_time"></a-switch>
          <template #extra>悬浮消息，显示时间</template>
        </a-form-item>
        <a-form-item label="初始条数">
          <a-input-number v-model="form.default_limit" placeholder="初始条数"/>
          <template #extra>聊天记录的条数</template>
        </a-form-item>
        <a-form-item label="欢迎语">
          <a-input v-model="form.welcome_title" placeholder="欢迎语"/>
          <template #extra>聊天头部显示的文字</template>
        </a-form-item>
        <a-form-item label="显示人数">
          <a-switch v-model="form.is_online_people"></a-switch>
          <template #extra>聊天头部下方显示在线人数</template>
        </a-form-item>
        <a-form-item label="可发图片">
          <a-switch v-model="form.is_send_image"></a-switch>
          <template #extra>用户可在聊天界面上传图片</template>
        </a-form-item>
        <a-form-item label="可发文件">
          <a-switch v-model="form.is_send_file"></a-switch>
          <template #extra>用户可在聊天界面上传文件</template>
        </a-form-item>
        <a-form-item label="支持MD">
          <a-switch v-model="form.is_md"></a-switch>
          <template #extra>用户可在聊天输入输入markdown语法</template>
        </a-form-item>
        <a-form-item label="文本长度">
          <a-input-number v-model="form.content_length" placeholder="文本长度"/>
          <template #extra>可以发送文本的最大长度</template>
        </a-form-item>
      </a-form>
      <a-button type="primary" @click="updateConfig">更新配置</a-button>
    </div>
  </div>

</template>

<script setup lang="ts">
import Blog_title from "@/components/common/blog_title.vue";
import {reactive, ref} from "vue";
import type {chatGroupConfigType} from "@/api/chat_api";
import {settingsInfoApi, settingsInfoUpdateApi} from "@/api/settings_api";
import  type {baseResponse} from "@/api";
import {Message} from "@arco-design/web-vue";

const form = reactive<chatGroupConfigType>({
  is_anonymous: true,
  is_show_time: false,
  default_limit: 50,
  welcome_title: "【小凡のBlog】在线聊天室",
  is_online_people: true,
  is_send_image: false,
  is_send_file: false,
  is_md: false,
  content_length: 100,
})
const isShow = ref(false)
async function getConfig() {
  let res = await settingsInfoApi("chat") as baseResponse<chatGroupConfigType>
  isShow.value = true
  Object.assign(form, res.data)
}
getConfig()
async function updateConfig() {
  let res = await settingsInfoUpdateApi("chat", form)
  Message.success("更新成功")
  getConfig()
}

</script>