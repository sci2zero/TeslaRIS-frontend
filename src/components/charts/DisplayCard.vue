<template>
    <v-card
        class="rounded-xl pa-6 text-center total-count-card"
        elevation="6">
        <v-card-title class="justify-center text-h6 card-title">
            {{ label }}
        </v-card-title>
        <v-card-text class="d-flex flex-column items-center justify-center">
            <h1 v-if="displayValue >= 0" class="font-weight-bold display-value" :class="formatValue ? 'text-h3' : 'text-h2'">
                {{ formatValue ? displayValue.toLocaleString() : displayValue }}
            </h1>
            <v-progress-circular
                v-else
                color="primary"
                indeterminate
            />
        </v-card-text>
    </v-card>
</template>

<script setup lang="ts">

defineProps({
    displayValue: {
        type: Number,
        required: true
    },
    label: {
        type: String,
        required: true
    },
    formatValue: {
        type: Boolean,
        default: false
    }
});

</script>

<style scoped>

.card-title {
    white-space: normal;
    overflow-wrap: anywhere;
}

.display-value {
    max-width: 100%;
    overflow-wrap: anywhere;
}

</style>
