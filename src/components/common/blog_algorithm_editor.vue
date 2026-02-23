<template>
  <div class="algorithm-editor">
    <!-- 题目信息 -->
    <a-form :model="form" :label-col-props="{span: 4}" :wrapper-col-props="{span: 20}">
      <a-form-item label="原题链接">
        <a-input-group>
          <a-input v-model="form.problem_link" placeholder="粘贴原题链接，自动识别平台" @input="onLinkInput" style="flex: 1"></a-input>
          <a-button type="primary" :disabled="!form.problem_link" @click="openLink">
            <template #icon><icon-launch /></template>
          </a-button>
        </a-input-group>
      </a-form-item>
      <a-form-item label="来源平台">
        <a-select v-model="form.platform" placeholder="选择平台" allow-create>
          <a-option value="LeetCode">LeetCode</a-option>
          <a-option value="牛客">牛客</a-option>
          <a-option value="洛谷">洛谷</a-option>
          <a-option value="Codeforces">Codeforces</a-option>
          <a-option value="其他">其他</a-option>
        </a-select>
      </a-form-item>
      <a-form-item label="难度">
        <a-radio-group v-model="form.difficulty">
          <a-radio :value="1"><a-tag color="green">简单</a-tag></a-radio>
          <a-radio :value="2"><a-tag color="orange">中等</a-tag></a-radio>
          <a-radio :value="3"><a-tag color="red">困难</a-tag></a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item v-if="!isLeetCode" label="题目内容">
        <a-textarea
          v-model="form.problem_content"
          placeholder="粘贴题目内容（支持 Markdown）"
          :auto-size="{minRows: 6, maxRows: 12}"
        ></a-textarea>
      </a-form-item>
      <a-form-item v-else label="题目内容">
        <a-tag color="arcoblue">LeetCode 题目将在 AI 生成时自动获取</a-tag>
      </a-form-item>
    </a-form>

    <!-- 代码解法列表 -->
    <div class="code-section">
      <div class="section-header">
        <span class="section-title">代码解法</span>
        <a-button type="primary" size="small" @click="addCodeSolution">
          <template #icon><icon-plus /></template>
          添加解法
        </a-button>
      </div>

      <div v-for="(code, index) in form.code_list" :key="index" class="code-item">
        <div class="code-item-header">
          <a-select
            v-model="code.title"
            placeholder="解法思路（如：动态规划）"
            allow-create
            allow-search
            style="width: 200px"
          >
            <a-option value="暴力枚举">暴力枚举</a-option>
            <a-option value="双指针">双指针</a-option>
            <a-option value="滑动窗口">滑动窗口</a-option>
            <a-option value="二分查找">二分查找</a-option>
            <a-option value="贪心">贪心</a-option>
            <a-option value="动态规划">动态规划</a-option>
            <a-option value="回溯">回溯</a-option>
            <a-option value="DFS">DFS</a-option>
            <a-option value="BFS">BFS</a-option>
            <a-option value="单调栈">单调栈</a-option>
            <a-option value="单调队列">单调队列</a-option>
            <a-option value="前缀和">前缀和</a-option>
            <a-option value="哈希表">哈希表</a-option>
            <a-option value="排序">排序</a-option>
            <a-option value="分治">分治</a-option>
            <a-option value="并查集">并查集</a-option>
            <a-option value="树形DP">树形DP</a-option>
            <a-option value="拓扑排序">拓扑排序</a-option>
          </a-select>
          <a-select v-model="code.language" placeholder="语言" style="width: 120px">
            <a-option value="go">Go</a-option>
            <a-option value="python">Python</a-option>
            <a-option value="java">Java</a-option>
            <a-option value="cpp">C++</a-option>
            <a-option value="javascript">JavaScript</a-option>
            <a-option value="typescript">TypeScript</a-option>
          </a-select>
          <a-button type="text" status="danger" @click="removeCodeSolution(index)">
            <template #icon><icon-delete /></template>
          </a-button>
        </div>
        <a-textarea
          v-model="code.code"
          placeholder="粘贴代码"
          :auto-size="{minRows: 8, maxRows: 20}"
          class="code-textarea"
        ></a-textarea>
      </div>
    </div>

    <!-- AI 生成按钮 -->
    <div class="ai-section">
      <a-button
        type="primary"
        :loading="aiLoading"
        @click="generateArticle"
        :disabled="!canGenerate"
      >
        <template #icon><icon-robot /></template>
        AI 生成题解文章
      </a-button>
      <span class="ai-tip">根据题目和代码自动生成完整的题解文章</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { IconPlus, IconDelete, IconRobot, IconLaunch } from '@arco-design/web-vue/es/icon'
import { Message } from '@arco-design/web-vue'
import { articleAISummaryApi, fetchLeetCodeProblemApi } from '@/api/article_api'
import type { CodeSolution } from '@/api/article_api'

interface AlgorithmForm {
  platform: string
  difficulty: number
  problem_link: string
  problem_content: string
  code_list: CodeSolution[]
}

const props = defineProps<{
  modelValue: AlgorithmForm
}>()

const emit = defineEmits(['update:modelValue', 'ai-generated'])

// 直接操作父组件传入的 reactive 对象，保持数据同步
const form = props.modelValue

// 根据链接自动识别平台
const platformRules: [RegExp, string][] = [
  [/leetcode\.(com|cn)/, 'LeetCode'],
  [/nowcoder\.com/, '牛客'],
  [/luogu\.com/, '洛谷'],
  [/codeforces\.com/, 'Codeforces'],
]

async function onLinkInput() {
  const link = form.problem_link.trim()
  if (!link) return
  for (const [pattern, name] of platformRules) {
    if (pattern.test(link)) {
      form.platform = name
      // LeetCode 链接自动获取难度
      if (name === 'LeetCode') {
        try {
          const res = await fetchLeetCodeProblemApi(link)
          if (res.data?.difficulty) {
            const diffMap: Record<string, number> = { 'Easy': 1, 'Medium': 2, 'Hard': 3 }
            if (diffMap[res.data.difficulty]) {
              form.difficulty = diffMap[res.data.difficulty]
            }
          }
        } catch (_) { /* 忽略，用户可手动选择 */ }
      }
      return
    }
  }
}

// 打开原题链接
function openLink() {
  if (form.problem_link) {
    window.open(form.problem_link, '_blank')
  }
}

// 添加代码解法
function addCodeSolution() {
  form.code_list.push({ title: '', language: 'go', code: '' })
}

// 删除代码解法
function removeCodeSolution(index: number) {
  if (form.code_list.length > 1) {
    form.code_list.splice(index, 1)
  } else {
    Message.warning('至少保留一个解法')
  }
}

// 是否是 LeetCode 平台
const isLeetCode = computed(() => {
  return form.platform === 'LeetCode' && form.problem_link.trim() !== ''
})

// 是否可以生成
const canGenerate = computed(() => {
  const hasCode = form.code_list.some(c => c.code.trim())
  if (isLeetCode.value) return hasCode
  return form.problem_content && hasCode
})

// AI 生成
const aiLoading = ref(false)

async function generateArticle() {
  if (!canGenerate.value) {
    Message.warning('请先填写题目内容和代码')
    return
  }

  aiLoading.value = true
  try {
    let problemContent = form.problem_content

    // LeetCode 平台自动获取题目描述
    if (isLeetCode.value) {
      Message.info('正在获取 LeetCode 题目描述...')
      const lcRes = await fetchLeetCodeProblemApi(form.problem_link)
      if (!lcRes.data?.content) {
        Message.error('获取 LeetCode 题目失败')
        return
      }
      problemContent = lcRes.data.content
      // 自动设置难度
      const diffMap: Record<string, number> = { 'Easy': 1, 'Medium': 2, 'Hard': 3 }
      if (lcRes.data.difficulty && diffMap[lcRes.data.difficulty]) {
        form.difficulty = diffMap[lcRes.data.difficulty]
      }
    }

    const res = await articleAISummaryApi({
      problem_content: problemContent,
      code_list: form.code_list.filter(c => c.code.trim()),
      difficulty: form.difficulty,
      platform: form.platform
    })

    if (res.data) {
      // 在 AI 生成内容前拼接题目描述
      if (isLeetCode.value && problemContent) {
        res.data.content = `## 题目描述\n\n${problemContent}\n\n---\n\n${res.data.content}`
      }
      emit('ai-generated', res.data)
      Message.success('AI 生成成功')
    }
  } catch (e) {
    Message.error('AI 生成失败，请重试')
  } finally {
    aiLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.algorithm-editor {
  padding: 16px 0;
}

.code-section {
  margin-top: 20px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 16px;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    .section-title {
      font-weight: 600;
      font-size: 14px;
    }
  }

  .code-item {
    margin-bottom: 16px;
    padding: 12px;
    background: var(--color-fill-1);
    border-radius: 6px;

    &:last-child {
      margin-bottom: 0;
    }

    .code-item-header {
      display: flex;
      gap: 10px;
      margin-bottom: 10px;
      align-items: center;
    }

    .code-textarea {
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 13px;
    }
  }
}

.ai-section {
  margin-top: 20px;
  padding: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 16px;

  .ai-tip {
    color: rgba(255, 255, 255, 0.9);
    font-size: 13px;
  }
}
</style>
