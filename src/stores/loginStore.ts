import { defineStore } from "pinia"
import { postLogin } from "../api/login"

export const useLoginStore = defineStore('login', {
    state: (): { access_token: string } => ({
        access_token: ''
    }),
    actions: {
        async apiPostLogin(username: string, password:string) {
            try {
                const res = await postLogin({
                    username: username,
                    password: password
                })
                console.log(res.data)
                this.access_token = res.data.access_token
                localStorage.setItem('access_token', res.data.access_token)

            } catch (error) {
                throw error
            }
        },
        setToken(token: string) {
            this.access_token = token
            localStorage.setItem('access_token', token)
        },
        loadToken() {
            this.access_token = localStorage.getItem('access_token') || ''
        },
        clearToken() {
            this.access_token = ''
            localStorage.removeItem('access_token')
        }
    }
})