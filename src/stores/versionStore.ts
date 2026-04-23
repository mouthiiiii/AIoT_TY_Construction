import { defineStore } from "pinia"
import type { VersionItem } from "../type/version"
import { postListDataVersions } from "../api/log"

export const useVersionStore = defineStore('version', {
    state: (): { list: VersionItem[], active: string } => ({
        list: [],
        active: '1'
    }),
    actions: {
        async apiPostListDataVersions(case_name: string) {
            try {
                const response = await postListDataVersions({
                    case_name: case_name
                })
                this.list = []
                this.list = response.data

            } catch (error) {
                console.error(error)
            }
        },
        activeChange(version: string) {
            this.active = version
        }
    }
})