import type {baseResponse, listDataType} from "@/api/index";
import type {optionType} from "@/types";
import {cacheRequest, useAxios} from "@/api/index";

// export function tagOptionsApi(): Promise<baseResponse<optionType[]>> {
//     return useAxios.get("/api/tag_names")
// }


export const tagOptionsApi: () => Promise<baseResponse<optionType[]>> = cacheRequest(() => useAxios.get("/api/article/tag_option"))

export interface tagType{
    tag: string
    count: number
}

export function tagArticleListApi():Promise<baseResponse<tagType[]>>{
    return useAxios.get("/api/article/tag")
}