import type {baseResponse, listDataType, paramsType} from "@/api/index";
import {useAxios} from "@/api/index";

export interface logRequest extends paramsType {
    level?: number  // 1 2 3 info  warn error
    addr?: string
    date?: string
    user_name?: string
}

export type logLevel = "info" | "warning" | "error"

export interface logType {
    readonly id: number
    created_at: string
    updated_at: string
    ip: string
    addr: string
    level: logLevel // 日志的等级
    content: string
    user_name: string
}

export function logListApi(params: logRequest): Promise<baseResponse<logType[]>> {
    return useAxios.get("/api/log", {params: params})
}

export function logReadApi(id: number): Promise<baseResponse<string>> {
    return useAxios.get("/api/log/read", {params: {id: id}})
}