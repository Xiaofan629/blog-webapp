import type {baseResponse, listDataType, paramsType} from "@/api/index";
import {useAxios} from "@/api/index";

export interface promotionType {
    created_at: string
    href: string
    id: number
    image: string
    is_show: boolean
    title: string
}

export function promotionListApi(params?: paramsType): Promise<baseResponse<promotionType[]>> {
    return useAxios.get("/api/advert", {
        params: params, headers: {
            "Blog_referer": location.pathname,
        }
    })
}

export interface promotionCreateType {
    href: string
    image: string
    is_show: boolean
    title: string
    id?: number
}

export const defaultPromotionForm = {
    href: "",
    image: "",
    is_show: false,
    title: "",
}

export function promotionCreateApi(data: promotionCreateType): Promise<baseResponse<string>> {
    return useAxios.post("/api/advert", data)
}

export function promotionUpdateApi(id: number, data: promotionCreateType): Promise<baseResponse<string>> {
    return useAxios.put("/api/advert/" + id.toString(), data)
}