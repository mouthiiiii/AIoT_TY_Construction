import { defineStore } from "pinia"
import type { ToastItem } from "../type/toast"

export const useToastStore = defineStore('toast', {
    state: (): { list: ToastItem } => ({
        list: {
            text: '',
            status: '',
            life: 0
        }
    }),
    actions: {
        update(newList: ToastItem) {
            this.list = newList
        },
        clear() {
            this.list = {
                text: '',
                status: '',
                life: 0
            }
        }
    }
})