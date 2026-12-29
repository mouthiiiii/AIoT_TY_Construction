<script lang="ts" setup>
import { onMounted, ref, watch } from 'vue';
import type { Ref } from 'vue';
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue';
import { postListRecords } from '../../api/log.ts'
import type { RenderListRecords } from '../../type/apiLog.ts';
import DateSelect from '../../components/DateSelect.vue';
import { useResultStore } from '../../stores/resultStore.ts';
import { useVersionStore } from '../../stores/versionStore.ts';
import { useEvaluateStore } from '../../stores/evaluateStore.ts';
import { useToastStore } from '../../stores/toastStore.ts';

const router = useRouter()

const resultStore = useResultStore()
const versionStore = useVersionStore()
const evaluateStore = useEvaluateStore()
const toastStore = useToastStore()

const actionRefs = ref<HTMLDivElement[]>([])

const list = ref<RenderListRecords[]>([])

const filterText = ref<string>('')
const filterStartDate = ref<string>('')
const filterEndDate = ref<string>('')

const isDeleteLoading = ref<boolean>(false)
const isListLoading = ref<boolean>(false)
const sort = ref<number>(-1)

const activeAction = ref<number | null>(null)

const apiPostListRecords = async (start_date:string, end_date:string) => {
    isListLoading.value = true
    list.value = []
    try {
        const fitler: any = {
            start_date: start_date,
            end_date: end_date,
            rank: sort.value
        }
        if(filterText.value) fitler.search_word = filterText.value
        const response = await postListRecords(fitler)
        list.value = response.data
        list.value.forEach(e => {
            e.add_time = e.add_time.split('T')[0]
        })
        isListLoading.value = false
    } catch (error) {
        console.error(error)
    }
}

const emitChangeTimeRange = (startDate: Ref<string>, endDate: Ref<string>) => {
    console.log(startDate.value, endDate.value)
    apiPostListRecords(startDate.value, endDate.value)
    filterStartDate.value = startDate.value
    filterEndDate.value = endDate.value
}

const handleSort = () => {
    sort.value = sort.value === 1 ? -1:1
    apiPostListRecords(filterStartDate.value, filterEndDate.value)
}

const handleViewDetails = (item: any) => {
    resultStore.apiPostGetPriceTable(item.case_name, 1)
    versionStore.apiPostListDataVersions(item.case_name)
    evaluateStore.getInfo(item.case_name)
    router.push({
        path: '/Log/Detail',
        query: {
            case_name: item.case_name
        }
    })
}

const filterClear = () => {
    filterText.value = ''
}

const goTo = (path: string) => {
    router.push({
        path: path
    })
}

const actionOpen = (index: number) => {
    activeAction.value = activeAction.value === index?null:index
}

const removeCase = (case_name: string) => {
    activeAction.value = null
    isDeleteLoading.value = true
    resultStore.apiPostDeleteReport(case_name, 0, filterStartDate.value, filterEndDate.value, sort.value, filterText.value)
    .then((res) => {
        list.value = res
        list.value.forEach(e => {
            e.add_time = e.add_time.split('T')[0]
        })
        isDeleteLoading.value = false

        toastStore.update({
            text: `建案代號：${case_name} 移除成功`,
            status: 'success',
            life: 10000
        })
    })
    .catch((err) => {
        console.error(err)
        toastStore.update({
            text: '刪除失敗',
            status: 'error',
            life: 10000
        })
    })
}

onMounted(() => {
})

watch(filterText, () => {
    apiPostListRecords(filterStartDate.value, filterEndDate.value)
})
</script>
<template>
    <div class="list">
        <div class="section-loading" v-if="isDeleteLoading">
            <div class="loading-item"></div>
        </div>
        <div class="header">
            <div class="nav-main">
                <div class="title">預估紀錄</div>
                <div class="filter-wrapper">
                    <div class="filter-text">
                        <Icon class="icon-search" icon="meteor-icons:search" width="20" height="20" />
                        <input type="text" placeholder="提示搜尋內容" v-model="filterText">
                        <button class="icon-close" type="button" @click="filterClear">
                            <Icon icon="mingcute:close-fill" width="20" height="20" color="var(--brand-05)" />
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="nav-minor">
                <DateSelect class="date-select" @changeTimeRange="emitChangeTimeRange" />
            </div>

        </div>
        <div class="main">
            <div class="data-table">
                <ul class="table-head">
                    <li>
                        <button type="button" @click="handleSort">
                            分析日期
                            <Icon class="icon" :icon="sort === -1?'fluent:arrow-sort-down-lines-20-filled':'fluent:arrow-sort-up-lines-20-filled'" width="20" height="20" />
                        </button>
                    </li>
                    <li>建案代號</li>
                    <li>用途</li>
                    <li>結構系統</li>
                    <li>基地位置</li>
                    <li>數據查看</li>
                </ul>
                <ul class="list-wrapper" v-if="list.length">
                    <li class="list-items" v-for="(item, index) in list">
                        <div class="item">{{ item.add_time }}</div>
                        <div class="item">{{ item.case_name }}</div>
                        <div class="item">{{ item.usage }}</div>
                        <div class="item">{{ item.structures }}</div>
                        <div class="item">{{ item.address }}</div>
                        <button class="btn-detail" type="button" @click="handleViewDetails(item)">more info.</button>
                        <div class="action" ref="actionRefs">
                            <button type="button" @click="actionOpen(index)">
                                <Icon icon="akar-icons:more-horizontal" color="var(--brand-05)" />
                            </button>
                            <ul class="action-wrapper" v-if="activeAction === index">
                                <li class="action-items">
                                    <button type="button" @click="removeCase(item.case_name)">刪除</button>
                                </li>
                            </ul>
                        </div>
                    </li>
                </ul>
                <div class="empty" v-else>
                    <div class="no-data" v-if="!isListLoading && !filterText">
                        <Icon icon="el:inbox-box" width="80" height="80" />
                        <div>目前尚無資料，試試前往數據評估頁面開始創建吧！</div>
                        <button class="primary-btn" type="button" @click="goTo('/Evaluate')">創建資料</button>

                    </div>
                    <div class="search-nothing" v-if="!isListLoading && filterText">
                        <div class="symbol">
                            <Icon class="icon" icon="qlementine-icons:empty-slot-16" width="56" height="56" />
                            <Icon class="icon" icon="ic:round-search" width="64" height="64" />
                        </div>
                        <div>找不到符合的結果</div>
                    </div>
                    <div class="loading" v-if="isListLoading"></div>
                </div>
            </div>
        </div>
    </div>
</template>
<style lang="scss" scoped>
.list {
    padding: 48px;
    position: relative;
    .section-loading {
        position: absolute;
        z-index: 50;
        top: 0;
        left: 0;
        background: var(--neutral-02);
        opacity: 0.5;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        .loading-item {
            width: 32px;
            height: 32px;
            border: 3px solid #8A8A8AA8;
            border-right: 3px solid transparent;
            border-radius: 50%;
            animation: rotate 1s infinite linear;
        }
        @keyframes rotate {
            0% {
                rotate: 0deg;
            } 100% {
                rotate: 360deg;
            }
        }
    }
    .header {
        display: flex;
        justify-content: space-between;
        .nav-main {
            display: flex;
            align-items: center;
            .title {
                font-family: Noto Sans TC;
                font-size: 22px;
                font-weight: 500;
                color: #383A47;
            }
            .filter-wrapper {
                margin-left: 24px;
                .filter-text {
                    display: flex;
                    align-items: center;
                    border: 1px solid #D3D5E0;
                    border-radius: 10px;
                    height: 40px;
                    background: var(--neutral-00);
                    padding-left: 16px;
                    padding-right: 16px;
                    .icon-search {
                        margin-right: 10px;
                    }
                    .icon-close {
                        margin-left: 4px;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                    }
                    input {
                        font-family: Noto Sans TC;
                        font-size: 18px;
                        font-weight: 400;
                        color: #383A47;
                        border: none;
                        width: 164px;
                        &::placeholder {
                            color: #D3D5E0;
                        }
                    }
                }
            }
        }
        .nav-minor {
            .date-select {
                width: 300px;
            }
        }
    }
    .main {
        margin-top: 24px;
        height: calc(100% - 66px);
        .data-table {
            height: 100%;
            background: var(--neutral-00);
            border-radius: 10px;
            .table-head {
                display: grid;
                align-items: center;
                grid-template-columns: 150px 120px 150px 120px 1fr 150px 60px;
                height: 50px;
                padding-left: 20px;
                padding-right: 20px;
                font-family: Noto Sans TC;
                font-size: 18px;
                font-weight: 400;
                color: #383A47;
                background: var(--brand-01);
                border-radius: 10px 10px 0 0;
                li {
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    button {
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        .icon {
                            margin-left: 8px;
                        }
                    }
                }
            }
            .list-wrapper {
                max-height: calc(100vh - 290px);
                overflow: auto;
                
                margin-right: 12px;
                .list-items {
                    display: grid;
                    align-items: center;
                    grid-template-columns: 150px 120px 150px 120px 1fr 150px 60px;
                    height: 50px;
                    padding-left: 20px;
                    padding-right: 0px;
                    font-family: Noto Sans TC;
                    font-size: 18px;
                    font-weight: 400;
                    color: #383A47;
                    .item {
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                    }
                    

                    .btn-detail {
                        padding: 0;
                        margin: 0;
                        width: 100%;
                        height: 100%;
                        text-align: start;
                        color: var(--brand-05);
                    }
                    .action {
                        display: flex;
                        position: relative;
                        .action-wrapper {
                            position: absolute;
                            top: 20px;
                            right: 50px;
                            padding: 8px 16px;
                            background: #FFF;
                            box-shadow: 0px 0px 5px 3px rgba(0, 0, 0, 0.05);
                            border-radius: var(--radius-card);
                            .action-items {
                                white-space: nowrap;
                                button {
                                    font-family: Noto Sans TC;
                                    font-size: 18px;
                                    font-weight: 400;
                                    color: var(--neutral-05);
                                }
                            }
                        }
                    }
                }
            }
            .empty {
                width: 100%;
                height: 100%;
                display: flex;
                justify-content: center;
                align-items: center;
                color: var(--neutral-02);
                font-family: Noto Sans TC;
                font-size: 18px;
                .no-data {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    .primary-btn {
                        padding: 0 30px;
                        height: 40px;
                        background: var(--brand-05);
                        color: var(--neutral-00);
                        border-radius: var(--radius-btn);
                        margin-top: 16px;
                    }
                }
                .search-nothing {
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    .symbol {
                        position: relative;
                        width: 80px;
                        height: 80px;
                        .icon {
                            position: absolute;
                            &:first-of-type {
                                top: 0;
                                left: 0;
                            }
                            &:last-of-type {
                                bottom: 0;
                                right: 0;
                            }
                        }
                    }
                }
                .loading {
                    width: 32px;
                    height: 32px;
                    border: 3px solid #8A8A8AA8;
                    border-right: 3px solid transparent;
                    border-radius: 50%;
                    animation: rotate 1s infinite linear;
                    @keyframes rotate {
                        0% {
                            rotate: 0deg;
                        } 100% {
                            rotate: 360deg;
                        }
                    }
                }
            }
        }
    }
}
</style>