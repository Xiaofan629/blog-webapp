<template>
  <Form class="blog_login_form" ref="formRef" :model="form" :label-col-props="{span: 0}"
        :wrapper-col-props="{span: 24}">
    <div class="title">用户登录</div>
    <FormItem field="user_name" label="用户名"
              :rules="[{required:true,message:'请输入用户名'}]"
              :validate-trigger="['blur']"
    >
      <Input v-model="form.user_name" placeholder="用户名">
        <template #prefix>
          <icon-user/>
        </template>
      </Input>
    </FormItem>
    <FormItem field="password" label="密码"
              :rules="[{required:true,message:'请输入密码'}]"
              :validate-trigger="['blur']"
    >
      <Input type="password" v-model="form.password" placeholder="密码">
        <template #prefix>
          <icon-lock/>
        </template>
      </Input>
    </FormItem>
    <Button type="primary" @click="login">登录</Button>
    <div class="other-login">
      <div class="label">第三方登录</div>
      <div class="icons">
        <a href="javascript:void (0)" @click="qqLogin">
          <img src="/image/icon/qq.png" alt="">
        </a>
      </div>
    </div>
  </Form>
</template>

<script setup lang="ts">
import "@/assets/font.css"
import {IconLock, IconUser} from "@arco-design/web-vue/es/icon";
import {reactive, ref} from "vue";
import {loginApi} from "@/api/user_api";
import type {loginType} from "@/api/user_api";
import {Message} from "@arco-design/web-vue";
import {useStore} from "@/stores";
import {loginQQPathApi} from "@/api/user_api";
import {Form, FormItem, Input, Button} from "@arco-design/web-vue";


const props = defineProps({
  qqRedirectPath: {
    type: String,
  }
})

const emits = defineEmits(["ok"])
const store = useStore()
const form = reactive<loginType>({
  user_name: "",
  password: "",
})

const formRef = ref()

function formReset() {
  formRef.value.resetFields(Object.keys(form))
  formRef.value.clearValidate(Object.keys(form))
}

defineExpose({
  formReset
})


async function login() {
  let val = await formRef.value.validate()
  if (val) {
    return
  }

  let res = await loginApi(form)
  Message.success('登录成功')
  store.setToken(res.data.token)
  emits("ok")
}

async function qqLogin() {
  let res = await loginQQPathApi()
  if (res.data === "") {
    Message.warning("未配置qq登录")
    return
  }

  // 存一下我当前点登录的路径
  // 判断是不是login页面来的
  let path = location.pathname
  if (props.qqRedirectPath){
    path = props.qqRedirectPath
  }
  localStorage.setItem("redirectPath", path)

  window.open(res.data, "_self")
}

</script>

<style lang="scss">
.blog_login_form {
  width: 100%;
  
  .title {
    font-size: 32px;
    font-weight: 700;
    text-align: center;
    margin-bottom: 40px;
    color: var(--active);
    font-family: kuaikan;
    position: relative;
    padding-bottom: 20px;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 60px;
      height: 4px;
      background: linear-gradient(90deg, var(--active), rgba(var(--arcoblue-6), 0.5));
      border-radius: 2px;
      box-shadow: 0 2px 8px rgba(var(--arcoblue-6), 0.3);
    }
  }

  // 表单项样式优化
  :deep(.arco-form-item) {
    margin-bottom: 24px;
    
    .arco-input-wrapper {
      border-radius: 8px;
      transition: all 0.3s ease;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(10px);
      border-color: rgba(255, 255, 255, 0.5);
      
      &:hover {
        background: rgba(255, 255, 255, 0.95);
        border-color: var(--active);
        box-shadow: 0 0 0 2px rgba(var(--arcoblue-6), 0.1);
      }
      
      &.arco-input-focus {
        background: rgba(255, 255, 255, 1);
        border-color: var(--active);
        box-shadow: 0 0 0 3px rgba(var(--arcoblue-6), 0.15);
      }
    }
    
    .arco-input-prefix {
      color: var(--active);
      opacity: 0.7;
    }
    
    .arco-input {
      color: var(--color-text-1);
    }
  }

  // 登录按钮样式
  :deep(.arco-btn-primary) {
    width: 100%;
    height: 44px;
    font-size: 16px;
    font-weight: 600;
    border-radius: 8px;
    margin-top: 10px;
    background: linear-gradient(135deg, var(--active), rgba(var(--arcoblue-6), 0.8));
    border: none;
    transition: all 0.3s ease;
    box-shadow: 0 4px 12px rgba(var(--arcoblue-6), 0.3);
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(var(--arcoblue-6), 0.4);
    }
    
    &:active {
      transform: translateY(0);
    }
  }

  .other-login {
    margin-top: 32px;

    .label {
      display: flex;
      align-items: center;
      color: var(--color-text-2);
      justify-content: space-between;
      font-size: 14px;
      margin-bottom: 16px;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

      &::before {
        display: inline-flex;
        width: 35%;
        height: 1px;
        content: "";
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3));
      }

      &::after {
        display: inline-flex;
        width: 35%;
        height: 1px;
        content: "";
        background: linear-gradient(90deg, rgba(255, 255, 255, 0.3), transparent);
      }
    }

    .icons {
      display: flex;
      justify-content: center;
      gap: 16px;

      > a {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.6);
        backdrop-filter: blur(10px);
        transition: all 0.3s ease;
        border: 1px solid rgba(255, 255, 255, 0.3);
        
        &:hover {
          transform: translateY(-4px) scale(1.05);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
          background: rgba(255, 255, 255, 0.8);
          border-color: rgba(255, 255, 255, 0.5);
        }
      }

      img {
        width: 28px;
        height: 28px;
        transition: transform 0.3s ease;
      }
      
      > a:hover img {
        transform: scale(1.1);
      }
    }
  }
}
</style>