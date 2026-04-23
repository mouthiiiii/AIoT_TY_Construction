import axios from 'axios'
import type { Login } from '../type/apiLogin'

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_BUILD + 'auth/'
})

export const postLogin = (body:Login) => {
    return apiClient.post('login', body)
}

export const postVerifytoken = (headers: { 'access-token': string }) => {
    return axios.create({
        baseURL: import.meta.env.VITE_BUILD + 'auth/',
        headers: headers
    }).post('verifytoken')
}