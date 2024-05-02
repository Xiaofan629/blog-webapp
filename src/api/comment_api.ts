import type {baseResponse, listDataType, paramsType} from "@/api/index";
import {useAxios} from "@/api/index";

export interface commentArticleType {
    title: string
    id: string
    count: number
}

export function commentArticleListApi(params: paramsType): Promise<baseResponse<commentArticleType[]>> {
    return useAxios.get("/api/comment/article", {params})
}

export interface commentUserType {
    addr: string
    avatar: string
    ip: string
    nick_name: string
}


export interface commentType {
    article_id: string
    comment_count: number
    content: string
    created_at: string
    digg_count: number
    id: number
    parent_comment_id: number | null // 父评论id
    user: commentUserType
    sub_comments: commentType[]
    user_id: number

    applyContent: string // 人为加上的
    isApply: boolean // 是否显示回复的那个组件
}


export function commentListApi(id: string, params: paramsType): Promise<baseResponse<commentType[]>> {
    return useAxios.get("/api/comment/" + id, {params})
}

export function commentDeleteApi(id: number): Promise<baseResponse<string>> {
    return useAxios.delete("/api/comment/" + id.toString())
}


export interface commentAddType {
    article_id: string
    content: string
    parent_comment_id?: number
}

export function commentCreateApi(data: commentAddType): Promise<baseResponse<string>> {
    return useAxios.post("/api/comment", data)
}


export function commentDiggApi(id: number): Promise<baseResponse<string>> {
    return useAxios.post("/api/comment/digg/" + id.toString())
}