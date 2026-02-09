import type { baseResponse } from "@/api/index";
import { useAxios } from "@/api/index";

export interface friendLinkApplyType {
    name: string
    url: string
    avatar: string
    desc: string
    email: string
}

export function friendLinkApplyApi(data: friendLinkApplyType): Promise<baseResponse<string>> {
    return useAxios.post("/api/friend_link/apply", data)
}
