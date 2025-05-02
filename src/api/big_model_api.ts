import type {baseResponse, listDataType, optionsResponse, paramsType} from "@/api/index";
import {useAxios} from "@/api/index";
import {cacheRequest} from "@/api/index";
import type {tagType} from "@/api/tag_api";

// 大模型配置
export interface bigModelSettingsType {
    name: string // 当前正在使用的大模型名字
    enable: boolean // 是否启用
    order: number // 菜单序号
    api_key: string // key
    api_secret: string
    title: string // 大模型名称
    prompt: string // 提示词
    slogan: string // 介绍
    help: string
}

// 获取大模型配置
export function bigModelSettingsApi(): Promise<baseResponse<bigModelSettingsType>> {
    return useAxios.get("/api/big_model/setting")
}

// 更新大模型配置
export function bigModelSettingsUpdateApi(data: bigModelSettingsType): Promise<baseResponse<string>> {
    return useAxios.put("/api/big_model/setting", data)
}

// 大模型列表
export interface bigModelUsableType {
    label: string
    value: string
    disable: boolean // 是否不可以选择这个大模型
    api_key: string
    api_secret: string
}

// 获取大模型列表
export function bigModelUsableApi(): Promise<baseResponse<bigModelUsableType[]>> {
    return useAxios.get("/api/big_model/usable")
}


// 会话配置
export interface sessionOptionType {
    chat_scope: number // 对话积分消耗
    session_scope: number // 创建会话积分消耗
    day_scope: number // 每日赠送积分
}


// 获取会话配置
export function sessionOptionApi(): Promise<baseResponse<sessionOptionType>> {
    return useAxios.get("/api/big_model/session_setting")
}

// 更新会话配置
export function sessionOptionUpdateApi(data: sessionOptionType): Promise<baseResponse<string>> {
    return useAxios.put("/api/big_model/session_setting", data)
}


// 自动回复的参数
export interface autoReplyType {
    id: number // 通过id判断是更新还是创建
    created_at?: string
    name: string
    mode: number // 匹配模式  1 精确匹配  2 模糊匹配  3 前缀匹配  4 正则匹配
    rule: string // 匹配规则
    reply_content: string
}

// 自动回复列表
export function autoReplyListApi(params?: paramsType): Promise<baseResponse<autoReplyType[]>> {
    return useAxios.get("/api/big_model/auto_reply", {params})
}

// 更新或创建自动回复
export function autoReplyUpdateApi(data: autoReplyType): Promise<baseResponse<string>> {
    return useAxios.put("/api/big_model/auto_reply", data)
}


// 角色标签类型
export interface bigModelRoleTagType {
    id: number
    created_at?: string
    title: string
    color: string // 颜色  没什么实际用途
    role_count: number // 标签下的角色个数
    sort: number // 序号
}


// 获取角色标签列表
export function bigModelRoleTagListApi(params?: paramsType): Promise<baseResponse<bigModelRoleTagType[]>> {
    return useAxios.get("/api/big_model/tags", {params})
}

// 更新或创建角色标签
export function bigModelRoleTagUpdateApi(data: bigModelRoleTagType): Promise<baseResponse<string>> {
    return useAxios.put("/api/big_model/tags", data)
}


// 角色类型
export interface bigModelRoleType {
    id: number
    created_at: string
    name: string
    enable: boolean // 是否启用角色
    image: string // 角色图标
    image_id: number // 角色图标ID
    abstract: string // 角色简介
    tags: bigModelRoleTagType[]
    scope: number // 角色消耗的积分
    prologue: string // 角色开场白
    prompt: string // 角色限定词
    auto_reply: boolean // 是否启用自动回复
    tag_list: number[] // 标签列表
}

// 获取角色列表
export function bigModelRoleListApi(params?: paramsType): Promise<baseResponse<bigModelRoleType[]>> {
    return useAxios.get("/api/big_model/roles", {params})
}

// 创建角色
export function bigModelRoleCreateApi(data: bigModelRoleType): Promise<baseResponse<string>> {
    return useAxios.post("/api/big_model/roles", data)
}

// 更新角色
export function bigModelRoleUpdateApi(data: bigModelRoleType): Promise<baseResponse<string>> {
    return useAxios.put("/api/big_model/roles", data)
}

// 角色标签options列表
export function bigModelRoleTagOptionsApi(): Promise<baseResponse<optionsResponse<number>[]>> {
    return useAxios.get("/api/big_model/tags/options")
}

// 会话类型
export interface bigModelSessionType {
    id: number
    created_at: string
    user_id: number
    nick_name: string
    session_name: string // 会话名称
    role_name: string // 角色名称
    chat_count: number // 对话个数
    last_content: string // 最后一次对话内容
}

// 会话列表
export function bigModelSessionListApi(params?: paramsType): Promise<baseResponse<bigModelSessionType[]>> {
    return useAxios.get("/api/big_model/session", {params})
}

// 查对话列表的入参
export interface chatListRequestType extends paramsType {
    session_id: number
}

// 对话列表返回的类型
export interface bigModelchatListType {
    id: number
    created_at: string
    user_content: string // 用户发的内容
    user_avatar: string // 用户头像
    bot_content: string // 机器人回复的内容
    reasoning_content: string // 机器人思考的内容
    bot_avatar: string // 角色头像
    status: boolean // 是否回复
}

export interface bigModelChatSSEType {
    bot_content: string // 机器人回复的内容
    reasoning_content: string // 机器人思考的内容
}

// 对话列表
export function bigModelChatListApi(params: chatListRequestType): Promise<baseResponse<bigModelchatListType[]>> {
    return useAxios.get("/api/big_model/chat", {params})
}

// 管理员删除对话
export function bigModelChatDeleteApi(idList: number[]): Promise<baseResponse<string>> {
    return useAxios.delete("/api/big_model/chat", {
        data: {
            id_list: idList
        }
    })
}

// 简单角色信息
export interface roleSingleType {
    id: number
    name: string
    abstract: string
    image: string
}

// 角色广场列表
export interface squareType {
    id: number
    title: string
    role_list: roleSingleType[]
}

// 角色广场列表
export function squareListApi(): Promise<baseResponse<squareType[]>> {
    return useAxios.get("/api/big_model/square")
}

// 用户角色-历史列表
export function roleHistoryListApi(): Promise<baseResponse<roleSingleType[]>> {
    return useAxios.get("/api/big_model/roles_history")
}

// 角色会话类型
export interface roleSessionType {
    id: number
    created_at: string
    name: string // 会话名称
}

// 请求角色会话列表的入参
export interface roleSessionRequest extends paramsType {
    role_id: number
}

export function roleSessionListApi(params: roleSessionRequest): Promise<baseResponse<roleSessionType[]>> {
    return useAxios.get("/api/big_model/role_sessions", {params})
}

// 创建会话
export function sessionCreateApi(role_id: number): Promise<baseResponse<number>> {
    return useAxios.post("/api/big_model/session", {role_id})
}

// 修改会话名称的入参
export interface sessionNameUpdateRequest {
    session_id: number // 会话id
    name: string // 新的会话名称
}

// 修改会话名称
export function sessionNameUpdateApi(data: sessionNameUpdateRequest): Promise<baseResponse<string>> {
    return useAxios.put("/api/big_model/session", data)
}

// 用户删除会话
export function sessionRemoveApi(id: number): Promise<baseResponse<string>> {
    return useAxios.delete("/api/big_model/session/" + id.toString())
}

// 角色详情信息
export interface roleDetailType {
    id: number
    created_at: string
    image: string
    name: string
    abstract: string
    tags: tagType[]
    chat_count: number // 这个角色的对话个数
}

// 角色详情
export function roleDetailApi(id: number): Promise<baseResponse<roleDetailType>> {
    return useAxios.get("/api/big_model/roles/" + id.toString())
}

export interface chatSSEParams{
    token: string
    session_id: number
    content: string
}


export interface userScopeEnableType {
    enable: boolean
    scope: number
}

// 用户是否可以领取大模型的积分
export function bigModelUserScopeEnableApi():Promise<baseResponse<userScopeEnableType>>{
    return useAxios.get("/api/big_model/user_scope_enable")
}
// 用户领取积分
export function bigModelUserScopeApi(status: boolean):Promise<baseResponse<string>>{
    return useAxios.post("/api/big_model/user_scope", {status})
}