import axios from 'axios'
import type { EvaluateInput } from '../type/apiInputInfo'
import { useLoginStore } from '../stores/loginStore'

const loginStore = useLoginStore()

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_BUILD + 'estimate/',
    headers: {
        Authorization: `Bearer ${loginStore.access_token}`
    }
})

export const postInputInfo = (body: EvaluateInput) => {
    return apiClient.post('input_info', body)
}