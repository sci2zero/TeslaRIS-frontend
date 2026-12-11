<template>
    <div class="flex w-full min-w-0 flex-col gap-1.5">
        <label v-if="label" class="plain-field__label" :for="inputId">{{ label }}</label>
        <div
            class="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-3 text-center transition-colors"
            :class="dropzoneClass"
            @dragenter.prevent="onDragEnter"
            @dragover.prevent
            @dragleave.prevent="onDragLeave"
            @drop.prevent="onDrop"
        >
            <input
                :id="inputId"
                ref="inputRef"
                type="file"
                class="sr-only"
                :accept="accept"
                :disabled="disabled"
                @change="onChange"
                @cancel="touched = true"
            >

            <div v-if="modelValue" class="flex min-w-0 max-w-full items-center gap-2">
                <v-icon :icon="fileIcon" size="20" class="shrink-0 text-slate-500" />
                <span class="truncate text-sm font-medium text-slate-800">{{ modelValue.name }}</span>
                <span v-if="modelValue.size > 0" class="shrink-0 text-xs text-slate-500">{{ formatSize(modelValue.size) }}</span>
            </div>

            <div class="flex flex-wrap items-center justify-center gap-2">
                <ui-button
                    type="button"
                    variant="outline"
                    size="sm"
                    :disabled="disabled"
                    @click="inputRef?.click()"
                >
                    {{ $t("chooseFileLabel") }}
                </ui-button>
                <ui-button
                    v-if="modelValue && !disabled"
                    type="button"
                    variant="ghost"
                    size="sm"
                    @click="clearFile"
                >
                    {{ $t("clearLabel") }}
                </ui-button>
            </div>

            <p v-if="!modelValue" class="text-xs text-slate-500">
                {{ $t("dropFileHint") }}
            </p>
        </div>
        <p v-if="errorMessage" class="file-drop-input__error" role="alert">
            {{ errorMessage }}
        </p>
    </div>
</template>

<script lang="ts">
let nextId = 0;
</script>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { UiButton } from "@/components/ui/button";

// Like the kit file input, but for any file: an icon by file type instead of an image preview.
const props = withDefaults(defineProps<{
    modelValue?: File | null;
    label?: string;
    accept?: string;
    disabled?: boolean;
    required?: boolean;
}>(), {
    modelValue: null,
    label: undefined,
    accept: undefined,
    disabled: false,
    required: false
});

const emit = defineEmits<{
    "update:modelValue": [value: File | null];
}>();

const inputId = `file-drop-input-${++nextId}`;
const inputRef = ref<HTMLInputElement | null>(null);
const dragging = ref(false);
const dragDepth = ref(0);
const rejected = ref(false);
// Like kit inputs, the required message waits until the user has interacted with the field.
const touched = ref(false);

const i18n = useI18n();

const errorMessage = computed(() => {
    if (rejected.value) {
        return i18n.t("unsupportedFileTypeMessage", { types: allowedTypesText.value });
    }
    if (props.required && touched.value && !props.modelValue) {
        return i18n.t("mandatoryFieldError");
    }
    return "";
});

const dropzoneClass = computed(() => {
    if (dragging.value) {
        return "border-slate-500 bg-slate-100";
    }
    return errorMessage.value ? "border-red-300 bg-slate-50" : "border-slate-300 bg-slate-50 hover:border-slate-400";
});

const clearFile = () => {
    touched.value = true;
    emit("update:modelValue", null);
};

// Common formats behind "image/*"; the browser decides the exact set by MIME type.
const imageFormats = "PNG, JPG, JPEG, GIF, WEBP, SVG, BMP, TIFF, AVIF, HEIC";

// ".pdf,image/*" reads as "PDF, PNG, JPG, ...".
const allowedTypesText = computed(() =>
    (props.accept ?? "").split(",").map(token => token.trim()).filter(Boolean).map(token => {
        if (token.startsWith(".")) {
            return token.slice(1).toUpperCase();
        }
        if (token === "image/*") {
            return imageFormats;
        }
        return token;
    }).join(", ")
);

const fileIcon = computed(() => {
    const file = props.modelValue;
    if (!file) {
        return "mdi-file-upload-outline";
    }
    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        return "mdi-file-pdf-box";
    }
    if (file.type.startsWith("image/")) {
        return "mdi-file-image-outline";
    }
    return "mdi-file-outline";
});

const assignFile = (file: File | null) => {
    touched.value = true;
    if (!file || props.disabled) {
        return;
    }

    rejected.value = !!props.accept && !matchesAccept(file, props.accept);
    if (!rejected.value) {
        emit("update:modelValue", file);
    }
};

const onChange = (event: Event) => {
    const input = event.target as HTMLInputElement;
    assignFile(input.files?.[0] ?? null);
    input.value = "";
};

const onDragEnter = () => {
    dragDepth.value += 1;
    dragging.value = true;
};

const onDragLeave = () => {
    dragDepth.value = Math.max(0, dragDepth.value - 1);
    dragging.value = dragDepth.value > 0;
};

const onDrop = (event: DragEvent) => {
    dragDepth.value = 0;
    dragging.value = false;
    assignFile(event.dataTransfer?.files?.[0] ?? null);
};

const matchesAccept = (file: File, accept: string) => {
    const tokens = accept.split(",").map(token => token.trim().toLowerCase()).filter(Boolean);
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();

    return tokens.length === 0 || tokens.some(token => {
        if (token.startsWith(".")) {
            return name.endsWith(token);
        }
        if (token.endsWith("/*")) {
            return type.startsWith(token.slice(0, -1));
        }
        return type === token;
    });
};

const formatSize = (bytes: number) => {
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
</script>

<style scoped>
/* Same colour and size as the error message under a kit input. */
.file-drop-input__error {
    font-size: 0.75rem;
    line-height: 1.25rem;
    color: rgb(var(--v-theme-error));
}
</style>
