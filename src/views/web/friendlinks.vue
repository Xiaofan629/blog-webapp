<template>
  <div class="friendlinks_view">
    <Blog_nav no-scroll></Blog_nav>
    <main>
      <div class="container">
        <h1 class="main-title">友情链接</h1>
        <p class="subtitle">志同道合的朋友们</p>
        <div class="links-grid">
          <a
            v-for="item in links"
            :key="item.name"
            :href="item.url"
            target="_blank"
            class="link-card"
          >
            <div class="avatar">
              <img :src="item.avatar" :alt="item.name" />
            </div>
            <div class="info">
              <div class="name">{{ item.name }}</div>
              <div class="role">{{ item.role }}</div>
              <div class="desc">{{ item.desc }}</div>
            </div>
          </a>
        </div>
      </div>
    </main>
    <Blog_footer></Blog_footer>
  </div>
</template>

<script setup lang="ts">
import Blog_nav from "@/components/web/blog_nav.vue";
import Blog_footer from "@/components/web/blog_footer.vue";

interface FriendLink {
  name: string
  url: string
  avatar: string
  role: string
  desc: string
}

const links: FriendLink[] = [
  {
    name: '本磊',
    url: 'https://segmentfault.com/u/ddup365',
    avatar: 'https://avatar-static.segmentfault.com/default_avatar.png',
    role: '前端开发工程师',
    desc: '知乎同事，深耕 Web 前端开发。',
  },
]
</script>

<style scoped>
.friendlinks_view {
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
      max-width: 1200px;
      background-color: var(--color-bg-1);
      border-radius: 12px;
      padding: 40px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }
  }
}

.main-title {
  text-align: center;
  font-size: 36px;
  font-weight: 700;
  color: var(--color-text-1);
  margin: 0 0 8px;
}

.subtitle {
  text-align: center;
  font-size: 15px;
  color: var(--color-text-3);
  margin: 0 0 40px;
}

.links-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.link-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: var(--color-bg-2);
  text-decoration: none;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    border-color: rgb(var(--primary-6));
  }

  .avatar {
    flex-shrink: 0;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    overflow: hidden;
    border: 2px solid var(--color-border);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .info {
    min-width: 0;

    .name {
      font-size: 16px;
      font-weight: 600;
      color: var(--color-text-1);
      margin-bottom: 4px;
    }

    .role {
      font-size: 13px;
      color: rgb(var(--primary-6));
      margin-bottom: 6px;
    }

    .desc {
      font-size: 13px;
      color: var(--color-text-3);
      line-height: 1.5;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
  }
}

@media screen and (max-width: 768px) {
  .friendlinks_view main {
    padding: 100px 10px 20px;

    .container {
      padding: 20px;
    }
  }

  .main-title {
    font-size: 28px;
  }

  .links-grid {
    grid-template-columns: 1fr;
  }
}
</style>
