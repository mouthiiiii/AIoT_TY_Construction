<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { onClickOutside } from "@vueuse/core";


defineProps<{
    option: string[],
    placeholder: string,
    activeValue: string,
    disableOption?: number[]
}>()

const emits = defineEmits(['value'])

const selectRef = ref<HTMLSelectElement | null>(null);

const optionToggle = ref<boolean>(false)

const action = () => {
    optionToggle.value = !optionToggle.value
}

const selectOption = (item: string, index: number) => {
  console.log(item)
  emits('value', item, index)
  close()
}

const close = () => {
  optionToggle.value = false
}

onMounted(() => {
  onClickOutside(selectRef, () => close())
})
</script>
<template>
  <div class="select" ref="selectRef">
    <button class="wrapper" type="button" @click="action">
      <div class="value" :style="{
        color: activeValue?'':'var(--neutral-02)'
      }">{{ activeValue || placeholder }}</div>
      <div class="arrow"></div>
    </button>
    <ul class="option" v-if="optionToggle">
      <li class="item" v-for="(item, index) in option">
        <button type="button" @click="selectOption(item, index)" :disabled="disableOption?.includes(index)">
          {{ item }}
        </button>
      </li>
    </ul>
  </div>
</template>
<style lang="scss" scoped>
.select {
  border: 1px solid var(--neutral-02);
  height: 40px;
  border-radius: var(--radius-input);
  position: relative;

  .wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    height: 100%;
    padding-right: 16px;
    padding-left: 16px;
    box-sizing: border-box;
    background: var(--neutral-00);
    border-radius: var(--radius-input);
    .value {
      font-family: Noto Sans TC;
      font-size: 18px;
      font-weight: 400;
      color: var(--neutral-05);
    }
    .arrow {
      width: 7px;
      height: 7px;
      clip-path: polygon(0 0, 100% 0, 50% 100%);
      background: var(--brand-05);
    }
  }
  .option {
    position: absolute;
    z-index: 5;
    margin-left: -1px;
    margin-top: -4px;
    background: var(--neutral-00);
    border: 1px solid var(--neutral-02);
    border-top: none;
    width: 100%;
    border-radius: 0 0 10px 10px;
    overflow: hidden;
    .item {
      height: 40px;
      button {
        width: 100%;
        height: 100%;
        padding: 8px 16px ;
        text-align: start;
        font-family: Noto Sans TC;
        font-size: 18px;
        font-weight: 400;
        color: #575757;
        &:hover {
          background: var(--brand-03);
        }
        &:disabled {
          color: var(--neutral-02);
          background-color: transparent;
          cursor: auto;
        }
      }
    }
  }
}
</style>
