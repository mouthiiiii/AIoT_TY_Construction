import axios from 'axios'
import type {
    ModifyData,
    ListRecords,
    ListDataVersions,
    PriceTableTarget
} from '../type/apiLog'
import { useLoginStore } from '../stores/loginStore'

const loginStore = useLoginStore()

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_BUILD + 'estimate/',
    headers: {
        Authorization: `Bearer ${loginStore.access_token}`
    }
})

export const postModifyData = (params: ModifyData, body: {}) => {
    return apiClient.post('modify_data', body, { params })
}

export const postGetPriceTable = (params: PriceTableTarget) => {
    return apiClient.post('get_price_table', null, { params })
}

export const postGetBasicInfo = (params: ListDataVersions) => {
    return apiClient.post('get_basic_info', null, { params })
}

export const postListRecords = async (params: ListRecords) => {
    return apiClient.post('list_records', null, { params })
}

export const postListDataVersions = (params: ListDataVersions) => {
    return apiClient.post('list_data_versions', null, { params })
}

export const postExportData = (params: PriceTableTarget) => {
    return apiClient.post('export_data', null, { params })
}

export const postDeleteReport = (params: {

    case_name: string,
    version: number,
    start_date?: string,
    end_date?: string,
    rank?: number,
    search_word?: string

}) => {
    return apiClient.post('delete_report', null, { params })
}