<template>
    <v-form v-model="isFieldsValid" class="flex flex-col gap-4" @submit.prevent>
        <file-drop-input
            v-model="file"
            :label="$t('fileLabel') + '*'"
            accept=".pdf,image/*"
            required
        />
        <multilingual-text-input
            ref="descriptionRef"
            v-model="description"
            :initial-value="toMultilingualTextInput(presetDocumentFile?.description, languageTags)"
            is-area
            :label="$t('descriptionLabel')"
        />
        <ui-input
            v-if="!isProof && !disableResourceTypeSelection"
            v-model="selectedResourceType"
            control="select"
            :items="resourceTypes"
            item-title="title"
            item-value="value"
            :label="$t('resourceTypeLabel') + '*'"
            :rules="requiredValueRules"
        />
        <ui-input
            v-if="allowLicenceSelection"
            v-model="selectedAccessRight"
            control="select"
            :items="accessRights"
            item-title="title"
            item-value="value"
            :label="$t('licenseLabel') + '*'"
            :rules="requiredValueRules"
        />
        <ui-checkbox
            v-else-if="!alwaysOpenAccess"
            v-model="isOpenAccess"
            :label="$t('isOpenAccessLabel')"
        />
        <ui-input
            v-if="isOpenAccess && !alwaysOpenAccess"
            v-model="selectedCCLicense"
            control="select"
            :items="ccLicenseTypes"
            item-title="title"
            item-value="value"
            :label="$t('ccLicenseLabel') + '*'"
            :rules="requiredValueRules"
        />
        <ui-checkbox
            v-if="canBeArchived"
            v-model="isArchived"
            :label="$t('isArchivedLabel')"
        />
        <p class="text-sm text-slate-500">
            {{ $t("requiredFieldsMessage") }}
        </p>
    </v-form>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import UiInput from "@/components/ui/input/Input.vue";
import UiCheckbox from "@/components/ui/checkbox/Checkbox.vue";
import MultilingualTextInput from "@/components/core/MultilingualTextInput.vue";
import FileDropInput from "@/components/core/FileDropInput.vue";
import { useLanguageTags } from "@/composables/useLanguageTags";
import { toMultilingualTextInput } from "@/i18n/MultilingualContentUtil";
import { getLisenseTypesForGivenLocale } from "@/i18n/license";
import { getResourceTypeTitleFromValueAutoLocale, getResourceTypesForGivenLocale } from "@/i18n/resourceType";
import { AccessRights, License, ResourceType, type DocumentFile, type DocumentFileResponse } from "@/models/DocumentFileModel";

const props = withDefaults(defineProps<{
    edit?: boolean;
    presetDocumentFile?: DocumentFileResponse;
    isProof?: boolean;
    allowLicenceSelection?: boolean;
    disableResourceTypeSelection?: boolean;
    alwaysOpenAccess?: boolean;
    canBeArchived?: boolean;
    allowedResourceTypes?: ResourceType[];
}>(), {
    edit: false,
    presetDocumentFile: undefined,
    isProof: false,
    allowLicenceSelection: false,
    disableResourceTypeSelection: false,
    alwaysOpenAccess: false,
    canBeArchived: false,
    allowedResourceTypes: undefined
});

const emit = defineEmits<{
    (e: "create", documentFile: DocumentFile): void;
    (e: "update", documentFile: DocumentFile): void;
}>();

const i18n = useI18n();
const { languageTags } = useLanguageTags();
const requiredValueRules = [(value: any) => (value !== undefined && value !== null) || i18n.t("mandatoryFieldError")];

const accessRights = [
    { title: "Creative Commons", value: AccessRights.CREATIVE_COMMONS },
    { title: "Embargoed Access", value: AccessRights.EMBARGOED_ACCESS },
    { title: "Public Domain", value: AccessRights.PUBLIC_DOMAIN },
    { title: "Open Access", value: AccessRights.OPEN_ACCESS },
    { title: "All Rights Reserved", value: AccessRights.ALL_RIGHTS_RESERVED },
    { title: "Restricted Access", value: AccessRights.RESTRICTED_ACCESS },
];
const ccLicenseTypes = getLisenseTypesForGivenLocale();

const file = ref<File | null>(null);
const description = ref([]);
const descriptionRef = ref<typeof MultilingualTextInput>();
const selectedResourceType = ref<ResourceType | null>(null);
const selectedAccessRight = ref<AccessRights>(AccessRights.ALL_RIGHTS_RESERVED);
const selectedCCLicense = ref<License>(License.BY);
const isOpenAccess = ref(false);
const isArchived = ref(false);

// The file input has no validation rules of its own, so a chosen file is checked here.
const isFieldsValid = ref(false);
const isFormValid = computed(() => isFieldsValid.value && !!file.value);

// The backend sends enum names, the selects work with ordinals.
const presetResourceType = computed(() =>
    props.presetDocumentFile ? ResourceType[props.presetDocumentFile.resourceType as unknown as keyof typeof ResourceType] : undefined
);
const presetAccessRight = computed(() =>
    props.presetDocumentFile ? AccessRights[props.presetDocumentFile.accessRights as unknown as keyof typeof AccessRights] : undefined
);

const resourceTypes = computed(() => {
    const allResourceTypes = getResourceTypesForGivenLocale() ?? [];
    const allowed = props.allowedResourceTypes;
    const options = allowed ? allResourceTypes.filter(resourceType => allowed.includes(resourceType.value)) : [...allResourceTypes];

    // A file can carry a type that is no longer offered; it stays selectable so editing does not drop it.
    if (presetResourceType.value !== undefined && !options.some(option => option.value === presetResourceType.value)) {
        options.push({ title: getResourceTypeTitleFromValueAutoLocale(presetResourceType.value) as string, value: presetResourceType.value });
    }

    return options;
});

onMounted(() => {
    if (props.edit && props.presetDocumentFile) {
        file.value = new File([], props.presetDocumentFile.fileName);
        selectedResourceType.value = presetResourceType.value ?? null;
        selectedAccessRight.value = presetAccessRight.value ?? AccessRights.ALL_RIGHTS_RESERVED;

        if (props.presetDocumentFile.accessRights.toString() === "OPEN_ACCESS") {
            isOpenAccess.value = true;
            selectedCCLicense.value = props.presetDocumentFile.license;
        }

        isArchived.value = props.presetDocumentFile.isArchived;
    }

    if (props.alwaysOpenAccess) {
        isOpenAccess.value = true;
        selectedAccessRight.value = AccessRights.OPEN_ACCESS;
        selectedCCLicense.value = License.BY_NC_ND;
    }
});

// An unchanged preset value goes back as the backend's enum name, as before the rewrite.
function keepPresetName<T>(value: T, presetValue: T | undefined, presetName: unknown) {
    return props.edit && presetValue !== undefined && value === presetValue ? presetName : value;
}

const addDocumentFile = () => {
    const resourceType = selectedResourceType.value ?? ResourceType.SUPPLEMENT;
    const accessRight = props.allowLicenceSelection ?
        selectedAccessRight.value :
        (isOpenAccess.value ? AccessRights.OPEN_ACCESS : AccessRights.RESTRICTED_ACCESS);

    const newDocumentFile = {
        file: file.value as File,
        description: description.value,
        resourceType: keepPresetName(resourceType, presetResourceType.value, props.presetDocumentFile?.resourceType),
        accessRights: props.allowLicenceSelection ?
            keepPresetName(accessRight, presetAccessRight.value, props.presetDocumentFile?.accessRights) : accessRight,
        license: selectedCCLicense.value,
        isArchived: isArchived.value
    } as DocumentFile;

    if (props.edit) {
        emit("update", newDocumentFile);
    } else {
        emit("create", newDocumentFile);
    }
};

defineExpose({
    isFormValid,
    addDocumentFile
});
</script>
