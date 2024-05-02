import axios from "axios";
import { useStore } from "@/stores";
import { Message } from "@arco-design/web-vue";
import type { optionType } from "@/types";

export const useAxios = axios.create({
    baseURL: ""
})

export interface baseResponse<T> {
    is_success: boolean
    data: T
    error: {
        code: number
        msg: string
        name: string
    }
    paging: {
        page_size: number
        total_size: number
        page: number
    }
}

export interface optionsResponse<T> {
    label: string
    value: T
}

export interface listDataType<T> {
    list: T[]
    total_size: number
}

export interface paramsType {
    page?: number
    limit?: number
    key?: string
    sort?: string
}

useAxios.interceptors.request.use((config) => {
    const store = useStore()
    config.headers["token"] = store.userInfo.token
    return config
})

useAxios.interceptors.response.use((response) => {
    if (response.status !== 200) {
        Message.error(response.statusText)
        return Promise.reject(response.statusText)
    }
    return response.data
}, (error) => {
    let message = ''
    if (error.response) {
        if (error.response.data && error.response.data.error && error.response.data.error.msg) {
            message = error.response.data.error.msg
            Message.error(error.response.data.error.msg);
        } else {
            message = error.response.statusText
            Message.error('服务器遇到问题，请稍后再试。');
        }
    }
    return Promise.reject(message)
})


export function defaultDeleteApi<T extends number | string>(url: string, idList: T[]): Promise<baseResponse<string>> {
    return useAxios.delete(url, {
        data: {
            id_list: idList,
        }
    })
}

export function defaultOptionApi(url: string, params?: paramsType): Promise<baseResponse<optionType[]>> {
    return useAxios.get(url, { params })
}

export function cacheRequest<T>(func: (...args: any) => Promise<T>): () => Promise<T> {
    let lastRequestTime: number = 0 // 存储上次请求的时间戳
    let cacheData: T | null = null // 上次缓存的数据
    let currentRequest: Promise<T> | null = null
    return function () {
        const currentTime = Date.now()
        const timeDiff = currentTime - lastRequestTime

        if (timeDiff < 1000 && cacheData) {
            return Promise.resolve(cacheData)
        }
        // 没有缓存数据，或者时间超过一秒，那就发起新的请求
        if (!currentRequest) {
            currentRequest = func(...arguments).then((res: T) => {
                // 更新之前的数据，和时间
                lastRequestTime = currentTime
                cacheData = res
                currentRequest = null // 重置当前请求
                return res
            })
        }
        return currentRequest
    }
}