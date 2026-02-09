<template>
  <div class="log_list_view">
    <a-modal title="日志详情" width="50%" v-model:visible="visible" :footer="false" body-class="log_modal_body">
      <div class="log_modal_content" v-html="logContent"></div>
    </a-modal>
    <blog_table :url="logListApi" :columns="columns" default-delete no-confirm no-add no-edit :default-params="params"
      ref="blogTable" search-placeholder="搜索日志内容">
      <template #action_other_search>
        <div class="search_user">
          <a-input placeholder="搜索用户名" allow-clear v-model="params.user_name" @change="getList"
            @keydown.enter="getList"></a-input>
        </div>
        <div class="search_addr">
          <a-input placeholder="搜索地址" allow-clear v-model="params.addr" @change="getList"
            @keydown.enter="getList"></a-input>
        </div>
        <div class="filter_status">
          <a-select :options="logLevelOptions" v-model="params.level" @change="getList" style="width: 130px"
            placeholder="等级过滤" allow-clear></a-select>
        </div>
        <div class="search_date">
          <a-date-picker style="width: 140px" v-model="params.date" @change="getList" />
        </div>
      </template>
      <template #user_name="{ record }: { record: logType }">
        <a-dropdown trigger="contextMenu" alignPoint :style="{ display: 'block' }"
          @select="selectDropDown($event as string, 'user_name')">
          <div style="cursor: pointer">{{ record.user_name }}</div>
          <template #content>
            <a-doption :value="record.user_name">只看该用户的</a-doption>
          </template>
        </a-dropdown>
      </template>
      <template #addr="{ record }: { record: logType }">
        <a-dropdown trigger="contextMenu" alignPoint :style="{ display: 'block' }"
          @select="selectDropDown($event as string, 'addr')">
          <div style="cursor: pointer">{{ record.addr }}</div>
          <template #content>
            <a-doption :value="record.addr">只看该地址的</a-doption>
          </template>
        </a-dropdown>
      </template>
      <template #date="{ record }: { record: logType }">
        <a-dropdown trigger="contextMenu" alignPoint :style="{ display: 'block' }"
          @select="selectDropDown($event as string, 'date')">
          <div style="cursor: pointer">{{ dateTimeFormat(record.created_at) }}</div>
          <template #content>
            <a-doption :value="record.created_at">查看当天的</a-doption>
          </template>
        </a-dropdown>
      </template>
    </blog_table>
  </div>
</template>

<script setup lang="ts">
import Blog_table from "@/components/admin/blog_table.vue";
import { createApp, h, reactive, ref } from "vue";
import { logListApi, logReadApi } from "@/api/log_api";
import type { logType, logRequest } from "@/api/log_api";
import { Tag } from "@arco-design/web-vue"
import VueJsonPretty from 'vue-json-pretty';
import 'vue-json-pretty/lib/styles.css';
import { nextTick } from "vue";
import { dateTimeFormat, dateFormat } from "@/utils/date";

const blogTable = ref()

const params = reactive<logRequest>({
  level: undefined,
  addr: undefined,
  date: undefined,
  user_name: undefined,
})

const logLevelOptions = [
  { label: "info", value: 1 },
  { label: "warn", value: 2 },
  { label: "error", value: 3 },
  { label: "fatal", value: 4 },
]

const columns = [
  { title: 'ip', dataIndex: 'ip' },
  { title: '地址', dataIndex: 'addr' },
  { title: '内容', slotName: 'content' },
  {
    title: '等级', dataIndex: 'level', render: (data: any) => {
      const record = data.record as logType
      switch (record.level) {
        case "info":
          return h(Tag, { color: "blue" }, { default: () => "info" })
        case "warning":
          return h(Tag, { color: "orange" }, { default: () => "warning" })
        case "error":
          return h(Tag, { color: "red" }, { default: () => "error" })
      }
    }
  },
  { title: '用户', dataIndex: 'updater' },
  { title: '日志时间', slotName: 'updated_at' },
]

function selectDropDown(val: string, column: "user_name" | "addr" | "date") {
  if (column === "date") {
    // 把时间处理一下
    val = dateFormat(val)
  }
  params[column] = val
  getList()
}

function getList() {
  blogTable.value.getList(params)


}


const logContent = ref("")
const visible = ref(false)


function jsonPreview() {
  let jsonDomList = document.querySelectorAll(".log_json_body")
  jsonDomList.forEach((value: Element) => {
    if (value.innerHTML === "") return
    let jsonObj = JSON.parse(value.innerHTML)
    // 生成虚拟dom
    const vNode = h(VueJsonPretty, { data: jsonObj, deep: 1 })
    // 创建虚拟节点
    const app = createApp({ render: () => vNode })
    app.mount(value)
  })
}


</script>


<style lang="scss">
@mixin logLable($title, $color: var(--color-text-2)) {
  &::before {
    display: block;
    content: $title;
    position: absolute;
    right: 10px;
    top: 10px;
    color: $color;
    font-size: 12px;
  }
}

.log_modal_body {
  max-height: 60vh;
  overflow-y: auto;

  .log_modal_content {
    color: var(--color-text-2);

    >div {
      padding: 20px;
      background-color: var(--color-fill-2);
      margin-bottom: 20px;
      border-radius: 5px;
      position: relative;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }

  .log_request_header {
    @include logLable("请求头");
  }

  .log_request {
    @include logLable("请求");

    .log_request_head {
      .log_request_method {
        font-weight: 700;

        &.delete {
          color: rgb(var(--red-6));

          &~.log_request_path {
            color: rgb(var(--red-4));
          }
        }

        &.post {
          color: rgb(var(--green-6));

          &~.log_request_path {
            color: rgb(var(--green-4));
          }
        }

        &.put {
          color: rgb(var(--orange-6));

          &~.log_request_path {
            color: rgb(var(--orange-4));
          }
        }

        &.get {
          color: rgb(var(--arcoblue-6));

          &~.log_request_path {
            color: rgb(var(--arcoblue-4));
          }
        }
      }
    }

    .log_request_body {}
  }

  .log_item {
    display: flex;

    .log_item_label {
      font-weight: 600;
      white-space: nowrap;

      &::after {
        content: ":";
        display: inline-block;
        margin-right: 10px;
      }
    }

    .log_item_content {
      word-break: break-all;
    }

    &.info {
      @include logLable("info", rgb(var(--arcoblue-5)));
    }

    &.warning {
      @include logLable("warning", rgb(var(--orange-5)));
    }

    &.error {
      @include logLable("error", rgb(var(--red-6)));
    }
  }

  .log_response {
    @include logLable("响应");
  }


  .vjs-tree-node.is-highlight,
  .vjs-tree-node:hover {
    background-color: var(--color-fill-1);
  }

  .vjs-value {
    white-space: break-spaces;
  }
}

.log_list_view {
  .log_column_title {
    span {
      color: var(--active);
      cursor: pointer;

      &.isRead {
        color: var(--color-text-2);
      }
    }
  }
}


@media screen and (min-width: 1400px) and (max-width: 1800px) {
  .search_date {
    display: none;
  }

  .search_addr {
    display: none;
  }
}

@media screen and (max-width: 768px) {
  .search_date {
    display: none;
  }

  .search_addr {
    display: none;
  }

  .search_user {
    display: none;
  }

  .log_modal_body {
    .log_modal_content > div {
      padding: 10px;
    }
  }
}
</style>