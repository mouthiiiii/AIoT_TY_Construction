<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Icon } from '@iconify/vue';
import { onClickOutside } from "@vueuse/core";

import logo from '../assets/logo-white.svg'
import sign_out from '../assets/signOut.svg'

const router = useRouter()

const showSetting = ref<boolean>(false)
const settingAction = ref<HTMLBodyElement | null>(null)

const action = () => {
    showSetting.value = !showSetting.value
}

function signOut () {
  localStorage.removeItem("token")
  router.push('/Login')
}

function closeAction() {
  showSetting.value = false
}

onClickOutside(settingAction, () => closeAction())
</script>
<template>
    <div class="topbar">
        <div class="logo">
            <img :src="logo" alt="">
            <span class="system-name">智慧建築工程估價系統</span>
        </div>
        <div ref="settingAction">
            <button type="button" @click="action">
                <Icon icon="mdi:user-circle-outline" width="36" height="36" />
            </button>
            <div class="setting-modal" :style="{ transform: showSetting ? 'scale(1) translate(0, 0)' : 'scale(0) translate(90px, -67.5px)'}">
            <div class="modal_header">
            <div class="title">展示帳號</div>
            <div class="user">Admin</div>
            </div>
            <ul class="action">
            <li>
                <button type="button" @click="signOut">
                <img :src="sign_out" alt="">
                登出
                </button>
            </li>
            </ul>
        </div>
        </div>
    </div>
</template>
<style lang="scss" scoped>
.topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    height: 80px;
    background: var(--brand-05);
    padding-left: 40px;
    padding-right: 65px;
    box-sizing: border-box;
    color: var(--neutral-00);
    .logo {
        display: flex;
        align-items: center;
        
        img {
            width: 32px;
            height: 32px;
            margin-right: 8px;
        }
        .system-name {
            font-family: Noto Sans TC;
            font-size: 20px;
            font-weight: 500;
        }
    }
    .setting-modal {
    position: absolute;
    z-index: 999;
    margin-left: -120px;
    width: 180px;
    overflow: hidden;
    border-radius: 15px;
    background-color: #FFFFFF;
    // border: 0.5px solid #C4C4C4;
    box-shadow: 0px 0px 5px 0px #0000000D;
    transition: transform 0.3s;

    .modal_header {
      padding-top: 10px;
      padding-bottom: 10px;
      padding-left: 20px;
      box-shadow: 0px 3px 5px 0px #0000000D;
      .title {
        font-size: 18px;
        color: #575757;
        text-align: start;
      }
      .user {
        font-size: 12px;
        color: #C4C4C4;
        text-align: start;
      }
    }
    .action {
      li {
        border-bottom: 0.5px solid #C4C4C4;
        padding-left: 20px;
        padding-top: 6px;
        padding-bottom: 6px;
        color: #C4C4C4;
        button {
          display: flex;
          align-items: center;
          padding: 0;
          color: #C4C4C4;
          font-size: 16px;
          img {
            margin-right: 20px;
          }
        }
        &:last-of-type {
          border-bottom: none;
        }
      }
    }
  }
}
</style>