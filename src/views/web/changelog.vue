<template>
    <div class="changelog_view">
        <Blog_nav no-scroll></Blog_nav>
        <main>
            <div class="container">
                <h1 class="main-title">开发进程</h1>
                <p class="subtitle">记录博客项目的开发历程</p>

                <!-- 项目切换 -->
                <div class="project-tabs">
                    <div
                        class="tab-item"
                        :class="{ active: activeProject === 'all' }"
                        @click="activeProject = 'all'"
                    >
                        全部
                    </div>
                    <div
                        class="tab-item"
                        :class="{ active: activeProject === 'frontend' }"
                        @click="activeProject = 'frontend'"
                    >
                        前端
                    </div>
                    <div
                        class="tab-item"
                        :class="{ active: activeProject === 'backend' }"
                        @click="activeProject = 'backend'"
                    >
                        后端
                    </div>
                </div>

                <!-- 时间线 -->
                <div class="timeline">
                    <div
                        v-for="(item, index) in filteredCommits"
                        :key="index"
                        class="timeline-item"
                        :class="item.project"
                    >
                        <div class="timeline-dot">
                            <span class="dot-icon" :class="getTypeClass(item.type)">
                                {{ getTypeIcon(item.type) }}
                            </span>
                        </div>
                        <div class="timeline-content">
                            <div class="content-header">
                                <span class="type-tag" :class="getTypeClass(item.type)">
                                    {{ getTypeLabel(item.type) }}
                                </span>
                                <span class="project-tag" :class="item.project">
                                    {{ item.project === 'frontend' ? '前端' : '后端' }}
                                </span>
                                <span class="date">{{ item.date }}</span>
                            </div>
                            <div class="content-body">
                                <p class="message">{{ item.message }}</p>
                            </div>
                            <div class="content-footer">
                                <span class="hash">{{ item.hash }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="filteredCommits.length === 0" class="empty">
                    暂无提交记录
                </div>
            </div>
        </main>
        <Blog_footer></Blog_footer>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import Blog_nav from "@/components/web/blog_nav.vue"
import Blog_footer from "@/components/web/blog_footer.vue"

interface CommitItem {
    hash: string
    type: string
    message: string
    date: string
    project: 'frontend' | 'backend'
}

const activeProject = ref<'all' | 'frontend' | 'backend'>('all')

// 提交记录数据（按时间倒序排列）
const commits = ref<CommitItem[]>([
    // 2026-02
    { hash: '79a304e', type: 'feat', message: '友链页面新增友链申请表单（邮件通知管理员），移除大模型菜单启用配置改为目录数据表控制，前后台全部页面适配移动端响应式布局（统一 768px 断点），修复导航栏/登录页溢出截断、暗色主题未适配、侧边菜单导航后页面卡死等问题，替换 Swiper 为原生滚动容器', date: '2026-02-10', project: 'frontend' },
    { hash: 'd51e59a', type: 'feat', message: '新增友链申请接口，移除大模型配置中的 enable/order 字段', date: '2026-02-10', project: 'backend' },
    { hash: 'a1f0e01', type: 'feat', message: '新增算法题专属编辑器（代码解法管理、难度/平台选择、AI 生成题解）、文章 AI 优化润色及预览对比弹窗、友链页面，优化管理后台表格布局、导航栏响应式适配及文章列表刷新', date: '2026-02-07', project: 'frontend' },
    { hash: 'a1f0e02', type: 'feat', message: '文章模型新增 ext 扩展字段（兼容旧算法题数据），新增 AI 算法题解生成和文章优化润色接口，优化算法题 AI 提示词', date: '2026-02-07', project: 'backend' },
    // 2025-12
    { hash: 'b1a3abb', type: 'feat', message: '优化博客登录界面，增加背景装饰元素和响应式设计，提升用户体验', date: '2025-12-11', project: 'frontend' },
    { hash: 'c3bb9ed', type: 'fix', message: '删除配置文件settings.yaml，该文件包含敏感信息不应提交到远程仓库', date: '2025-12-10', project: 'backend' },
    { hash: 'b5c17c8', type: 'fix', message: '更新配置文件，添加settings.yaml示例，修改数据库连接信息为本地地址', date: '2025-12-10', project: 'backend' },
    // 2025-05
    { hash: '3d750f0', type: 'fix', message: '实现深度思考的展示 && 修复滚动条不是在最底部的bug', date: '2025-05-03', project: 'frontend' },
    { hash: 'fb28f4b', type: 'fix', message: '大模型对话接入深度思考功能', date: '2025-05-03', project: 'backend' },
    // 2025-04
    { hash: '0ac1afe', type: 'feat', message: '更新大模型模块，增加权限控制功能并优化界面布局', date: '2025-04-27', project: 'frontend' },
    { hash: '76baf02', type: 'fix', message: '更新用户角色处理逻辑，调整权限校验，优化路由配置', date: '2025-04-27', project: 'backend' },
    { hash: '1474cca', type: 'feat', message: '添加移动端适配功能，优化文章和新闻页面的样式以支持不同屏幕尺寸', date: '2025-04-26', project: 'frontend' },
    { hash: '9b406f2', type: 'feat', message: '在大模型API中添加api_key和api_secret字段；优化文章日历图表组件', date: '2025-04-26', project: 'frontend' },
    { hash: 'b32d43d', type: 'fix', message: '更新新的deepseekR1大模型配置，增加API Key和API Secret字段', date: '2025-04-26', project: 'backend' },
    { hash: '5110dd9', type: 'fix', message: '更新大模型角色标签接口，添加序号字段并调整角色数量字段命名', date: '2025-04-24', project: 'frontend' },
    { hash: 'd4ec4bb', type: 'fix', message: '接入deepseek', date: '2025-04-24', project: 'backend' },
    { hash: '13b9afb', type: 'fix', message: '更新用户查询接口，增加是否包含已删除用户的参数', date: '2025-04-24', project: 'backend' },
    { hash: 'f763b78', type: 'fix', message: '修复各种使用bug & 大模型角色配置页面图标改用image接口的图片', date: '2025-04-23', project: 'frontend' },
    { hash: '7bc2688', type: 'fix', message: '大模型角色改用关联image表图片', date: '2025-04-23', project: 'backend' },
    { hash: '6fee340', type: 'fix', message: '大模型对话顺序返回 & 修复每次对话返回对话总数的bug', date: '2025-04-22', project: 'backend' },
    { hash: 'befb5fa', type: 'fix', message: '更新博客更新日志', date: '2025-04-21', project: 'frontend' },
    { hash: '6016213', type: 'fix', message: '修复登陆bug', date: '2025-04-21', project: 'backend' },
    { hash: 'b90dd63', type: 'fix', message: '完善大模型部分', date: '2025-04-20', project: 'frontend' },
    { hash: 'c8dd0ee', type: 'fix', message: '修复qq登陆失败的问题', date: '2025-04-12', project: 'frontend' },
    { hash: '34cdd3f', type: 'feat', message: '在新闻相关接口和组件中添加类型和分页参数', date: '2025-04-06', project: 'frontend' },
    { hash: '949b30b', type: 'fix', message: '同步所有文件至windows', date: '2025-04-05', project: 'frontend' },
    // 2024-08
    { hash: '248389b', type: 'fix', message: '增加qq登陆入口', date: '2024-08-27', project: 'frontend' },
    // 2024-05
    { hash: 'd274d2f', type: 'fix', message: '调整主页abstract切换时间', date: '2024-05-11', project: 'frontend' },
    { hash: '0cb614f', type: 'feat', message: '项目初始化', date: '2024-05-02', project: 'frontend' },
])

const filteredCommits = computed(() => {
    if (activeProject.value === 'all') {
        return commits.value
    }
    return commits.value.filter(item => item.project === activeProject.value)
})

function getTypeClass(type: string): string {
    const classMap: Record<string, string> = {
        feat: 'type-feat',
        fix: 'type-fix',
        refactor: 'type-refactor',
        docs: 'type-docs',
        style: 'type-style',
        test: 'type-test',
        chore: 'type-chore'
    }
    return classMap[type] || 'type-other'
}

function getTypeIcon(type: string): string {
    const iconMap: Record<string, string> = {
        feat: '✨',
        fix: '🐛',
        refactor: '♻️',
        docs: '📝',
        style: '💄',
        test: '✅',
        chore: '🔧'
    }
    return iconMap[type] || '📌'
}

function getTypeLabel(type: string): string {
    const labelMap: Record<string, string> = {
        feat: '新功能',
        fix: '修复',
        refactor: '重构',
        docs: '文档',
        style: '样式',
        test: '测试',
        chore: '构建'
    }
    return labelMap[type] || '其他'
}
</script>

<style lang="scss" scoped>
.changelog_view {
    background-color: var(--bg);
    min-height: 100vh;
    display: flex;
    flex-direction: column;

    main {
        flex: 1;
        padding: 120px 20px 40px;
        display: flex;
        justify-content: center;

        .container {
            width: var(--container_width);
            max-width: 900px;
            background-color: var(--color-bg-1);
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);

            .main-title {
                text-align: center;
                font-size: 36px;
                font-weight: 700;
                color: var(--color-text-1);
                margin: 0 0 10px;
            }

            .subtitle {
                text-align: center;
                color: var(--color-text-3);
                margin-bottom: 30px;
            }
        }
    }
}

.project-tabs {
    display: flex;
    justify-content: center;
    gap: 10px;
    margin-bottom: 40px;

    .tab-item {
        padding: 8px 24px;
        border-radius: 20px;
        cursor: pointer;
        transition: all 0.3s ease;
        background-color: var(--color-fill-2);
        color: var(--color-text-2);

        &:hover {
            background-color: var(--color-fill-3);
        }

        &.active {
            background-color: #4a90e2;
            color: #fff;
        }
    }
}

.timeline {
    position: relative;
    padding-left: 30px;

    &::before {
        content: '';
        position: absolute;
        left: 10px;
        top: 0;
        bottom: 0;
        width: 2px;
        background: linear-gradient(to bottom, #4a90e2, #5cb3ff);
    }
}

.timeline-item {
    position: relative;
    margin-bottom: 24px;

    .timeline-dot {
        position: absolute;
        left: -30px;
        top: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;

        .dot-icon {
            font-size: 14px;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: var(--color-bg-1);
            border: 2px solid #4a90e2;
        }
    }

    .timeline-content {
        background-color: var(--color-fill-1);
        border-radius: 8px;
        padding: 16px;
        transition: all 0.3s ease;

        &:hover {
            transform: translateX(5px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .content-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 10px;
            flex-wrap: wrap;

            .type-tag {
                padding: 2px 10px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;

                &.type-feat {
                    background-color: #e6f7ff;
                    color: #1890ff;
                }
                &.type-fix {
                    background-color: #fff7e6;
                    color: #fa8c16;
                }
                &.type-refactor {
                    background-color: #f6ffed;
                    color: #52c41a;
                }
                &.type-docs {
                    background-color: #f9f0ff;
                    color: #722ed1;
                }
                &.type-style {
                    background-color: #fff0f6;
                    color: #eb2f96;
                }
                &.type-test {
                    background-color: #e6fffb;
                    color: #13c2c2;
                }
                &.type-chore {
                    background-color: #f5f5f5;
                    color: #8c8c8c;
                }
            }

            .project-tag {
                padding: 2px 10px;
                border-radius: 12px;
                font-size: 12px;

                &.frontend {
                    background-color: #f0f5ff;
                    color: #2f54eb;
                }
                &.backend {
                    background-color: #fcffe6;
                    color: #7cb305;
                }
            }

            .date {
                color: var(--color-text-3);
                font-size: 12px;
                margin-left: auto;
            }
        }

        .content-body {
            .message {
                color: var(--color-text-1);
                font-size: 14px;
                line-height: 1.6;
                margin: 0;
            }
        }

        .content-footer {
            margin-top: 10px;

            .hash {
                font-family: monospace;
                font-size: 12px;
                color: var(--color-text-4);
                background-color: var(--color-fill-2);
                padding: 2px 8px;
                border-radius: 4px;
            }
        }
    }
}

.empty {
    text-align: center;
    color: var(--color-text-3);
    padding: 40px;
}

@media screen and (max-width: 768px) {
    .changelog_view {
        main {
            padding: 100px 10px 20px;

            .container {
                padding: 20px;

                .main-title {
                    font-size: 28px;
                }
            }
        }
    }

    .timeline {
        padding-left: 25px;

        &::before {
            left: 8px;
        }
    }

    .timeline-item {
        .timeline-dot {
            left: -25px;
            width: 20px;
            height: 20px;

            .dot-icon {
                width: 20px;
                height: 20px;
                font-size: 12px;
            }
        }

        .timeline-content {
            padding: 12px;

            .content-header {
                .date {
                    width: 100%;
                    margin-left: 0;
                    margin-top: 5px;
                }
            }
        }
    }
}
</style>
