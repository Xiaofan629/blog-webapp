import type {baseResponse, paramsType} from "@/api/index";
import type {optionType} from "@/types";
import {useAxios} from "@/api/index";

export function roleOptionApi(params?:paramsType):Promise<baseResponse<optionType[]>>{
    return useAxios.get("/api/role_option", {params})
}