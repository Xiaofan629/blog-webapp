import type {baseResponse, listDataType, paramsType} from "@/api/index";
import {useAxios} from "@/api/index";

export interface chatType {
    addr?: string
    avatar: string
    content: string
    created_at: string
    id?: number
    ip?: string
    is_group?: boolean
    msg_type: number  // 1 系统消息-进入聊天室 2 文本消息  7 系统消息-离开聊天室
    nick_name: string


    isMe: boolean
}


export function chatRecordApi(params: paramsType): Promise<baseResponse<chatType[]>> {
    return useAxios.get("/api/chat_list", {params})
}

export function chatRemoveApi(id_list: number[]): Promise<baseResponse<string>> {
    return useAxios.delete("/api/chat", {data: {id_list}})
}


export interface chatGroupConfigType {
    is_anonymous: boolean
    is_show_time: boolean
    default_limit: number
    welcome_title: string
    is_online_people: boolean
    is_send_image: boolean
    is_send_file: boolean
    is_md: boolean
    content_length: number
}

export interface chatMessageType {
    avatar: string
    content: string
    created_at: string
    msg_type: number
    nick_name: string
    online_count?: number
}