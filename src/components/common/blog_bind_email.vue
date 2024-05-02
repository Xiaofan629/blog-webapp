<template>
  <div>
    <a-modal title="绑定邮箱" :visible="props.visible" body-class="blog_bind_email_modal_body" @cancel="close">
      <a-steps v-model:current="step" type="navigation">
        <a-step>输入邮箱</a-step>
        <a-step>输入验证码</a-step>
      </a-steps>
      <a-form ref="formRef" :model="form">
        <a-form-item v-if="step === 1" field="email" label="邮箱"
                     :rules="[{required:true,message:'请输邮箱'}, {type: 'email', message: '邮箱格式错误'}]"
                     :validate-trigger="['blur']">
          <a-input v-model="form.email" placeholder="邮箱"></a-input>
        </a-form-item>
        <a-form-item v-if="step === 2" field="code" label="验证码"
                     :rules="[{required:true,message:'请输验证码'}]"
                     :validate-trigger="['blur']">
          <a-input v-model="form.code" placeholder="验证码"></a-input>
          <template #extra>请输入发送到你邮箱的验证码</template>
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button @click="close">取消</a-button>
        <a-button type="primary" v-if="step===1" @click="next">下一步</a-button>
        <a-button type="primary" v-if="step===2" @click="bindEmail">绑定邮箱</a-button>
      </template>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import {reactive, ref} from "vue";
import type {userBindEmailType} from "@/api/user_api";
import {Message} from "@arco-design/web-vue";
import {useStore} from "@/stores";
import router from "@/router";
import {userBindEmailApi} from "@/api/user_api";


const store = useStore()

interface Props {
  visible: boolean
}

const step = ref<number>(1)

const props = defineProps<Props>()
const emits = defineEmits(["update:visible"])

const defaultBindEmail = {
  code: undefined,
  email: "",
  password: "",
}
const form = reactive<userBindEmailType>({
  code: undefined,
  email: "",
  password: "",
})
const formRef = ref()

function close() {
  emits("update:visible", false)
  // formRef.value.resetFields(["email", "code", "password"])
  formRef.value.clearValidate(["email", "code", "password"])
  Object.assign(form, defaultBindEmail)
  form.code = undefined
  step.value = 1
}

async function next() {
  let val = await formRef.value.validateField(["email"])
  if (val) return
  let res = await userBindEmailApi(form)
  Message.success("验证码发送成功，请查收")
  step.value += 1
}

async function bindEmail() {
  let val = await formRef.value.validateField(["code"])
  if (val) return
  let res = await userBindEmailApi(form)
  Message.success("绑定成功")
  emits("update:visible", false)
}

</script>

<style lang="scss">
.blog_bind_email_modal_body {
  .arco-form {
    margin-top: 20px;
  }
}
</style>