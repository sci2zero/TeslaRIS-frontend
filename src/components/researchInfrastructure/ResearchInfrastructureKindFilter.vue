<template>
    <div class="entity-filter-panel">
        <div class="filter-header">
            <span class="entity-filter-panel__title">{{ $t('researchInfrastructureKindLabel') }}</span>
        </div>
        <v-divider class="my-2" />
        <div class="checkbox-grid">
            <div
                v-for="kind in kinds"
                :key="kind.value"
                class="checkbox-item"
            >
                <ui-checkbox
                    :model-value="modelValue.includes(kind.value)"
                    :label="kind.title"
                    density="compact"
                    hide-details
                    class="w-full"
                    color="primary"
                    @update:model-value="toggleKind(kind.value, !!$event)"
                />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import UiCheckbox from "@/components/ui/checkbox/Checkbox.vue";
import { computed } from "vue";
import { getResearchInfrastructureKindsForGivenLocale } from "@/i18n/researchInfrastructureKind";
import type { ResearchInfrastructureKind } from "@/models/ResearchInfrastructureModel";


const props = defineProps<{
    modelValue: ResearchInfrastructureKind[];
}>();

const emit = defineEmits<{
    (e: "update:modelValue", kinds: ResearchInfrastructureKind[]): void;
}>();

const kinds = computed(() => getResearchInfrastructureKindsForGivenLocale() ?? []);

const toggleKind = (kind: ResearchInfrastructureKind, isSelected: boolean) => {
    const updatedKinds = props.modelValue.filter(selected => selected !== kind);

    if (isSelected) {
        updatedKinds.push(kind);
    }

    emit("update:modelValue", updatedKinds);
};
</script>
