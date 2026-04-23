<script lang="ts" setup>
import { watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Icon } from '@iconify/vue';
import retailingdata from '../assets/retailingdata.png'
import type { Link } from '../type/router'

const route = useRoute()
const router = useRouter()

const props = defineProps<{
    list: Link[]
}>()

onMounted(() =>{
    console.log(props)
})
watch(route, (newValue) => {
    console.log(newValue.fullPath)
})
</script>
<template>
    <div class="sidebar">
        <ul class="router-wrapper">
            <li class="router" v-for="item in list" :key="item.name">
                <button type="button" @click="router.push(item.router)"
                :style="{
                    background: route.fullPath.includes(item.router)?'var(--brand-03)':'',
                    color: route.fullPath.includes(item.router)?'var(--brand-06)':''
                }">
                    <Icon class="router-icon" :icon="item.icon" />
                    {{ item.name }}
                </button>
            </li>
        </ul>
        <div class="footer">
            <img :src="retailingdata" alt="">
        </div>
    </div>
</template>
<style lang="scss" scoped>
.sidebar {
    width: 220px;
    height: calc(100vh - 80px);
    background: var(--neutral-00);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 16px 10px 24px 10px;
    box-sizing: border-box;
    .router-wrapper {
        display: grid;
        grid-template-columns: 1fr;
        row-gap: 12px;
        .router {
            font-family: Noto Sans TC;
            font-size: 18px;
            font-weight: 400;
            button {
                width: 100%;
                height: 40px;
                padding: 8px 4px 8px 8px;
                border-radius: 8px;
                box-sizing: border-box;
                text-align: start;
                display: flex;
                align-items: center;
                color: var(--neutral-04);
                &:hover {
                    background: var(--brand-03);
                    color: var(--brand-06);
                }
                .router-icon {
                    margin-right: 10px;
                }
            }
        }
    }
    .footer {
        display: flex;
        justify-content: center;
        align-items: center;
    }
}
</style>