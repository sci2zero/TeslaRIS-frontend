<template>
    <v-checkbox
        :model-value="showPublic"
        :label="$t('showPubliclyVisibleLabel')"
        :disabled="showPublic && !showHidden"
        density="compact" hide-details color="primary"
        @update:model-value="$emit('update:showPublic', !!$event)"
    />
    <v-checkbox
        :model-value="showHidden"
        :label="$t('showHiddenLabel')"
        :disabled="showHidden && !showPublic"
        density="compact" hide-details color="primary"
        @update:model-value="$emit('update:showHidden', !!$event)"
    />
</template>

<script setup lang="ts">
defineProps<{
    showPublic: boolean;
    showHidden: boolean;
}>();

defineEmits<{
    (e: "update:showPublic", value: boolean): void;
    (e: "update:showHidden", value: boolean): void;
}>();
</script>
