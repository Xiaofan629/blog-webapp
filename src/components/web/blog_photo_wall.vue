<template>
    <div class="photo-wall" ref="photoWall">
      <img
        v-for="img in photos"
        :key="img.src"
        :src="img.src"
        :style="`width: ${img.width}px; height: ${img.height}px; margin: ${img.gutter}px;`"
        @click="enlargePhoto(img)"
        class="photo"
        @load="adjustPhoto(img)"
      />
    </div>
  </template>
  
  <script>
  import { ref, onMounted, onBeforeUnmount } from 'vue';
  
  export default {
    name: 'PhotoWall',
    props: {
      photos: {
        type: Array,
        required: true,
      },
      gutter: {
        type: Number,
        default: 10,
      },
    },
    setup(props, { emit }) {
      const photoWall = ref(null);
  
      // 调整图片以适应瀑布流布局
      const adjustPhoto = (photo) => {
        // 这里可以根据图片的实际宽度和高度来调整其在瀑布流中的布局
        // 例如，可以设置图片的宽度为容器宽度的百分比等
      };
  
      // 放大图片查看
      const enlargePhoto = (photo) => {
        // 实现图片放大查看的逻辑
        // 例如，可以弹出一个模态框显示大图等
      };
  
      // 使用MutationObserver监听图片加载完成事件，动态调整布局
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'childList') {
            const containerWidth = photoWall.value.clientWidth;
            photoWall.value.style.gridTemplateColumns = `repeat(auto-fill, minmax(${containerWidth / 3}px, 1fr))`;
          }
        });
      });
  
      onMounted(() => {
        observer.observe(photoWall.value, { childList: true });
      });
  
      onBeforeUnmount(() => {
        observer.disconnect();
      });
  
      return {
        photoWall,
        adjustPhoto,
        enlargePhoto,
      };
    },
  };
  </script>
  
  <style scoped>
  .photo-wall {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 10px; /* 根据需要调整间隔 */
    padding: 10px;
  }
  .photo {
    width: 100%;
    height: auto;
    cursor: pointer;
    transition: transform 0.3s ease;
  }
  .photo:hover {
    transform: scale(1.05);
  }
  </style>