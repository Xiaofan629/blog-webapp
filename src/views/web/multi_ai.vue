<template>
  <div class="multi_ai_view">
    <!-- 顶部工具栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <router-link to="/" class="back-btn" title="返回首页">
          <icon-left />
        </router-link>
        <span class="title">ONE AI</span>
      </div>

      <!-- 统一输入框 -->
      <div class="search-bar">
        <textarea
          ref="inputRef"
          v-model="question"
          placeholder="输入问题，同时发送到所有平台... (Ctrl+Enter 发送)"
          rows="1"
          @keydown.ctrl.enter="sendToAll"
          @keydown.meta.enter="sendToAll"
          @input="autoResize"
        ></textarea>
        <button class="send-btn" :disabled="!question.trim()" @click="sendToAll" title="发送到所有平台">
          <icon-send />
        </button>
      </div>

      <div class="toolbar-right">
        <!-- 布局切换 -->
        <div class="layout-switcher">
          <button
            v-for="layout in layouts"
            :key="layout.id"
            :class="['layout-btn', { active: currentLayout === layout.id }]"
            :title="layout.label"
            @click="currentLayout = layout.id"
          >
            <component :is="layout.icon" />
          </button>
        </div>

        <!-- 平台管理 -->
        <a-popover trigger="click" position="br">
          <button class="manage-btn" title="管理平台">
            <icon-settings />
          </button>
          <template #content>
            <div class="platform-manager">
              <div class="pm-header">显示平台</div>
              <div
                v-for="p in platforms"
                :key="p.id"
                class="pm-item"
              >
                <a-switch v-model="p.visible" size="small" />
                <span class="pm-icon">{{ p.icon }}</span>
                <span class="pm-name">{{ p.name }}</span>
              </div>
            </div>
          </template>
        </a-popover>
      </div>
    </div>

    <!-- 分栏内容区 -->
    <div :class="['panes-container', `layout-${currentLayout}`]">
      <template v-for="(p, index) in visiblePlatforms" :key="p.id">
        <div
          class="pane"
          :style="paneStyle(index)"
        >
          <!-- 窗格头部 -->
          <div class="pane-header">
            <div class="pane-title">
              <span class="pane-icon">{{ p.icon }}</span>
              <span>{{ p.name }}</span>
            </div>
            <div class="pane-actions">
              <button @click="reloadIframe(p.id)" title="刷新">
                <icon-refresh />
              </button>
              <button @click="openExternal(p.url)" title="新窗口打开">
                <icon-launch />
              </button>
            </div>
          </div>

          <!-- iframe 内容 -->
          <div class="pane-body">
            <iframe
              :ref="el => setIframeRef(p.id, el)"
              :src="p.loaded ? p.url : 'about:blank'"
              :title="p.name"
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-popups-to-escape-sandbox"
              allow="clipboard-read; clipboard-write"
              referrerpolicy="no-referrer"
            ></iframe>

            <!-- 加载遮罩 -->
            <div class="pane-overlay" v-if="!p.loaded">
              <div class="loading-content">
                <span class="pane-icon-large">{{ p.icon }}</span>
                <span class="pane-name-large">{{ p.name }}</span>
                <a-button type="primary" size="small" @click="loadPlatform(p)">
                  点击加载
                </a-button>
              </div>
            </div>

            <!-- iframe 被拦截时的 fallback -->
            <div class="pane-overlay" v-if="p.loaded && p.blocked">
              <div class="loading-content">
                <span class="pane-icon-large">{{ p.icon }}</span>
                <span class="pane-name-large">{{ p.name }}</span>
                <p class="blocked-hint">该平台不支持内嵌显示</p>
                <a-button type="primary" size="small" @click="openExternal(p.url)">
                  新窗口打开
                </a-button>
              </div>
            </div>
          </div>
        </div>

        <!-- 分隔线（非最后一个） -->
        <div
          v-if="index < visiblePlatforms.length - 1 && (currentLayout === 'row' || currentLayout === 'grid')"
          class="pane-divider"
          :class="dividerDirection(index)"
          @mousedown="startResize($event, index)"
        ></div>
      </template>
    </div>

    <!-- 底部提示 -->
    <div class="tip-bar" v-if="question.trim()">
      <span>问题已复制到剪贴板，请在各平台中 Ctrl+V 粘贴</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick, markRaw, h } from 'vue'
import { Message } from '@arco-design/web-vue'
import {
  IconLeft,
  IconSend,
  IconRefresh,
  IconLaunch,
  IconSettings,
  IconApps,
  IconCodeBlock,
  IconLayout,
} from '@arco-design/web-vue/es/icon'

interface Platform {
  id: string
  name: string
  url: string
  icon: string
  visible: boolean
  loaded: boolean
  blocked: boolean
}

const question = ref('')
const inputRef = ref<HTMLTextAreaElement>()
const currentLayout = ref<'row' | 'col' | 'grid'>('grid')
const iframeRefs = new Map<string, HTMLIFrameElement>()

const layouts = [
  { id: 'row' as const, label: '横向排列', icon: IconCodeBlock },
  { id: 'col' as const, label: '纵向排列', icon: IconLayout },
  { id: 'grid' as const, label: '网格排列', icon: IconApps },
]

const platforms = reactive<Platform[]>([
  {
    id: 'deepseek',
    name: 'DeepSeek',
    url: 'https://chat.deepseek.com/',
    icon: '🤖',
    visible: true,
    loaded: false,
    blocked: false,
  },
  {
    id: 'kimi',
    name: 'Kimi',
    url: 'https://kimi.moonshot.cn/',
    icon: '🌙',
    visible: true,
    loaded: false,
    blocked: false,
  },
  {
    id: 'doubao',
    name: '豆包',
    url: 'https://www.doubao.com/chat/',
    icon: '🫘',
    visible: true,
    loaded: false,
    blocked: false,
  },
  {
    id: 'tongyi',
    name: '通义千问',
    url: 'https://www.tongyi.com/',
    icon: '🔮',
    visible: true,
    loaded: false,
    blocked: false,
  },
  {
    id: 'yuanbao',
    name: '腾讯元宝',
    url: 'https://yuanbao.tencent.com/chat',
    icon: '💎',
    visible: false,
    loaded: false,
    blocked: false,
  },
  {
    id: 'chatglm',
    name: '智谱清言',
    url: 'https://chatglm.cn/',
    icon: '🧠',
    visible: false,
    loaded: false,
    blocked: false,
  },
  {
    id: 'baichuan',
    name: '百川智能',
    url: 'https://ying.baichuan-ai.com/chat',
    icon: '🌊',
    visible: false,
    loaded: false,
    blocked: false,
  },
  {
    id: 'stepfun',
    name: '阶跃星辰',
    url: 'https://stepfun.com/',
    icon: '⭐',
    visible: false,
    loaded: false,
    blocked: false,
  },
  {
    id: 'hailuo',
    name: '海螺 AI',
    url: 'https://chat.minimaxi.com/',
    icon: '🐚',
    visible: false,
    loaded: false,
    blocked: false,
  },
  {
    id: 'gemini',
    name: 'Gemini',
    url: 'https://gemini.google.com/app',
    icon: '✨',
    visible: false,
    loaded: false,
    blocked: false,
  },
  {
    id: 'grok',
    name: 'Grok',
    url: 'https://grok.com/',
    icon: '🚀',
    visible: false,
    loaded: false,
    blocked: false,
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    url: 'https://chatgpt.com/',
    icon: '💬',
    visible: false,
    loaded: false,
    blocked: false,
  },
  {
    id: 'lmarena',
    name: 'LmArena',
    url: 'https://lmarena.ai/',
    icon: '🏟️',
    visible: false,
    loaded: false,
    blocked: false,
  },
])

const visiblePlatforms = computed(() => platforms.filter(p => p.visible))

// --- iframe 管理 ---
function setIframeRef(id: string, el: any) {
  if (el) {
    iframeRefs.set(id, el as HTMLIFrameElement)
  }
}

function loadPlatform(p: Platform) {
  p.loaded = true
  // 检测 iframe 是否被拦截
  nextTick(() => {
    const iframe = iframeRefs.get(p.id)
    if (iframe) {
      iframe.onload = () => {
        // 尝试访问 contentWindow，如果被拦截会抛异常
        try {
          // 只要能触发 onload 就说明加载了（可能是错误页面但至少没被完全拦截）
          p.blocked = false
        } catch {
          p.blocked = true
        }
      }
      iframe.onerror = () => {
        p.blocked = true
      }
    }
  })
}

function reloadIframe(id: string) {
  const iframe = iframeRefs.get(id)
  if (iframe) {
    const src = iframe.src
    iframe.src = 'about:blank'
    setTimeout(() => { iframe.src = src }, 100)
  }
}

function openExternal(url: string) {
  window.open(url, '_blank')
}

// --- 统一输入 ---
function autoResize() {
  const el = inputRef.value
  if (el) {
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
  }
}

function sendToAll() {
  const q = question.value.trim()
  if (!q) return

  // 复制到剪贴板
  navigator.clipboard.writeText(q).then(() => {
    Message.success('问题已复制到剪贴板，请在各平台中 Ctrl+V 粘贴发送')
  }).catch(() => {
    Message.warning('复制失败，请手动复制')
  })

  // 确保所有可见平台都已加载
  visiblePlatforms.value.forEach(p => {
    if (!p.loaded) {
      p.loaded = true
    }
  })
}

// --- 布局样式 ---
const paneSizes = ref<number[]>([])

function paneStyle(index: number) {
  const count = visiblePlatforms.value.length
  if (currentLayout.value === 'col') {
    return { width: '100%', height: `${100 / count}%` }
  }
  if (currentLayout.value === 'row') {
    return { width: `${100 / count}%`, height: '100%' }
  }
  // grid: 2 列
  return {}
}

function dividerDirection(index: number) {
  if (currentLayout.value === 'col') return 'horizontal'
  return 'vertical'
}

// --- 拖拽调整大小（简化版） ---
let resizing = false
let resizeIndex = -1
let startPos = 0

function startResize(e: MouseEvent, index: number) {
  // 简化：暂不实现拖拽，后续可扩展
  e.preventDefault()
}

onMounted(() => {
  // 自动加载所有平台
  platforms.forEach(p => {
    if (p.visible) {
      p.loaded = true
    }
  })
})
</script>

<style lang="scss">
.multi_ai_view {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-1);
  overflow: hidden;

  // --- 顶部工具栏 ---
  .toolbar {
    height: 48px;
    min-height: 48px;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 12px;
    background: var(--color-bg-2);
    border-bottom: 1px solid var(--color-border);
    z-index: 10;

    .toolbar-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;

      .back-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 6px;
        color: var(--color-text-2);
        text-decoration: none;
        transition: all 0.2s;

        &:hover {
          background: var(--color-fill-2);
          color: var(--color-text-1);
        }
      }

      .title {
        font-size: 16px;
        font-weight: 700;
        color: var(--color-text-1);
        white-space: nowrap;
      }
    }

    .search-bar {
      flex: 1;
      max-width: 600px;
      display: flex;
      align-items: center;
      background: var(--color-fill-2);
      border-radius: 8px;
      border: 1px solid transparent;
      padding: 4px 8px;
      transition: all 0.2s;

      &:focus-within {
        border-color: rgb(var(--primary-6));
        background: var(--color-bg-1);
      }

      textarea {
        flex: 1;
        border: none;
        outline: none;
        background: transparent;
        color: var(--color-text-1);
        font-size: 13px;
        line-height: 1.4;
        resize: none;
        font-family: inherit;
        max-height: 120px;
        overflow-y: auto;
      }

      .send-btn {
        flex-shrink: 0;
        width: 30px;
        height: 30px;
        border: none;
        background: rgb(var(--primary-6));
        color: #fff;
        border-radius: 6px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        margin-left: 6px;

        &:hover:not(:disabled) {
          opacity: 0.85;
        }

        &:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
      }
    }

    .toolbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }

    .layout-switcher {
      display: flex;
      gap: 2px;
      background: var(--color-fill-1);
      border-radius: 6px;
      padding: 2px;

      .layout-btn {
        width: 28px;
        height: 28px;
        border: none;
        background: transparent;
        color: var(--color-text-3);
        border-radius: 4px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;

        &:hover {
          color: var(--color-text-1);
        }

        &.active {
          background: var(--color-bg-2);
          color: rgb(var(--primary-6));
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
        }
      }
    }

    .manage-btn {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--color-text-3);
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;

      &:hover {
        background: var(--color-fill-2);
        color: var(--color-text-1);
      }
    }
  }

  // --- 平台管理弹窗 ---
  .platform-manager {
    min-width: 180px;

    .pm-header {
      font-size: 13px;
      font-weight: 600;
      color: var(--color-text-1);
      margin-bottom: 8px;
    }

    .pm-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 0;

      .pm-icon {
        font-size: 16px;
      }

      .pm-name {
        font-size: 13px;
        color: var(--color-text-1);
      }
    }
  }

  // --- 分栏容器 ---
  .panes-container {
    flex: 1;
    display: flex;
    overflow: hidden;

    &.layout-row {
      flex-direction: row;
    }

    &.layout-col {
      flex-direction: column;
    }

    &.layout-grid {
      flex-wrap: wrap;

      .pane {
        width: calc(50% - 1px);
        height: calc(50% - 1px);
      }

      // 1 个平台
      &:has(.pane:only-child) .pane {
        width: 100%;
        height: 100%;
      }

      // 2 个平台：横排
      .pane:first-child:nth-last-child(2),
      .pane:first-child:nth-last-child(2) ~ .pane {
        width: calc(50% - 1px);
        height: 100%;
      }

      // 3 个平台：上2下1
      .pane:first-child:nth-last-child(3),
      .pane:first-child:nth-last-child(3) ~ .pane:nth-child(2) {
        width: calc(50% - 1px);
        height: 50%;
      }
      .pane:first-child:nth-last-child(3) ~ .pane:nth-child(3) {
        width: 100%;
        height: 50%;
      }
    }
  }

  .pane-divider {
    flex-shrink: 0;
    background: var(--color-border);
    transition: background 0.2s;

    &.vertical {
      width: 2px;
      cursor: col-resize;

      &:hover {
        background: rgb(var(--primary-6));
      }
    }

    &.horizontal {
      height: 2px;
      cursor: row-resize;

      &:hover {
        background: rgb(var(--primary-6));
      }
    }
  }

  // --- 窗格 ---
  .pane {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    border: 1px solid var(--color-border);

    .pane-header {
      height: 32px;
      min-height: 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 8px;
      background: var(--color-bg-3);
      border-bottom: 1px solid var(--color-border);

      .pane-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 600;
        color: var(--color-text-1);

        .pane-icon {
          font-size: 14px;
        }
      }

      .pane-actions {
        display: flex;
        gap: 2px;

        button {
          width: 24px;
          height: 24px;
          border: none;
          background: transparent;
          color: var(--color-text-3);
          border-radius: 4px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          transition: all 0.2s;

          &:hover {
            background: var(--color-fill-2);
            color: var(--color-text-1);
          }
        }
      }
    }

    .pane-body {
      flex: 1;
      position: relative;
      overflow: hidden;

      iframe {
        width: 100%;
        height: 100%;
        border: none;
      }

      .pane-overlay {
        position: absolute;
        inset: 0;
        background: var(--color-bg-2);
        display: flex;
        align-items: center;
        justify-content: center;

        .loading-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;

          .pane-icon-large {
            font-size: 48px;
          }

          .pane-name-large {
            font-size: 18px;
            font-weight: 600;
            color: var(--color-text-1);
          }

          .blocked-hint {
            font-size: 13px;
            color: var(--color-text-3);
            margin: 0;
          }
        }
      }
    }
  }

  // --- 底部提示 ---
  .tip-bar {
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgb(var(--primary-6));
    color: #fff;
    font-size: 12px;
  }
}

// --- 移动端 ---
@media screen and (max-width: 768px) {
  .multi_ai_view {
    .toolbar {
      .layout-switcher,
      .title {
        display: none;
      }

      .search-bar {
        max-width: none;
      }
    }

    .panes-container {
      flex-direction: column !important;
      flex-wrap: nowrap !important;

      .pane {
        width: 100% !important;
        height: auto !important;
        min-height: 300px;
        flex: 1;
      }

      .pane-divider {
        width: 100% !important;
        height: 2px !important;
      }
    }
  }
}
</style>
