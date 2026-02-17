<template>
  <div class="multi_ai_view">
    <blog_nav no-scroll></blog_nav>
    <main>
      <div class="container">
        <!-- 统一输入区 -->
        <div class="input-area">
          <div class="input-header">
            <h2>ONE AI 多平台问答</h2>
            <p class="subtitle">输入一次问题，同时向多个 AI 平台提问</p>
          </div>
          <div class="input-box">
            <textarea
              v-model="question"
              placeholder="输入你的问题..."
              rows="3"
              @keydown.ctrl.enter="sendToAll"
              @keydown.meta.enter="sendToAll"
            ></textarea>
            <div class="input-actions">
              <span class="hint">Ctrl + Enter 发送</span>
              <div class="btns">
                <a-button type="outline" @click="selectAll">
                  {{ isAllSelected ? '取消全选' : '全选' }}
                </a-button>
                <a-button type="primary" :disabled="!question.trim() || selectedCount === 0" @click="sendToAll">
                  发送到选中平台 ({{ selectedCount }})
                </a-button>
              </div>
            </div>
          </div>
        </div>

        <!-- AI 平台卡片 -->
        <div class="platform-grid">
          <div
            v-for="platform in platforms"
            :key="platform.id"
            :class="['platform-card', { selected: platform.selected, opened: platform.windowRef }]"
            @click="toggleSelect(platform)"
          >
            <div class="card-header">
              <div class="platform-info">
                <span class="icon" v-html="platform.icon"></span>
                <span class="name">{{ platform.name }}</span>
              </div>
              <div class="card-actions" @click.stop>
                <a-switch v-model="platform.selected" size="small" />
              </div>
            </div>
            <p class="desc">{{ platform.desc }}</p>
            <div class="card-footer">
              <span :class="['status', platform.windowRef ? 'online' : 'offline']">
                {{ platform.windowRef ? '已打开' : '未打开' }}
              </span>
              <a-button size="mini" type="text" @click.stop="openSingle(platform)">
                单独打开
              </a-button>
            </div>
          </div>
        </div>

        <!-- 历史记录 -->
        <div class="history-area" v-if="history.length > 0">
          <div class="history-header">
            <h3>提问历史</h3>
            <a-button type="text" size="small" @click="clearHistory">清空</a-button>
          </div>
          <div class="history-list">
            <div
              v-for="(item, index) in history"
              :key="index"
              class="history-item"
              @click="reuseQuestion(item)"
            >
              <span class="history-text">{{ item.question }}</span>
              <span class="history-meta">
                <span class="platforms-sent">{{ item.platforms.join(', ') }}</span>
                <span class="time">{{ item.time }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onBeforeUnmount } from 'vue'
import { Message } from '@arco-design/web-vue'
import Blog_nav from '@/components/web/blog_nav.vue'

interface Platform {
  id: string
  name: string
  url: string
  icon: string
  desc: string
  selected: boolean
  windowRef: Window | null
}

interface HistoryItem {
  question: string
  platforms: string[]
  time: string
}

const question = ref('')

const platforms = reactive<Platform[]>([
  {
    id: 'deepseek',
    name: 'DeepSeek',
    url: 'https://chat.deepseek.com/',
    icon: '🤖',
    desc: '深度求索，擅长代码与推理',
    selected: true,
    windowRef: null,
  },
  {
    id: 'kimi',
    name: 'Kimi',
    url: 'https://www.kimi.com/',
    icon: '🌙',
    desc: '月之暗面，擅长长文本处理',
    selected: true,
    windowRef: null,
  },
  {
    id: 'doubao',
    name: '豆包',
    url: 'https://www.doubao.com/chat',
    icon: '🫘',
    desc: '字节跳动，综合能力强',
    selected: true,
    windowRef: null,
  },
  {
    id: 'gemini',
    name: 'Gemini',
    url: 'https://gemini.google.com/',
    icon: '✨',
    desc: 'Google AI，多模态能力',
    selected: true,
    windowRef: null,
  },
])

const history = ref<HistoryItem[]>(loadHistory())

const selectedCount = computed(() => platforms.filter(p => p.selected).length)
const isAllSelected = computed(() => platforms.every(p => p.selected))

function toggleSelect(platform: Platform) {
  platform.selected = !platform.selected
}

function selectAll() {
  const newVal = !isAllSelected.value
  platforms.forEach(p => (p.selected = newVal))
}

function openSingle(platform: Platform) {
  // 检查窗口是否还存在
  if (platform.windowRef && !platform.windowRef.closed) {
    platform.windowRef.focus()
    return
  }
  const w = window.open(platform.url, `ai_${platform.id}`, 'noopener')
  platform.windowRef = w
}

function sendToAll() {
  const q = question.value.trim()
  if (!q) {
    Message.warning('请输入问题')
    return
  }

  const selected = platforms.filter(p => p.selected)
  if (selected.length === 0) {
    Message.warning('请至少选择一个平台')
    return
  }

  // 复制到剪贴板
  navigator.clipboard.writeText(q).then(() => {
    Message.success('问题已复制到剪贴板，请在各平台窗口中粘贴')
  }).catch(() => {
    Message.info('请手动复制问题到各平台')
  })

  // 打开所有选中的平台
  selected.forEach(platform => {
    if (platform.windowRef && !platform.windowRef.closed) {
      platform.windowRef.focus()
    } else {
      const w = window.open(platform.url, `ai_${platform.id}`, 'noopener')
      platform.windowRef = w
    }
  })

  // 保存历史
  const item: HistoryItem = {
    question: q,
    platforms: selected.map(p => p.name),
    time: new Date().toLocaleString(),
  }
  history.value.unshift(item)
  if (history.value.length > 20) history.value.pop()
  saveHistory()
}

function reuseQuestion(item: HistoryItem) {
  question.value = item.question
}

function clearHistory() {
  history.value = []
  localStorage.removeItem('multi_ai_history')
}

function saveHistory() {
  localStorage.setItem('multi_ai_history', JSON.stringify(history.value))
}

function loadHistory(): HistoryItem[] {
  try {
    const data = localStorage.getItem('multi_ai_history')
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

// 定时检查窗口状态
const checkInterval = setInterval(() => {
  platforms.forEach(p => {
    if (p.windowRef && p.windowRef.closed) {
      p.windowRef = null
    }
  })
}, 2000)

onBeforeUnmount(() => {
  clearInterval(checkInterval)
})
</script>

<style lang="scss">
.multi_ai_view {
  min-height: 100vh;
  background: var(--bg);

  main {
    width: 100%;
    display: flex;
    justify-content: center;
    padding-top: 80px;
    padding-bottom: 40px;

    .container {
      width: var(--container_width);
      max-width: 960px;
    }
  }

  .input-area {
    margin-bottom: 32px;

    .input-header {
      margin-bottom: 16px;

      h2 {
        font-size: 24px;
        font-weight: 700;
        color: var(--color-text-1);
        margin: 0 0 4px 0;
      }

      .subtitle {
        font-size: 14px;
        color: var(--color-text-3);
        margin: 0;
      }
    }

    .input-box {
      background: var(--color-bg-2);
      border-radius: 12px;
      border: 1px solid var(--color-border);
      padding: 16px;
      transition: border-color 0.3s;

      &:focus-within {
        border-color: rgb(var(--primary-6));
      }

      textarea {
        width: 100%;
        border: none;
        outline: none;
        resize: vertical;
        font-size: 15px;
        line-height: 1.6;
        color: var(--color-text-1);
        background: transparent;
        font-family: inherit;
        min-height: 80px;
      }

      .input-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 12px;
        padding-top: 12px;
        border-top: 1px solid var(--color-border);

        .hint {
          font-size: 12px;
          color: var(--color-text-4);
        }

        .btns {
          display: flex;
          gap: 8px;
        }
      }
    }
  }

  .platform-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-bottom: 32px;
  }

  .platform-card {
    background: var(--color-bg-2);
    border: 2px solid var(--color-border);
    border-radius: 12px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.25s ease;
    user-select: none;

    &:hover {
      border-color: var(--color-border-3);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
    }

    &.selected {
      border-color: rgb(var(--primary-6));
      background: var(--color-primary-light-1);
    }

    &.opened {
      .status.online {
        color: rgb(var(--green-6));
      }
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;

      .platform-info {
        display: flex;
        align-items: center;
        gap: 8px;

        .icon {
          font-size: 22px;
        }

        .name {
          font-size: 16px;
          font-weight: 600;
          color: var(--color-text-1);
        }
      }
    }

    .desc {
      font-size: 13px;
      color: var(--color-text-3);
      margin: 0 0 12px 0;
    }

    .card-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .status {
        font-size: 12px;
        display: flex;
        align-items: center;
        gap: 4px;

        &::before {
          content: '';
          width: 6px;
          height: 6px;
          border-radius: 50%;
          display: inline-block;
        }

        &.online::before {
          background: rgb(var(--green-6));
        }

        &.offline {
          color: var(--color-text-4);

          &::before {
            background: var(--color-text-4);
          }
        }
      }
    }
  }

  .history-area {
    .history-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      h3 {
        font-size: 16px;
        font-weight: 600;
        color: var(--color-text-1);
        margin: 0;
      }
    }

    .history-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .history-item {
      background: var(--color-bg-2);
      border: 1px solid var(--color-border);
      border-radius: 8px;
      padding: 12px 16px;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;

      &:hover {
        border-color: rgb(var(--primary-6));
        background: var(--color-primary-light-1);
      }

      .history-text {
        font-size: 14px;
        color: var(--color-text-1);
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .history-meta {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        flex-shrink: 0;
        gap: 2px;

        .platforms-sent {
          font-size: 11px;
          color: var(--color-text-3);
        }

        .time {
          font-size: 11px;
          color: var(--color-text-4);
        }
      }
    }
  }
}

@media screen and (max-width: 768px) {
  .multi_ai_view {
    main {
      padding-top: 60px;

      .container {
        padding: 0 12px;
      }
    }

    .platform-grid {
      grid-template-columns: 1fr;
    }

    .input-area .input-box .input-actions {
      flex-direction: column;
      gap: 8px;
      align-items: flex-end;

      .hint {
        display: none;
      }
    }

    .history-item {
      flex-direction: column;
      align-items: flex-start !important;

      .history-meta {
        align-items: flex-start !important;
        flex-direction: row !important;
        gap: 8px !important;
      }
    }
  }
}
</style>
