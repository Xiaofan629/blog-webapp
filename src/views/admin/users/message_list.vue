<template>
  <div class="message_list_view">
    <div class="user_list_menu">
      <div class="head">
        <a-input-search placeholder="搜索用户名" v-model="params.nick_name" @search="getMessageData"
                        @keydown.enter="getMessageData"></a-input-search>
      </div>
      <blog_message_list id-key="send_user_id" @check="messageCheck" :data="messageData.list"></blog_message_list>

      <div class="page">
        <a-pagination simple :total="messageData.total_size" @change="getMessageData" v-model:current="params.page"
                      :page-size="params.limit"></a-pagination>
      </div>
    </div>
    <div class="user_menu" v-if="messageUserData.list.length">
      <blog_message_list id-key="rev_user_id" @check="messageUserCheck" :data="messageUserData.list"></blog_message_list>
    </div>
    <div class="user_record_menu" v-if="messageRecordData.list.length">
      <div :class="{message: true, isMe: item.isMe}" v-for="item in messageRecordData.list">
        <img class="avatar" :src="item.send_user_avatar" alt="">
        <div class="message-main">
          <div class="message-user">{{ item.send_user_nick_name }}</div>
          <div class="message-content">
            <div class="content">
              <div class="txt-message">{{ item.content }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import {reactive, ref, watch} from "vue";
import type {messageRecordType, messageType, messageParams} from "@/api/message_api";
import Blog_message_list from "@/components/common/blog_message_list.vue";
import {messageUserListApi, messageUserRecordApi, messageUserListByUserApi} from "@/api/message_api";
import type {listDataType} from "@/api";
import router from "@/router";
import {useRoute} from "vue-router";
import { Notification } from '@arco-design/web-vue';

const route = useRoute()
const params = reactive<messageParams>({
  page: 1,
  limit: 10,
  nick_name: undefined,
})

const messageData = reactive<listDataType<messageType>>({
  list: [],
  total_size: 0,
})

const messageUserData = reactive<listDataType<messageType>>({
  list: [],
  total_size: 0,
})


const user1 = ref<number>(0)
const user2 = ref<number>(0)

async function getMessageData() {
  let res = await messageUserListApi(params)
  messageData.list = res.data
  messageData.total_size = res.paging.total_size
}

getMessageData()

const messageRecordData = reactive<listDataType<messageRecordType>>({
  list: [],
  total_size: 0
})

async function checkUser1(user1ID: number) {
  messageRecordData.list = []
  messageUserData.list = []
  user1.value = user1ID
  let res = await messageUserListByUserApi(user1ID)
  messageUserData.list = res.data
  messageUserData.total_size = res.paging.total_size
}

watch(() => route.query.send_user_id, () => {
  const user1ID = Number(route.query.send_user_id)
  if (isNaN(user1ID)) {
    return
  }
  checkUser1(user1ID)
}, {immediate: true})

async function messageCheck(data: messageType) {
  user1.value = data.user_id
  router.push({
    query: {
      send_user_id: user1.value
    }
  })
}


async function checkUser2(user2ID: number) {
  user2.value = user2ID
  messageRecordData.list = []
  let res = await messageUserRecordApi(user1.value, user2.value)
  // 判断谁算右边 => isMe
  // 以user1为准
  const list: messageRecordType[] = []
  res.data.forEach((item) => {
    if (item.send_user_id === user1.value) {
      item.isMe = true
    } else {  
      item.isMe = false
    }
    list.push(item)
  })
  messageRecordData.list = list
  messageRecordData.total_size = res.paging.total_size
}


watch(() => route.query.rev_user_id, () => {
  const user2ID = Number(route.query.rev_user_id)
  if (isNaN(user2ID)) {
    return
  }
  checkUser2(user2ID)
}, {immediate: true})

function messageUserCheck(data: messageType) {
  router.push({
    query: {
      send_user_id: user1.value,
      rev_user_id: data.user_id
    }
  })
}


</script>
<style lang="scss">
.message_list_view {
  display: flex;

  > div {
    background-color: var(--color-bg-1);
    height: calc(100vh - 130px);
    border-radius: 5px;
    color: var(--color-text-2);
    overflow-x: hidden;
    overflow-y: auto;
  }

  .user_list_menu {
    width: 280px;
    padding: 20px;

    .head {
      margin-bottom: 10px;
    }

    .page {
      display: flex;
      justify-content: center;
      margin-top: 10px;
    }
  }

  .user_menu {
    width: 280px;
    margin-left: 20px;
    padding: 20px;
  }

  .user_record_menu {
    width: calc(100% - 600px);
    margin-left: 20px;
    padding: 20px;

    .message {
      display: flex;
      margin-bottom: 20px;

      .avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
      }

      .message-main {
        margin-left: 10px;

        .message-content {
          margin-top: 5px;

          .content {
            display: flex;
            margin-left: 5px;
          }
        }

        .txt-message {
          background-color: var(--color-fill-2);
          border-radius: 5px;
          padding: 10px;
          position: relative;
          width: fit-content;
          min-height: 41px;
          white-space: break-spaces;
          word-break: break-all;

          &:before {
            content: "";
            display: block;
            position: absolute;
            left: -20px;
            top: 6px;
            border-width: 5px 10px;
            border-style: solid;
            border-color: transparent var(--color-fill-2) transparent transparent;
          }
        }
      }


      &.isMe {
        justify-content: right;
        flex-direction: row-reverse;

        .message-main {
          margin-left: 0;
          margin-right: 10px;

          .message-user {
            text-align: right;
          }

          .txt-message {
            &:before {
              content: "";
              display: block;
              position: absolute;
              right: -20px;
              left: inherit;
              top: 6px;
              border-width: 5px 10px;
              border-style: solid;
              border-color: transparent transparent transparent var(--color-fill-2);
            }
          }

        }


      }
    }
  }
}

@media screen and (max-width: 768px) {
  .message_list_view {
    flex-direction: column;

    > div {
      height: auto;
      max-height: 250px;
    }

    .user_list_menu {
      width: 100%;
      padding: 10px;
    }

    .user_menu {
      width: 100%;
      margin-left: 0;
      margin-top: 10px;
      padding: 10px;
    }

    .user_record_menu {
      width: 100%;
      margin-left: 0;
      margin-top: 10px;
      padding: 10px;
      max-height: none;
      min-height: 200px;
    }
  }
}
</style>