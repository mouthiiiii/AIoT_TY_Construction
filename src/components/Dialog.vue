<script lang="ts" setup>
import { Icon } from '@iconify/vue';

const emits = defineEmits(['close'])

const close = () => {
    emits('close')
}
</script>
<template>
<div class="dialog">
    <div class="dialog-mask"></div>
    <div class="dialog-wrapper">
        <div class="dialog-header">
            <button type="button" @click="close">
                <Icon icon="mingcute:close-fill" width="20" height="20" color="var(--neutral-00)" />
            </button>
        </div>
        <div class="dialog-content">
            <slot name="content"></slot>
        </div>
        <div class="dialog-footer">
            <slot name="footer"></slot>
        </div>
    </div>
</div>
</template>
<style lang="scss" scoped>
.dialog {
    position: absolute;
    z-index: 300;
    top: 0;
    left: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    .dialog-mask {
        position: relative;
        width: 100vw;
        height: 100vh;
        background: #00000066;
    }
    .dialog-wrapper {
        position: absolute;
        width: 400px;
        // height: 320px;
        background: var(--neutral-00);
        border-radius: 10px;
        overflow: hidden;
        .dialog-header {
            display: flex;
            justify-content: end;
            align-items: center;
            height: 30px;
            padding: 0 16px;
            color: var(--neutral-00);
            background: var(--brand-05);
            button {
                color: var(--neutral-00);
                padding: 0;
                height: 20px;
            }
        }
        .dialog-content {
            margin-top: 24px;
            margin-bottom: 24px;
        }
        .dialog-footer {
            margin-bottom: 24px;
        }
    }
}
</style>