<script lang="ts" setup>
import { ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import { useToastStore } from "../stores/toastStore";

const toastStore = useToastStore();

let timeoutId: ReturnType<typeof setTimeout> | null = null

const successRef = ref<HTMLDivElement | null>(null);
const errorRef = ref<HTMLDivElement | null>(null);
const infoRef = ref<HTMLDivElement | null>(null);

const toggleAnimationFadeOut = ref<boolean>(false)


const removeToastItem = () => {
toggleAnimationFadeOut.value = true
  setTimeout(() => {
    toastStore.clear()
    toggleAnimationFadeOut.value = false
  }, 300);
};

watch(() => toastStore.list, (newValue) => {
  console.log(newValue.life)
  if (timeoutId) {
    clearTimeout(timeoutId)
    timeoutId = null
  }
  if (newValue.life > 0 && newValue.text) {
      timeoutId = setTimeout(() => {
        removeToastItem()
      }, newValue.life)
    }
}, {
  deep: true
})
</script>
<template>
  <div class="toast">
    <div class="toast-content success" :class="{ fadeOut: toggleAnimationFadeOut }" ref="successRef" v-if="toastStore.list.status === 'success'">
      <div class="toast-info">{{ toastStore.list.text }}</div>
      <button type="button" @click="removeToastItem">
        <Icon class="icon" icon="charm:cross" width="24" height="24" />
      </button>
    </div>
    <div class="toast-content error" :class="{ fadeOut: toggleAnimationFadeOut }" ref="errorRef" v-if="toastStore.list.status === 'error'">
      <div class="toast-info">{{ toastStore.list.text }}</div>
      <button type="button" @click="removeToastItem">
        <Icon class="icon" icon="charm:cross" width="24" height="24" />
      </button>
    </div>
    <div class="toast-content info" :class="{ fadeOut: toggleAnimationFadeOut }" ref="infoRef" v-if="toastStore.list.status === 'info'">
      <div class="toast-info">{{ toastStore.list.text }}</div>
      <button type="button" @click="removeToastItem">
        <Icon class="icon" icon="charm:cross" width="24" height="24" />
      </button>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.toast {
  position: absolute;
  z-index: 999;
  left: 50%;
  width: 0;
  display: flex;
  justify-content: center;
  .toast-content {
    position: absolute;
    top: 0px;
    height: 46px;
    width: fit-content;
    padding: 0 30px;
    display: flex;
    align-items: center;
    border-radius: var(--radius-toast);
    color: var(--neutral-00);
    opacity: 0;
    animation: fadeTopIn 0.5s forwards;
    &.fadeOut {
      animation: fadeTopOut 0.5s forwards;
    }
    &.success {
      background: var(--success-01);
    }
    &.error {
      background: var(--negative-02);
    }
    &.info {
      background: var(--brand-05);
    }
    .toast-info {
      white-space: nowrap;
    }
    button {
      padding: 0;
      height: 24px;
      .icon {
        margin-left: 30px;
      }
    }
    @keyframes fadeTopIn {
      0% {
        top: 0px;
        opacity: 0;
      } 100% {
        top: 96px;
        opacity: 1;
      }
    }
    @keyframes fadeTopOut {
      0% {
        top: 96px;
        opacity: 1;
      } 100% {
        top: 0;
        opacity: 0;
      }
    }
  }
}
</style>
