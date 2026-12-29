import { defineStore } from "pinia"
import { postModifyData, postExportData, postGetPriceTable, postDeleteReport } from "../api/log"
import { PART_LIST } from "../constants/parts"


export const useResultStore = defineStore('result', {
    state: (): { data: any[], case_name: string, data_version: string, partList: string[], editTimes: number[] } => ({
        data: [],
        case_name: '',
        data_version: '',
        partList: PART_LIST,
        editTimes: Array(PART_LIST.length).fill(0)
    }),
    actions: {
        async apiPostGetPriceTable(case_name: string, version: number) {
            this.data = []
            try {
                const response = await postGetPriceTable({
                    case_name: case_name,
                    version: version
                })
                const rawData = response.data.data

                // 轉成排序後的陣列 [[key, value], ...]
                const sorted = Object.entries(rawData).sort(
                    ([keyA], [keyB]) => Number(keyA) - Number(keyB)
                )

                this.data = sorted // 賦值成陣列
                this.case_name = response.data.case_name
                this.data_version = response.data.data_version as string
                console.log(this.data)
            } catch (error) {
                console.error(error)
            }
        },
        async apiPostExportData() {
            try {
                await postExportData({
                    case_name: this.case_name,
                    version: Number(this.data_version)
                }).then((res) => {

                    const link = document.createElement('a')
                    link.href = res.data
    
                    // 可選：指定下載後的檔案名稱
                    if (this.case_name) {
                        link.download = this.case_name
                    }
    
                    // 防止在新分頁開啟（特別是跨域 URL）
                    link.target = '_blank'
    
                    // 模擬點擊
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                })
            } catch(error) {
                console.error(error)
            }
        },
        async apiPostModifyData(note: string, data: {
            case_name: string,
            data_version: number,
            data: Record<string, Record<string, (string | number)[]>>
        }) {
            try {
                const response = await postModifyData({
                    case_name: this.case_name,
                    data_version: data.data_version,
                    note: note
                }, data)
                const rawData = response.data.data

                // 轉成排序後的陣列 [[key, value], ...]
                const sorted = Object.entries(rawData).sort(
                    ([keyA], [keyB]) => Number(keyA) - Number(keyB)
                )

                this.data = sorted // 賦值成陣列
                this.case_name = response.data.case_name
                this.data_version = response.data.data_version as string
                console.log(this.data)
            } catch (error) {
                throw error
            }
        },
        async apiPostDeleteReport(
            case_name: string,
            version: number,
            start_date?: string,
            end_date?: string,
            rank?: number,
            search_word?: string
        ) {
            try {
                const payload: any = {
                    case_name,
                    version
                };

                if (start_date) payload.start_date = start_date;
                if (end_date) payload.end_date = end_date;
                if (rank !== undefined) payload.rank = rank;
                if (search_word) payload.search_word = search_word;
                const response = await postDeleteReport(payload)
                return response.data
            } catch (error) {
                throw error
            }
        },
        reset() {
            this.data = [];
            this.data_version = '';
            this.case_name = '';
        },
        editTimesSet(index: number, value: number) {
            this.editTimes.splice(index, 1, value)
        },
        editTimesReset() {
            this.editTimes.fill(0)
        }
    }
})