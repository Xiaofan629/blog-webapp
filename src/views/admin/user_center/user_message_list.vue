<template>
  <div class="user_message_list_view">
    <div class="user_menu">
      <blog_message_list @check="messageUserCheck" :data="messageData.list"></blog_message_list>
    </div>
    <blog_message_record is-head :user_id="user_id" :nick_name="nick_name"></blog_message_record>
  </div>
</template>
<script setup lang="ts">
import Blog_message_record from "@/components/common/blog_message_record.vue";
import Blog_message_list from "@/components/common/blog_message_list.vue";
import {reactive, watch} from "vue";
import type {listDataType} from "@/api";
import {messageUserListByMeApi} from "@/api/message_api";
import type {messageType} from "@/api/message_api";
import {ref} from "vue";
import router from "@/router";
import {useRoute} from "vue-router";


const route = useRoute()
const messageData = reactive<listDataType<messageType>>({
  list: [],
  total_size: 0,
})

async function getMessageData() {
  let res = await messageUserListByMeApi()
  messageData.list = res.data
  messageData.total_size = res.paging.total_size

  if (isNaN(user_id.value)){
    return
  }
  const item = messageData.list.find((item)=>item.user_id === user_id.value)
  if (item){
    nick_name.value = item.nick_name
  }
}

getMessageData()

const user_id = ref<number>(Number(route.query.user_id))
const nick_name = ref<string>("")

async function messageUserCheck(data: messageType) {
  user_id.value = data.user_id
  nick_name.value = data.nick_name

  router.push({
    query: {
      user_id: user_id.value
    }
  })
}


</script>
<style lang="scss">
.user_message_list_view {
  display: flex;

  > div {
    background-color: var(--color-bg-1);
    height: calc(100vh - 130px);
    border-radius: 5px;
    color: var(--color-text-2);
    overflow-x: hidden;
    overflow-y: auto;
  }

  .user_menu {
    width: 280px;
    padding: 20px;
  }


  .blog_message_record_component {
    width: calc(100% - 300px);
    margin-left: 20px;

  }
}

@media screen and (max-width: 768px) {
  .user_message_list_view {
    flex-direction: column;

    > div {
      height: auto;
      min-height: 0;
    }

    .user_menu {
      width: 100%;
      padding: 10px;
      max-height: 200px;
    }

    .blog_message_record_component {
      width: 100%;
      margin-left: 0;
      margin-top: 10px;
      min-height: calc(100vh - 400px);
    }
  }
}
</style>