<template>
    <div class="string-list-input">
        <div class="string-list-input__header">
            <span v-if="label" class="plain-field__label">{{ label }}</span>
            <button
                type="button"
                class="string-list-input__add"
                @click="addRow"
            >
                <span class="mdi mdi-plus" />
                {{ addLabel ?? $t("addItemLabel") }}
            </button>
        </div>
        <div
            v-for="(row, index) in rows"
            :key="row.key"
            class="string-list-input__row"
        >
            <ui-input
                v-model="row.value"
                class="string-list-input__field"
                :aria-label="label"
                :placeholder="placeholder"
                :rules="rules"
                autocomplete="off"
                @update:model-value="emitValues"
            />
            <button
                v-if="rows.length > 1"
                type="button"
                class="string-list-input__remove"
                :title="removeLabel ?? $t('removeLabel')"
                :aria-label="removeLabel ?? $t('removeLabel')"
                @click="removeRow(index)"
            >
                <span class="mdi mdi-close" />
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import UiInput, { type UiValidationRule } from '@/components/ui/input/Input.vue';

const props = withDefaults(defineProps<{
    modelValue: string[];
    label?: string;
    placeholder?: string;
    rules?: UiValidationRule[];
    addLabel?: string;
    removeLabel?: string;
}>(), {
    label: undefined,
    placeholder: undefined,
    rules: () => [],
    addLabel: undefined,
    removeLabel: undefined
});

const emit = defineEmits<{
    "update:modelValue": [value: string[]];
}>();

let nextKey = 0;
const newRow = (value: string) => ({ key: nextKey++, value });

const rows = ref<{ key: number, value: string }[]>([newRow("")]);

const currentValues = () =>
    rows.value.map(item => item.value.trim()).filter(value => value !== "");

const populate = (values: string[]) => {
    rows.value = values.length > 0 ? values.map(newRow) : [newRow("")];
};

// Rebuild only on outside changes (e.g. a cleared form), not on the values this input emitted.
watch(() => props.modelValue, (values) => {
    const current = currentValues();
    if (values.length !== current.length || values.some((value, index) => value !== current[index])) {
        populate(values);
    }
}, { immediate: true });

const emitValues = () => {
    emit("update:modelValue", currentValues());
};

const addRow = () => {
    rows.value.push(newRow(""));
};

const removeRow = (index: number) => {
    rows.value.splice(index, 1);
    emitValues();
};
</script>

<style scoped>
.string-list-input {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    width: 100%;
}

.string-list-input__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    min-height: 1.25rem;
}

.string-list-input__row {
    display: flex;
    align-items: flex-start;
    gap: 0.35rem;
    width: 100%;
}

.string-list-input__field {
    flex: 1;
    min-width: 0;
}

.string-list-input__add,
.string-list-input__remove {
    border: 0;
    background: transparent;
    color: #94a3b8;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
}

.string-list-input__add {
    gap: 0.3rem;
    margin-left: auto;
    padding: 0.1rem 0.45rem;
    border-radius: 0.4rem;
    font-weight: 500;
    font-size: 0.8rem;
}

.string-list-input__add:hover,
.string-list-input__add:focus-visible {
    background: #f8fafc;
    color: #64748b;
    outline: none;
}

.string-list-input__remove {
    flex-shrink: 0;
    justify-content: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 9999px;
    font-size: 1.15rem;
}

.string-list-input__remove:hover,
.string-list-input__remove:focus-visible {
    background: #fee2e2;
    color: #b91c1c;
    outline: none;
}
</style>
