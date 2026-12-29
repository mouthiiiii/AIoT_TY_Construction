<script lang="ts" setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue';
import { useRouter } from 'vue-router'
import { useLoginStore } from '../stores/loginStore';
import { useToastStore } from '../stores/toastStore';
import logoWhite from '../assets/logo-white.svg'
import logoBlue from '../assets/logo-blue.svg'
import loginBg from '../assets/login-bg.svg'

const router = useRouter()
const loginStore = useLoginStore()
const toastStore = useToastStore()

const username = ref<string>('')
const password = ref<string>('')
const passwordStatus = ref(true)

const togglePasswordStatus = () => {
    passwordStatus.value = !passwordStatus.value
}

const login = async () => {
    loginStore.apiPostLogin(username.value, password.value).then(() => {
        router.push('/Log')
    }).catch((error) => {
        console.error(error)
        toastStore.update({
            text: '帳號密碼輸入錯誤',
            status: 'error',
            life: 10000
        })
    })
}

</script>
<template>
    <div class="login">
        <div class="bg-wrapper">
            <div class="bg-top">
                <img class="top-logo" :src="logoWhite" alt="">
                <div class="top-name">智慧建築工程<br>估價系統</div>
            </div>
            <div class="login-scribe">登入</div>
            <div class="bg-bottom">
                <img :src="loginBg" alt="">
                <div class="mask"></div>
                <div class="copyright">作品展示版，畫面資料皆為虛構</div>
            </div>
        </div>
        <div class="form-wrapper">
            <div class="form">
                <div class="form-header">
                    <div class="title">歡迎進入</div>
                    <img class="header-logo" :src="logoBlue" alt="">
                    <div class="system-name">智慧建築工程估價系統</div>
                </div>
                <div class="note">請登入您的帳號</div>
                <div class="fill_in-wrapper">
                    <div class="fill-in">
                        <label for="account">帳號</label>
                        <input class="input" type="text" name="account" placeholder="請輸入您的帳號" @keydown.enter="login" v-model="username">
                    </div>
                    <div class="fill-in">
                        <label for="password">密碼</label>
                        <div class="password-input">
                            <input :type="passwordStatus?'password':'text'" name="password" placeholder="請輸入您的密碼" @keydown.enter="login" v-model="password">
                            <button type="button" @click="togglePasswordStatus">
                                <Icon :icon="passwordStatus?'heroicons-outline:eye-off':'heroicons-outline:eye'" width="20" height="20" color="var(--brand-05)" />
                            </button>
                        </div>
                    </div>
                </div>
                <button class="login-btn" type="button" @click="login">登入</button>
            </div>
        </div>
    </div>
</template>
<style lang="scss" scoped>
.login {
    width: 100vw;
    height: 100vh;
    overflow: hidden;
    background: var(--neutral-00);
    display: grid;
    grid-template-columns: 1fr 840px;
    .bg-wrapper {
        display: grid;
        grid-template-columns: 1fr;
        grid-template-rows: 300px 94px 1fr;
        .bg-top {
            background: var(--brand-05);
            border-radius: 0 0 50px 0;
            min-width: 523px;
            display: flex;
            justify-content: center;
            align-items: center;
            .top-logo {
                width: 110px;
                height: 110px;
                margin-right: 28px;
            }
            .top-name {
                font-family: Noto Sans TC;
                font-size: 40px;
                font-weight: 700;
                line-height: 1.35;
                white-space: nowrap;
                color: var(--neutral-00);
            }
        }
        .bg-bottom {
            position: relative;
            border-radius: 0 50px 0 0;
            overflow: hidden;
            img {
                position: absolute;
                bottom: 1;
                min-width: 100%;
                min-height: 100%;
            }
            .mask {
                position: absolute;
                z-index: 2;
                width: 100%;
                height: 100%;
                background: linear-gradient(to top, #0084D199 0%, #0084D100 100%);
            }
            .copyright {
                position: absolute;
                bottom: 21px;
                width: 100%;
                text-align: center;
                z-index: 3;
                color: var(--neutral-00);
                font-family: Noto Sans TC;
                font-size: 12px;
                font-weight: 400;
            }
        }
        .login-scribe {
            margin-right: 73px;
            font-family: Noto Sans TC;
            font-size: 30px;
            font-weight: 400;
            color: var(--neutral-05);
            display: flex;
            align-items: center;
            justify-content: end;
        }
    }
    .form-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        .form {

            .form-header {
                display: flex;
                align-items: center;
                font-family: Noto Sans TC;
                font-size: 36px;
                font-weight: 400;
                color: var(--neutral-04);
                margin-bottom: 16px;
                .title {
                    margin-right: 24px;
                    white-space: nowrap;
                }
                .header-logo {
                    width: 36px;
                    height: 36px;
                    margin-right: 10px;
                }
                .system-name {
                    font-size: 22px;
                    font-weight: 500;
                    color: var(--brand-05);
                    white-space: nowrap;
                }
            }
            .note {
                font-family: Noto Sans TC;
                font-size: 18px;
                font-weight: 400;
                color: var(--neutral-03);
                margin-bottom: 80px;
            }
            .fill_in-wrapper {
                display: grid;
                grid-template-columns: 1fr;
                grid-template-rows: 1fr 1fr;
                row-gap: 48px;
                margin-bottom: 80px;
                .fill-in {
                    label {
                        display: block;
                        font-family: Noto Sans TC;
                        font-size: 22px;
                        font-weight: 500;
                        color: var(--neutral-04);
                        margin-bottom: 16px;
                    }
                    .input {
                        border: 1px solid var(--neutral-02);
                        background: var(--neutral-00);
                        width: 100%;
                        padding: 6px 16px;
                        box-sizing: border-box;
                        border-radius: 10px;
                        font-family: Noto Sans TC;
                        font-size: 18px;
                        font-weight: 400;
                        &::placeholder {
                            font-family: Noto Sans TC;
                            font-size: 18px;
                            font-weight: 400;
                            color: var(--neutral-02);
                        }
                        
                    }
                    .password-input {
                        border: 1px solid var(--neutral-02);
                        background: var(--neutral-00);
                        width: 100%;
                        padding: 5px 16px;
                        box-sizing: border-box;
                        border-radius: 10px;
                        display: grid;
                        grid-template-columns: 1fr 20px;
                        column-gap: 10px;
                        input {
                            font-family: Noto Sans TC;
                            font-size: 18px;
                            font-weight: 400;
                            border: none;
                            background: transparent;
                            color: inherit;
                            min-width: 0;

                            &::placeholder {
                                font-family: Noto Sans TC;
                                font-size: 18px;
                                font-weight: 400;
                                color: var(--neutral-02);
                            }

                        }
                        button {
                            display: flex;
                            justify-content: center;
                            align-items: center;
                            padding: 0;
                        }
                        
                    }
                }
            }
            .login-btn {
                
                width: 100%;
                font-family: Noto Sans TC;
                font-size: 18px;
                font-weight: 400;
                color: var(--neutral-00);
                background: var(--brand-05);
                border-radius: 10px;
                padding: 10px 8px;
            }
        }
    }
}
</style>