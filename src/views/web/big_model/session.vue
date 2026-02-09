<script setup lang="ts">
import { IconMessage, IconEdit, IconDelete, IconSend } from "@arco-design/web-vue/es/icon";
import { bigModelChatDeleteApi, bigModelChatListApi, roleSessionListApi } from "@/api/big_model_api";
import type { bigModelchatListType, bigModelChatSSEType } from "@/api/big_model_api";
import { useRoute } from "vue-router";
import { reactive, ref, watch, nextTick } from "vue";
import type { roleSessionType } from "@/api/big_model_api";
import type { listDataType } from "@/api";
import { sessionNameUpdateApi } from "@/api/big_model_api";
import type { sessionNameUpdateRequest } from "@/api/big_model_api";
import { Message } from "@arco-design/web-vue";
import { sessionRemoveApi } from "@/api/big_model_api";
import router from "@/router";
import { roleDetailApi } from "@/api/big_model_api";
import type { roleDetailType } from "@/api/big_model_api";
import { dateTimeFormat } from "@/utils/date";
import { MdPreview } from "md-editor-v3";
import "md-editor-v3/lib/preview.css"
import { useStore } from "@/stores";
import { sessionCreateApi } from "@/api/big_model_api";
import type { chatSSEParams } from "@/api/big_model_api";
import type { baseResponse } from "@/api";
import { bigModelSettingsApi } from "@/api/big_model_api";
import type { bigModelSettingsType } from "@/api/big_model_api";

const store = useStore()
const route = useRoute()
const data = reactive<listDataType<roleSessionType>>({
  list: [],
  total_size: 0,
})

const form = reactive<sessionNameUpdateRequest>({
  session_id: 0,
  name: "",
})

const detail = reactive<roleDetailType>({
  id: 0,
  created_at: "",
  image: "",
  name: "",
  abstract: "",
  tags: [],
  chat_count: 0,
})

const settings = reactive<bigModelSettingsType>({
  name: "",
  enable: true,
  order: 0,
  api_key: "",
  api_secret: "",
  title: "",
  prompt: "",
  slogan: "",
  help: ""
});

async function getRoleDetail() {
  let res = await roleDetailApi(Number(route.query.role_id))
  Object.assign(detail, res.data)
}

async function getSettings() {
  let res = await bigModelSettingsApi();
  Object.assign(settings, res.data);
}

async function getSessionList() {
  const role_id = Number(route.query.role_id)
  let res = await roleSessionListApi({ role_id: role_id })
  data.list = res.data
  data.total_size = res.paging.total_size
}

const visible = ref(false)
const formRef = ref()

function edit(record: roleSessionType) {
  form.session_id = record.id
  form.name = record.name
  visible.value = true
}

const sessionNameIptRef = ref()

function onBeforeOpen() {
  sessionNameIptRef.value.focus()
}

// 用户修改会话名称
async function okHandler() {
  let val = await formRef.value.validate()
  if (val) return false
  let res = await sessionNameUpdateApi(form)
  Message.success("修改成功")
  visible.value = true
  getSessionList()
  return true
}

async function remove(record: roleSessionType) {
  let res = await sessionRemoveApi(record.id)
  Message.success("删除成功")
  await getSessionList()
  // 跳转新的会话
  if (data.list.length > 0) {
    router.push({
      name: route.name as string,
      query: {
        role_id: route.query.role_id,
        session_id: data.list[0].id,
      }
    })
    return
  }
  store.getUserRoleHistoryList()
  router.push({
    name: "role_square",
  })
}

// 选择会话
function checkSession(record: roleSessionType) {
  router.push({
    name: route.name as string,
    query: {
      role_id: route.query.role_id,
      session_id: record.id,
    }
  })
}

// 监听角色变化
watch(() => route.query.role_id, () => {
  if (isNaN(Number(route.query.role_id))) {
    return
  }
  getRoleDetail() // 获取角色详情
  getSessionList() // 获取角色会话列表
  getSettings() // 获取模型设置
}, { immediate: true })


const chatData = reactive<listDataType<bigModelchatListType>>({
  total_size: 0,
  list: [],
})
const allIDList = ref<number[]>([])
const useIDList = ref<number[]>([])

async function getData() {
  let res = await bigModelChatListApi({ session_id: Number(route.query.session_id) })
  chatData.total_size = res.paging.total_size
  chatData.list = res.data
  allIDList.value = []
  for (const re of res.data) {
    allIDList.value.push(re.id)
  }
}

const isManage = ref<boolean>(false)

// 滚动到底部
function scrollToBottom() {
  nextTick(() => {
    const chatList = document.querySelector('.chat_list')
    if (chatList) {
      chatList.scrollTop = chatList.scrollHeight
      // 添加一个小的延迟确保滚动生效
      setTimeout(() => {
        chatList.scrollTop = chatList.scrollHeight
      }, 100)
    }
  })
}

// 监听会话变化
watch(() => route.query.session_id, async () => {
  if (isNaN(Number(route.query.session_id))) {
    return
  }
  await getData()
  nextTick(() => {
    scrollToBottom()
  })
}, { immediate: true })

// 监听数据变化
watch(() => chatData.list, () => {
  nextTick(() => {
    scrollToBottom()
  })
}, { deep: true })

// 创建会话
async function createSession() {
  let res = await sessionCreateApi(Number(route.query.role_id))
  if (res.is_success === false) {
    Message.error("创建失败")
    return
  }
  // if (res.msg !== '已存在新的会话') {
  if (res.is_success === true) {
    Message.success("创建成功")
    getSessionList()
  }
  router.push({
    name: route.name as string,
    query: {
      role_id: route.query.role_id,
      session_id: res.data,
    }
  })
}

const chatParams = reactive<chatSSEParams>({
  token: store.userInfo.token,
  session_id: 0,
  content: "",
})

// 用户对话
function userChat(e: KeyboardEvent) {
  if (e.shiftKey || e.ctrlKey) {
    chatParams.content += "\n"
    return;
  }
  chatSend()
}

function isInList(id: number): boolean {
  for (const uid of useIDList.value) {
    if (uid === id) {
      return true
    }
  }
  return false
}

function chatSend() {
  if (chatParams.content.trim() === "") {
    Message.warning("内容不能为空")
    return
  }
  const chatItem = reactive<bigModelchatListType>({
    id: 0,
    created_at: new Date().toLocaleString(),
    status: false,
    user_content: chatParams.content,
    user_avatar: store.userInfo.avatar,
    bot_avatar: detail.image,
    bot_content: "",
    reasoning_content: "",
  })
  chatData.list.push(chatItem)
  chatParams.session_id = Number(route.query.session_id)
  const eventSource = new EventSource(`/api/big_model/chat_sse?token=${chatParams.token}&session_id=${chatParams.session_id}&content=${chatParams.content}`)
  eventSource.onopen = function () {
    chatParams.content = ""
    chatItem.status = true
    scrollToBottom()
  }
  eventSource.onmessage = function (ev: MessageEvent) {
    const data: baseResponse<bigModelChatSSEType> = JSON.parse(ev.data)
    if (data.is_success === false) {
      chatItem.bot_content = "系统繁忙，请稍后再试"
      return
    }

    chatItem.bot_content += data.data.bot_content
    chatItem.reasoning_content += data.data.reasoning_content
    scrollToBottom()
  }

  eventSource.onerror = function (ev: Event) {
    eventSource.close()
    scrollToBottom()
  }
}

function allIn(value: (boolean | (string | number | boolean)[]), ev: Event) {
  let v = value as boolean
  if (v) {
    // 全选
    useIDList.value = allIDList.value
  } else {
    // 取消全选
    useIDList.value = []
  }
}

async function chatRemove() {
  let res = await bigModelChatDeleteApi(useIDList.value)
  Message.success("删除成功")
  useIDList.value = []
  getData()
}

</script>

<template>
  <div class="session_view">
    <a-modal title="编辑会话名称" v-model:visible="visible" :on-before-ok="okHandler" @open="onBeforeOpen">
      <a-form :model="form" ref="formRef">
        <a-form-item label="会话名称" field="name" :rules="[{ required: true, message: '请输入会话名称' }]" :validate-trigger="['blur']">
          <a-input ref="sessionNameIptRef" v-model="form.name" placeholder="会话名称"></a-input>
        </a-form-item>
      </a-form>
    </a-modal>
    <div class="left">
      <div class="head">
        <div class="model-left">
          <span class="model-name">当前模型选择：{{ settings.name }}</span>
        </div>
        <div class="title-group">
          <span class="role-name">{{ detail.name }}</span>
        </div>
        <div class="head-buttons">
          <a-button v-if="isManage && useIDList.length" @click="chatRemove" style="margin-right: 5px" type="primary"
            status="danger" size="mini">删除
          </a-button>
          <a-checkbox v-if="isManage" style="margin-right: 5px" @change="allIn">全选</a-checkbox>
          <a-checkbox v-model="isManage">管理模式</a-checkbox>
        </div>
      </div>

      <div class="chat_list">
        <a-checkbox-group v-model="useIDList">
          <div :class="{ item: true, isCheck: isInList(item.id) }" v-for="(item, index) in chatData.list">
            <div class="user_item" v-if="!(index === 0 && !item.user_content)">
              <div class="avatar">
                <img :src="item.user_avatar" alt="">
              </div>
              <div class="container">
                <div class="date">{{ dateTimeFormat(item.created_at) }}</div>
                <div class="content">{{ item.user_content }}</div>
              </div>
            </div>
            <div class="bot_item">
              <a-checkbox v-if="isManage" :value="item.id"></a-checkbox>
              <div class="avatar">
                <img :src="item.bot_avatar" alt="">
              </div>
              <div class="container">
                <div class="date">{{ dateTimeFormat(item.created_at) }}</div>
                <div v-if="item.reasoning_content && !item.bot_content" class="reasoning">
                  <div class="reasoning-title">思考中...</div>
                  <div class="reasoning-content">{{ item.reasoning_content }}</div>
                </div>
                <div class="content">
                  <MdPreview :model-value="item.bot_content" :theme="store.themeString"></MdPreview>
                </div>
              </div>
            </div>
          </div>
        </a-checkbox-group>
      </div>

      <div class="chat_menu">
        <div class="ipt">
          <a-textarea @keydown.enter.prevent="userChat" v-model="chatParams.content"
            placeholder="来说点什么吧...(Shift + Enter = 换行)" :auto-size="{minRows: 1, maxRows: 5}"></a-textarea>
          <IconSend @click="chatSend"></IconSend>
        </div>
      </div>
    </div>

    <div class="right">
      <div class="role_info">
        <div>
          <img :src="detail.image" alt="">
          <div class="info">
            <div class="name">{{ detail.name }}</div>
            <div class="count">共{{ detail.chat_count }}条对话</div>
          </div>
        </div>
        <a-typography-text class="abs" :ellipsis="{ rows: 2 }">{{ detail.abstract }}</a-typography-text>
      </div>
      <div class="session_list">
        <a-button class="add_session" type="outline" @click="createSession" long>创建新会话</a-button>
        <div :class="{ item: true, active: item.id === Number(route.query.session_id) }" @click="checkSession(item)"
          v-for="item in data.list">
          <IconMessage class="msg" />
          <div class="name">{{ item.name }}</div>
          <icon-edit title="编辑" @click="edit(item)" class="edit" />
          <a-popconfirm content="是否删除会话?" @ok="remove(item)">
            <IconDelete title="删除" class="delete"></IconDelete>
          </a-popconfirm>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.session_view {
  width: 100%;
  display: flex;
  justify-content: space-between;

  .left {
    width: calc(100% - 260px);
    height: calc(100vh - 100px);
    border-radius: 5px;
    background-color: var(--color-bg-1);
    position: relative;

    .head {
      padding: 15px;
      border-bottom: 1px solid var(--bg);
      color: var(--color-text-2);
      font-size: 18px;
      position: relative;
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      align-items: center;

      .model-left {
        text-align: left;
        padding-left: 15px;
      }

      .title-group {
        text-align: center;
        font-weight: bold;
        font-size: 20px;
      }

      .role-name {
        margin-right: 0;
      }

      .model-name {
        color: var(--color-text-3);
        font-weight: normal;
        font-size: 16px;
        white-space: nowrap;
      }

      .head-buttons {
        text-align: right;
        padding-right: 15px;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 5px;
      }
    }

    .manage {
      display: flex;
      align-items: center;
      padding: 10px;
      border-bottom: 1px solid var(--bg);
    }

    .chat_list {
      padding: 20px;
      height: calc(100vh - 240px);
      overflow-y: auto;

      .arco-checkbox-group {
        width: 100%;
      }

      .item {
        .bot_item {
          display: flex;
          margin-bottom: 20px;

          .container {
            margin-left: 10px;

            .md-editor {
              background-color: transparent;
            }
          }
        }

        .user_item {
          display: flex;
          flex-direction: row-reverse;
          margin-bottom: 10px;

          .container {
            margin-right: 10px;
            width: auto;
            display: flex;
            flex-direction: column;
            align-items: end;

            .content {
              padding: 10px;
            }

            .date {
              text-align: right;
            }
          }
        }

        .container {
          width: calc(100% - 120px);

          .date {
            font-size: 12px;
          }

          .content {
            background-color: var(--bg);
            border-radius: 5px;
            margin-top: 5px;
            width: fit-content;
          }

          .reasoning {
            background-color: var(--color-fill-2);
            border-radius: 5px;
            padding: 10px;
            margin-top: 5px;
            margin-bottom: 5px;

            .reasoning-title {
              font-size: 14px;
              color: var(--color-text-3);
              margin-bottom: 5px;
            }

            .reasoning-content {
              font-size: 14px;
              color: var(--color-text-2);
              white-space: pre-wrap;
            }
          }
        }

        .avatar {
          width: 50px;
          height: 50px;

          img {
            width: 100%;
            height: 100%;
            border-radius: 50%;
          }
        }

        &.isCheck {
          background-color: var(--color-fill-3);
          border-radius: 5px;
          padding: 10px;
          margin-bottom: 20px;
        }
      }
    }


    .chat_menu {
      padding: 20px;
      display: flex;
      align-items: center;
      width: 100%;
      position: absolute;
      bottom: 0;

      .ipt {
        width: 100%;
        position: relative;
        margin-left: 10px;

        svg {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-2);
          z-index: 1;
          cursor: pointer;
        }

        .arco-textarea-wrapper {
          border-radius: 10px;
        }
      }
    }
  }

  .right {
    width: 240px;
    height: calc(100vh - 100px);
    border-radius: 5px;
    background-color: var(--color-bg-1);

    .role_info {
      width: 100%;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: start;
      border-bottom: 1px solid var(--bg);

      >div {
        display: flex;
        align-items: center;

        img {
          width: 40px;
          height: 40px;
          border-radius: 50%;
        }

        .info {
          margin-left: 10px;

          .name {
            font-size: 16px;
            font-weight: 600;
          }

          .count {
            font-size: 12px;
            margin-top: 5px;
            color: var(--color-text-2);
          }
        }
      }

      .abs {
        margin-top: 10px;
        color: var(--color-text-2);
        margin-bottom: 0;
      }
    }

    .session_list {
      padding: 20px;

      .add_session {
        border-radius: 10px;
        margin-bottom: 20px;
        height: 40px;
      }

      .item {
        border-radius: 10px;
        padding: 10px;
        background-color: var(--color-fill-2);
        display: flex;
        align-items: center;
        margin-bottom: 20px;
        position: relative;
        cursor: pointer;

        &.active {
          background-color: var(--color-fill-4);
        }

        .msg {
          font-size: 20px;
          margin-right: 5px;
        }

        &:hover {

          .edit,
          .delete {
            opacity: 1;
          }
        }

        .edit {
          position: absolute;
          right: 40px;
          font-size: 20px;
          cursor: pointer;
          opacity: 0;
          transition: all .3s;
        }

        .name {
          width: 6rem;
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;
        }

        .delete {
          position: absolute;
          color: #d71345;
          right: 10px;
          font-size: 20px;
          cursor: pointer;
          opacity: 0;
          transition: all .3s;
        }
      }
    }
  }
}

@media screen and (max-width: 768px) {
  .session_view {
    flex-direction: column;

    .left {
      width: 100%;
      height: calc(100vh - 280px);

      .head {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        padding: 10px;
        font-size: 14px;

        .model-left {
          padding-left: 5px;

          .model-name {
            font-size: 12px;
          }
        }

        .title-group {
          font-size: 16px;
        }

        .head-buttons {
          padding-right: 5px;
        }
      }

      .chat_list {
        padding: 10px;
        height: calc(100vh - 400px);

        .item {
          .avatar {
            width: 36px;
            height: 36px;
          }

          .container {
            width: calc(100% - 80px);
          }
        }
      }

      .chat_menu {
        padding: 10px;

        .ipt {
          margin-left: 0;
        }
      }
    }

    .right {
      width: 100%;
      height: auto;
      max-height: 200px;
      overflow-y: auto;

      .role_info {
        padding: 10px;
        flex-direction: row;
        align-items: center;
        gap: 10px;

        .abs {
          display: none;
        }
      }

      .session_list {
        padding: 10px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;

        .add_session {
          margin-bottom: 0;
          height: 32px;
        }

        .item {
          margin-bottom: 0;
          padding: 8px;

          .edit, .delete {
            opacity: 1;
          }
        }
      }
    }
  }
}
</style>