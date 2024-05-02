import {useAxios} from "@/api/index";
import type {paramsType, baseResponse, listDataType} from "@/api/index";

export interface imageType {
    id: number
    path: string
}

export interface menuType {
    abstract: string[]
    abstract_time?: number
    image_time: number
    image: imageType[]
    created_at: string
    id: number
    path: string
    slogan: string
    sort: number
    title: string
}

export function menuListApi(params: paramsType): Promise<baseResponse<menuType[]>> {
    return useAxios.get("/api/menu", {params: params})
}

export interface imageIdSortList {
    image_id: number
    sort: number
}

export interface menuCreateRequest {
    abstract: string[]
    abstract_time: number
    image_time: number
    image_sort_list: imageIdSortList[]
    path: string
    slogan: string
    sort: number
    title: string
}

export function menuCreateApi(data: menuCreateRequest): Promise<baseResponse<string>> {
    return useAxios.post("/api/menu", data)
}

export function menuUpdateApi(id: number, data: menuCreateRequest): Promise<baseResponse<string>> {
    return useAxios.put("/api/menu/" + id.toString(), data)
}

export const defaultMenuForm = {
    abstract: [],
    abstract_time: 7,
    image_time: 7,
    image_sort_list: [],
    path: "",
    slogan: "",
    sort: 1,
    title: "",
    abstract_string: "",
    imageIdList: []
}


export interface menuNameType {
    id: number
    title: string
    path: string
}

export function menuNameListApi():Promise<baseResponse<menuNameType[]>>{
    return useAxios.get("/api/menu")
}

export function menuDetailApi(path: string):Promise<baseResponse<menuType>>{
    return useAxios.get("/api/menu/detail", {params: {path}})
}