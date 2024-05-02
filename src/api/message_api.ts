import type {baseResponse, listDataType, paramsType} from "@/api/index";
import {useAxios} from "@/api/index";

export interface messageParams extends paramsType {
    nick_name?: string
}

export interface messageType {
    avatar: string
    count: number
    nick_name: string
    user_id: number
    user_name: string
}

export interface messageRecordType {
    id: number
    content: string
    created_at: string
    message_count: number
    rev_user_avatar: string
    rev_user_id: number
    rev_user_nick_name: string
    send_user_avatar: string
    send_user_id: number
    send_user_nick_name: string
    isMe?: boolean // 手动加上的
}

export function messageUserListApi(params?: messageParams): Promise<baseResponse<messageType[]>> {
    return useAxios.get("/api/user_message", {params: params})
}

export function messageUserListByUserApi(user_id: number): Promise<baseResponse<messageType[]>> {
    return useAxios.get("/api/message/user", {params: {user_id}})
}


export function messageUserRecordApi(send_user_id: number, rev_user_id: number): Promise<baseResponse<messageRecordType[]>> {
    return useAxios.get("/api/message/record/user", {params: {send_user_id, rev_user_id}})
}

// 我的消息列表
export function messageUserListByMeApi(): Promise<baseResponse<messageType[]>> {
    return useAxios.get("/api/message/me",)
}

export interface userRecordRequestType extends paramsType{
    user_id: number
}

// 我与某个用户的聊天列表
export function messageUserMeRecordApi(params: userRecordRequestType): Promise<baseResponse<messageRecordType[]>> {
    return useAxios.get("/api/message/record/me", {params})
}

export interface messagePublishType{
    content: string
    rev_user_id: number
}
export function messagePublishApi(data: messagePublishType):Promise<baseResponse<string>>{
    return  useAxios.post("/api/message", data)
}

export function messageRemoveApi(id_list: number[]): Promise<baseResponse<string>> {
    return useAxios.delete("/api/message", {data: {id_list}})
}
