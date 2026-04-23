<script lang="ts" setup>
import { onMounted, ref } from 'vue'
const props = defineProps<{
    list: string[]
}>()
const emits = defineEmits(['change'])
const tabRef = ref<HTMLBodyElement | null>(null)

const activeItem = ref<string>(props.list[0])
const tabPosition = ref<number>(0)

const activeBg = ref<{
    width: number,
    left: number
}>({
    width: 115,
    left: 0
})

const tabSelect = ($event: MouseEvent, item:string) => {
    const target = $event.currentTarget as HTMLElement
    const rect = target.getBoundingClientRect()
    console.log(target.offsetWidth, rect.left)
    activeBg.value = {
        width: target.offsetWidth,
        left: rect.left - tabPosition.value
    }
    activeItem.value = item
    emits('change', item)
}

onMounted(() => {
    emits('change', activeItem.value)
    if(tabRef.value) {

        const rect = tabRef.value.getBoundingClientRect()
        console.log(rect.left)
        tabPosition.value = rect.left
    }
})
</script>
<template>
    <ul class="tab" ref="tabRef">
        <div class="active-bg" :style="{
            width: activeBg.width + 'px',
            left: activeBg.left + 'px'
        }"></div>
        <li v-for="item in list">
            <button type="button" @click="tabSelect($event, item)" :style="{
                color: activeItem === item ? 'var(--brand-05)': ''
            }">
                {{ item }}
            </button>
        </li>
    </ul>
</template>
<style lang="scss" scoped>
.tab {
    position: relative;
    height: 40px;
    border-radius: 10px;
    background: var(--neutral-00);
    display: flex;
    align-items: center;
    .active-bg {
        position: absolute;
        z-index: 1;
        left: 0px;
        border-radius: 10px;
        background: #B8E6FE;
        height: 40px;
        width: 115px;
        transition: left 0.3s;
    }
    li {
        position: relative;
        z-index: 5;
        font-family: Noto Sans TC;
        font-size: 18px;
        font-weight: 400;
        color: #4B5363;
        border-radius: 10px;
        width: 115px;
        height: 100%;
        button {
            width: 100%;
            height: 100%;
            padding: 0;
        }
    }
}
</style>