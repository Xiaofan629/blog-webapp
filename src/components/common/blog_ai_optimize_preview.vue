<template>
  <a-modal
    :visible="props.visible"
    title="AI 优化预览"
    :width="1200"
    :mask-closable="false"
    ok-text="采用"
    cancel-text="取消"
    @ok="handleAccept"
    @cancel="handleCancel"
  >
    <div class="ai-optimize-preview">
      <div class="preview-col">
        <div class="preview-label">原文</div>
        <div class="preview-content">
          <MdPreview :model-value="props.original" :theme="store.themeString" />
        </div>
      </div>
      <div class="preview-col">
        <div class="preview-label optimized">AI 优化后</div>
        <div class="preview-content">
          <MdPreview :model-value="props.optimized" :theme="store.themeString" />
        </div>
      </div>
    </div>
  </a-modal>
</template>

<script setup lang="ts">
import { MdPreview } from 'md-editor-v3'
import { useStore } from '@/stores'

const store = useStore()

const props = defineProps<{
  visible: boolean
  original: string
  optimized: string
}>()

const emit = defineEmits(['update:visible', 'accept'])

function handleAccept() {
  emit('accept')
  emit('update:visible', false)
}

function handleCancel() {
  emit('update:visible', false)
}
</script>

<style lang="scss" scoped>
.ai-optimize-preview {
  display: flex;
  gap: 16px;
  max-height: 65vh;

  .preview-col {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;

    .preview-label {
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 8px;
      padding: 4px 12px;
      background: var(--color-fill-2);
      border-radius: 4px;
      text-align: center;

      &.optimized {
        background: #fff7e6;
        color: #d46b08;
      }
    }

    .preview-content {
      flex: 1;
      overflow-y: auto;
      border: 1px solid var(--color-border);
      border-radius: 6px;
      padding: 12px;
    }
  }
}
</style>
