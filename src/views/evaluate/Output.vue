<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useEvaluateStore } from '../../stores/evaluateStore';
import { useToastStore } from '../../stores/toastStore';
import { useVersionStore } from '../../stores/versionStore';
import InfoCard from '../../components/InfoCard.vue';
import Dialog from '../../components/Dialog.vue'

import loading from '../../assets/loading.gif'

const router = useRouter()
const evaluateStore = useEvaluateStore()
const toastStore = useToastStore()
const versionStore = useVersionStore()

const cardRef = ref<HTMLDivElement | null>(null)
const dialogOpen = ref<boolean>(false)
const progress = ref<number>(0)
const progressBar = computed(() => {
    return progress.value * 100 / 125
})


const emitsDialogClose = () => {
    dialogOpen.value = false
}

const edit = () => {
    router.push('/Evaluate')
}

let backwards: ReturnType<typeof setInterval> | undefined
const send = () => {
    dialogOpen.value = true
    evaluateStore.upload()
    .then (() => {
        progress.value = 125
        setTimeout(() => {
            versionStore.apiPostListDataVersions(evaluateStore.data.projectCode)
            router.push('/Log/Detail')
            toastStore.update({
                text: '上傳成功',
                status: 'success',
                life: 10000
            })
        }, 500);
    })
    .catch ((error) => {
        if (backwards !== undefined) {
            clearInterval(backwards)
        }
        dialogOpen.value = false;
        progress.value = 0;
        if (error.detail === "case_name already existing") {
            toastStore.update({
                text: '已有建案代號',
                status: 'error',
                life: 10000
            })
        } else if (error.detail === 'No match cases with the input info') {
            toastStore.update({
                text: 'No match cases with the input info',
                status: 'error',
                life: 10000
            })
        } else {
            toastStore.update({
                text: 'Server Error',
                status: 'error',
                life: 10000
            })
        }
    })
    backwards = setInterval(() => {
        if(progress.value < 100) {
            progress.value++
        } else {            
            if (backwards !== undefined) {
                clearInterval(backwards)
            }
        }
    }, 100)
}

const handleScroll = (event: Event) => {
  const el = event.target as HTMLDivElement
  console.log('scrollTop:', el.scrollTop)
}

onMounted(() => {
    cardRef.value?.addEventListener('scroll', handleScroll)
    toastStore.update({
        text: '請確認資料正確，送出後無法更改',
        status: 'info',
        life: 10000
    })
})
</script>
<template>
    <div class="data-confirmation">
        <Dialog @close="emitsDialogClose" v-if="dialogOpen">
            <template #content>
                <div class="dialog-content">
                    <img class="dialog-loading" :src="loading" alt="">
                    <div class="progress">
                        <div class="progress-info">造價預估中請稍後</div>
                        <div class="progress-value">{{ progress }}/125</div>
                    </div>
                    <div class="progress-bar-wrapper">
                        <div class="progress-bar" :style="{
                            width: progressBar + '%'
                        }"></div>
                    </div>
                </div>
            </template>
        </Dialog>
        <div class="header">
            <div class="title">資料確認</div>
        </div>
        <div class="main">
            <InfoCard height="calc(100vh - 376px)" />
        </div>
        <div class="footer">
            <button class="secondary-btn" type="button" @click="edit">修改資料</button>
            <button class="primary-btn" type="button" @click="send">確定送出</button>
        </div>
    </div>
</template>
<style lang="scss" scoped>
.data-confirmation {
    width: 100%;
    height: 100%;
    padding: 48px;
    box-sizing: border-box;
    overflow: auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    .dialog-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        .dialog-loading {
            width: 160px;
        }
        .progress {
            display: flex;
            justify-content: space-between;
            width: 100%;
            padding: 0 20px;
            margin-top: 24px;
            box-sizing: border-box;
        }
        .progress-bar-wrapper {
            width: calc(100% - 40px);
            margin-top: 3px;
            height: 21px;
            border-radius: 5px;
            background: #EFF0F7;
            overflow: hidden;
            .progress-bar {
                background: #37B7F9;
                height: 21px;
                transition: width 0.2s;
            }
        }
    }
    .header {
        display: flex;
        justify-content: center;
        align-items: center;
        height: 40px;
        .title {
            font-family: Noto Sans TC;
            font-size: 22px;
            font-weight: 500;
            color: var(--neutral-05);
        }
    }
    .main {
        width: 780px;
        margin-top: 24px;
        .nav {
            padding: 12px 48px;
            background: var(--brand-05);
            height: 48px;
            box-sizing: border-box;
            box-shadow: 2px 2px 4px -2px rgba(24, 39, 75, 0.12), 4px 4px 4px -2px rgba(24, 39, 75, 0.08);
            position: relative;
            z-index: 2;
            border-radius: 10px 10px 0 0;
            display: grid;
            grid-template-columns: 72px 18px 72px 18px 72px 18px 72px 18px 72px 18px 72px;
            column-gap: 16px;
            li {
                font-family: Noto Sans TC;
                font-size: 18px;
                font-weight: 400;
                color: var(--brand-03);
                &.active {
                    color: var(--neutral-00)
                }
                button {
                    padding: 0;
                }
            }
        }
        .card {
            width: 100%;
            height: 672px;
            box-sizing: border-box;
            background: var(--neutral-00);
            border-radius: 0 0 10px 10px;
            overflow: auto;
            .part-wrapper {
                .part-title {
                    font-family: Noto Sans TC;
                    font-size: 20px;
                    font-weight: 500;
                    color: var(--brand-05);
                    padding: 8px 20px;
                    background: var(--brand-01);
                }
                .info-list {
                    display: grid;
                    grid-template-columns: 1fr;
                    margin-top: 16px;

                    .info-wrapper {
                        display: grid;
                        align-items: center;
                        grid-template-columns: 160px 1fr;
                        padding: 16px 0px;
                        margin: 0 20px;
                        height: 40px;
                        &:not(:last-of-type) {
                            border-bottom: 1px solid var(--neutral-01);
                        }
                        .info-name {
                            font-family: Noto Sans TC;
                            font-size: 18px;
                            font-weight: 400;
                            color: var(--neutral-02);
                        }
                        .info-value {
                            font-family: Noto Sans TC;
                            font-size: 18px;
                            font-weight: 400;
                            color: #383A47;
                            .unit {
                                margin-left: 14px;
                            }
                        }
                    }
                }
            }
        }
    }
    .footer {
        width: 780px;
        margin-top: 24px;
        display: flex;
        justify-content: space-between;
        .secondary-btn {
            border-radius: 10px;
            height: 40px;
            padding-left: 30px;
            padding-right: 30px;
            font-family: Noto Sans TC;
            font-size: 18px;
            font-weight: 400;
            background: var(--brand-02);
            color: var(--brand-05);
            margin-right: 24px;
        }
        .primary-btn {
            border-radius: 10px;
            height: 40px;
            padding-left: 30px;
            padding-right: 30px;
            font-family: Noto Sans TC;
            font-size: 18px;
            font-weight: 400;
            background: var(--brand-05);
            color: var(--neutral-00)
        }
    }
}
</style>