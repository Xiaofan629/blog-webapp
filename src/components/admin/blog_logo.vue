<template>
  <div class="blog_logo">
    <img src="/image/logo.png" alt="">
    <div class="logo_head">
      <div>小凡<span class="no-char">の</span>Blog</div>
      <div style="text-align: center;">xiaofanblog</div>
    </div>
  </div>
</template>

<style lang="scss">
.blog_logo {
  height: 90px;
  display: flex;
  padding: 20px;
  align-items: center;
  border-bottom: 1px solid var(--bg);
  transition: all .3s;
  cursor: pointer;

  img {
    width: 60px;
    height: 60px;
    transition: all .3s;
  }

  .logo_head {
    margin-left: 20px;
    transition: all .3s;
    transform: scale(1);
    transform-origin: left;

    > div:nth-child(1) {
      font-size: 22px;
      font-weight: 600;
      margin-bottom: 2px;
      
      // の字符样式
      .no-char {
        display: inline-block;
        transform-origin: center center;
        transition: none;
      }
    }

    > div:nth-child(2) {
      font-size: 12px;
    }
  }

  // の字符旋转动画
  &:hover .logo_head .no-char {
    animation: rotateNoChar 1.5s linear infinite !important;
  }
}

@keyframes rotateNoChar {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.collapsed {
  .blog_logo {
    padding: 2px;

    img {
      width: 42px;
      height: 42px;
    }

    .logo_head {
      transform: scale(0);
    }
  }
}
</style>