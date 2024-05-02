import {defineComponent, h, createApp, ref} from "vue";
import type {Component} from "vue";
import Blog_message_record_modal from "@/components/common/blog_message_record_modal.vue";


const visible = ref<undefined | boolean>(undefined)
const user_idRef = ref<number>(0)
const nick_nameRef = ref<string>("")
const messageRecordRef = ref()

export function showMessageRecord(user_id: number, nick_name: string) {

    if (visible.value === undefined) {
        const component = defineComponent({
            setup() {
                const onClose = () => {
                    visible.value = false
                }


                return {
                    visible,
                    user_idRef,
                    nick_nameRef,
                    onClose
                }
            },
            render() {
                return h(Blog_message_record_modal as Component, {
                    visible: this.visible,
                    user_id: this.user_idRef,
                    nick_name: this.nick_nameRef,
                    onClose: this.onClose,
                    ref: messageRecordRef,
                })
            }
        })

        const app = createApp(component)
        const div = document.createElement("div")
        app.mount(div)
        document.body.appendChild(div)
    }

    if (user_id === user_idRef.value) {
        messageRecordRef.value.getData()
    }
    visible.value = true
    user_idRef.value = user_id
    nick_nameRef.value = nick_name
}