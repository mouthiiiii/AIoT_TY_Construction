<script lang="ts" setup>
import { ref, watch, toRef } from "vue"
import { Icon } from '@iconify/vue';

const props = defineProps({
    palette: {
        type: String,
        default: 'gradient',
    },
    hierarchy: {
        type: String,
        default: "primary"
    },
    icon: {
        type: String,
        default: ""
    },
    text: {
        type: String,
        default: ""
    },
    disabled: {
        type: Boolean,
        default: false
    }
})

const emits = defineEmits(['click'])

const btnBg = ref("style1_primary")

function emitClick() {
    emits('click')
}

watch([toRef(props, 'palette'), toRef(props, 'hierarchy')], ([newPalette, newHierarchy]) => {
    btnBg.value = `palette-${newPalette}_${newHierarchy}`
    console.log(newPalette, newHierarchy)
}, {
    immediate: true
})
</script>
<template>
    <button :class="btnBg" type="button" :disabled="disabled" @click="emitClick">
        <Icon class="btn_icon" :icon="icon" width="20" height="20" v-if="icon" />
        <div>{{ text }}</div>
    </button>
</template>
<style lang="scss" scoped>
button {
    display: flex;
    align-items: center;
    padding: 8px 30px;
    font-family: Noto Sans TC;
    font-weight: 400;
    font-size: 18px;
    border-radius: 10px;
    cursor: pointer;
    border: none;

    .btn_icon {
        margin-right: 10px;
    }

    &:focus,
    &:focus-visible {
        outline: none;
    }
}
.palette-gradient_primary {
    background: var(--extraordinary-02);
    color: var(--neutral-00);
    &:hover {
        background: var(--extraordinary-03);
    }
    &:active {
        background: var(--brand-06);
    }
    &:disabled {
        background: var(--extraordinary-01);
    }
}
.palette-gradient_secondary {
    background: var(--brand-01);
    color: var(--brand-05);
    &:hover {
        background: var(--brand-02);
    }
    &:active {
        background: var(--brand-03);
    }
    &:disabled {
        background: var(--brand-01);
        color: var(--brand-04)
    }
}
.palette-monocho_primary {
    background: var(--brand-05);
    color: var(--neutral-00);
    &:hover {
        background: var(--brand-04);
    }
    &:active {
        background: var(--brand-06);
    }
    &:disabled {
        background: var(--neutral-01);
        color: var(--neutral-02)
    }
}
.palette-monocho_secondary {
    background: var(--brand-01);
    color: var(--brand-05);
    &:hover {
        background: var(--brand-02);
    }
    &:active {
        background: var(--brand-03)
    }
    &:disabled {
        background: var(--neutral-01);
        color: var(--neutral-02)
    }
}
</style>