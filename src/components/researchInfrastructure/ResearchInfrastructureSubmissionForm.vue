<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-6" @submit.prevent>
        <form-section
            icon="mdi-microscope"
            :title="$t('researchInfrastructureLabel')"
        >
            <multilingual-text-input
                ref="nameRef"
                v-model="name"
                :rules="requiredFieldRules"
                :label="$t('nameLabel') + '*'"
            />
            <multilingual-text-input
                ref="nameAbbreviationRef"
                v-model="nameAbbreviation"
                :label="$t('nameAbbreviationLabel')"
            />
            <ui-input
                v-model="kind"
                control="select"
                :label="$t('researchInfrastructureKindLabel') + '*'"
                :items="kinds"
                item-title="title"
                item-value="value"
                :rules="requiredSelectionValueRules"
            />
            <research-infrastructure-type-autocomplete-search
                v-model="selectedTypes"
                :label="$t('researchInfrastructureTypesLabel')"
                :kind="kind"
                :readonly="!kind"
                multiple
            />
            <flexible-date-picker
                v-model="dateCommissioned"
                :label="$t('dateCommissionedLabel')"
            />
            <flexible-date-picker
                v-model="dateDecommissioned"
                :label="$t('dateDecommissionedLabel')"
            />
            <open-layers-map ref="mapRef" :read-only="false" />
        </form-section>

        <form-section
            v-if="kind === ResearchInfrastructureKind.EQUIPMENT"
            icon="mdi-cog-outline"
            :title="$t('instrumentDetailsLabel')"
        >
            <string-list-input
                v-model="manufacturerNames"
                :label="$t('manufacturerNamesLabel')"
                :placeholder="$t('manufacturerNameLabel')"
            />
            <ui-input
                v-model="modelName"
                :label="$t('modelNameLabel')"
                :placeholder="$t('modelNameLabel')"
                autocomplete="off"
            />
            <multilingual-text-input
                ref="modelDescriptionRef"
                v-model="modelDescription"
                is-area
                :label="$t('modelDescriptionLabel')"
            />
            <multilingual-text-input
                ref="measuredVariablesRef"
                v-model="measuredVariables"
                is-area
                :label="$t('measuredVariablesLabel')"
            />
        </form-section>

        <form-section :title="$t('additionalFieldsLabel')">
            <ui-button variant="outline" type="button" @click="additionalFields = !additionalFields">
                {{ $t("additionalFieldsLabel") }} {{ additionalFields ? "▲" : "▼" }}
            </ui-button>
            <template v-if="additionalFields">
                <multilingual-text-input
                    ref="descriptionRef"
                    v-model="description"
                    is-area
                    :label="$t('descriptionLabel')"
                />
                <multilingual-text-input
                    ref="keywordsRef"
                    v-model="keywords"
                    is-area
                    :label="$t('keywordsLabel')"
                />
                <multilingual-text-input
                    ref="accessInformationRef"
                    v-model="accessInformation"
                    is-area
                    :label="$t('accessInformationLabel')"
                />
                <uri-input ref="urisRef" v-model="uris" />
                <p class="text-sm font-semibold text-slate-800">
                    {{ $t("researchAreasLabel") }}
                </p>
                <research-areas-selection
                    :research-areas-hierarchy="[]"
                    submit-on-click
                    @update="researchAreasId = $event"
                />
            </template>
        </form-section>

        <p class="text-sm text-slate-500">
            {{ $t("requiredFieldsMessage") }}
        </p>
    </v-form>

    <toast v-model="snackbar" :message="!error ? $t('savedMessage') : errorMessage" />
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import UiInput from '@/components/ui/input/Input.vue';
import FormSection from '@/components/ui/form-section/FormSection.vue';
import { UiButton } from '@/components/ui/button';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import UriInput from '@/components/core/UriInput.vue';
import OpenLayersMap from '@/components/core/OpenLayersMap.vue';
import StringListInput from '@/components/core/StringListInput.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import ResearchAreasSelection from '@/components/core/ResearchAreasSelection.vue';
import Toast from '@/components/core/Toast.vue';
import ResearchInfrastructureTypeAutocompleteSearch from './ResearchInfrastructureTypeAutocompleteSearch.vue';
import { useValidationUtils } from '@/utils/ValidationUtils';
import { getResearchInfrastructureKindsForGivenLocale } from '@/i18n/researchInfrastructureKind';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { ResearchInfrastructureKind, type ResearchInfrastructureRequest, type ResearchInfrastructureResponse } from '@/models/ResearchInfrastructureModel';
import type { AxiosError } from 'axios';
import type { ErrorResponse, FlexibleDate, MultilingualContent } from '@/models/Common';
import type { GeoLocation } from '@/models/OrganisationUnitModel';

const emit = defineEmits<{
    create: [researchInfrastructure: ResearchInfrastructureResponse];
}>();

const router = useRouter();
const i18n = useI18n();

const isFormValid = ref(false);
const additionalFields = ref(false);
const snackbar = ref(false);
const error = ref(false);
const errorMessage = ref(i18n.t("genericErrorMessage"));

const nameRef = ref<InstanceType<typeof MultilingualTextInput>>();
const nameAbbreviationRef = ref<InstanceType<typeof MultilingualTextInput>>();
const descriptionRef = ref<InstanceType<typeof MultilingualTextInput>>();
const keywordsRef = ref<InstanceType<typeof MultilingualTextInput>>();
const accessInformationRef = ref<InstanceType<typeof MultilingualTextInput>>();
const modelDescriptionRef = ref<InstanceType<typeof MultilingualTextInput>>();
const measuredVariablesRef = ref<InstanceType<typeof MultilingualTextInput>>();
const urisRef = ref<InstanceType<typeof UriInput>>();
const mapRef = ref<InstanceType<typeof OpenLayersMap>>();

const name = ref<MultilingualContent[]>([]);
const nameAbbreviation = ref<MultilingualContent[]>([]);
const description = ref<MultilingualContent[]>([]);
const keywords = ref<MultilingualContent[]>([]);
const accessInformation = ref<MultilingualContent[]>([]);
const uris = ref<string[]>([]);
const researchAreasId = ref<number[]>([]);
const kind = ref<ResearchInfrastructureKind>();
const selectedTypes = ref<{ title: string, value: number }[]>([]);
const dateCommissioned = ref<FlexibleDate>();
const dateDecommissioned = ref<FlexibleDate>();
const manufacturerNames = ref<string[]>([]);
const modelName = ref("");
const modelDescription = ref<MultilingualContent[]>([]);
const measuredVariables = ref<MultilingualContent[]>([]);

const kinds = computed(() => getResearchInfrastructureKindsForGivenLocale());

const { requiredFieldRules } = useValidationUtils();

const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("requiredFieldMessage")];

// Types must be of the resource's kind, so a kind change drops the chosen ones.
watch(kind, (newKind, oldKind) => {
    if (oldKind !== undefined && newKind !== oldKind) {
        selectedTypes.value = [];
    }
});

const clearForm = () => {
    nameRef.value?.clearInput();
    nameAbbreviationRef.value?.clearInput();
    descriptionRef.value?.clearInput();
    keywordsRef.value?.clearInput();
    accessInformationRef.value?.clearInput();
    modelDescriptionRef.value?.clearInput();
    measuredVariablesRef.value?.clearInput();
    urisRef.value?.clearInput();
    mapRef.value?.clearInput();
    researchAreasId.value = [];
    kind.value = undefined;
    selectedTypes.value = [];
    dateCommissioned.value = undefined;
    dateDecommissioned.value = undefined;
    manufacturerNames.value = [];
    modelName.value = "";
};

// The map keeps its last coordinates after clearing, so only a filled address marks a location.
const getLocations = (): GeoLocation[] => {
    if (!mapRef.value?.address) {
        return [];
    }

    return [{
        latitude: mapRef.value.currentPosition.lat,
        longitude: mapRef.value.currentPosition.lon,
        address: mapRef.value.address
    }];
};

const submit = (stayOnPage: boolean) => {
    const isEquipment = kind.value === ResearchInfrastructureKind.EQUIPMENT;

    const newResearchInfrastructure: ResearchInfrastructureRequest = {
        internalIdentifiers: [],
        oldIds: [],
        mergedIds: [],
        name: name.value,
        nameAbbreviation: nameAbbreviation.value,
        description: description.value,
        keywords: keywords.value,
        researchAreasId: researchAreasId.value,
        uris: uris.value,
        kind: kind.value as ResearchInfrastructureKind,
        typeIds: selectedTypes.value.map(type => type.value),
        locations: getLocations(),
        accessInformation: accessInformation.value,
        manufacturerNames: isEquipment ? manufacturerNames.value : [],
        modelName: isEquipment && modelName.value ? modelName.value : undefined,
        modelDescription: isEquipment ? modelDescription.value : [],
        measuredVariables: isEquipment ? measuredVariables.value : [],
        dateCommissioned: dateCommissioned.value,
        dateDecommissioned: dateDecommissioned.value
    };

    ResearchInfrastructureService.createResearchInfrastructure(newResearchInfrastructure).then((response) => {
        emit("create", response.data);

        if (stayOnPage) {
            clearForm();
            error.value = false;
            snackbar.value = true;
        } else {
            router.push({ name: "researchInfrastructureLandingPage", params: { id: response.data.id } });
        }
    }).catch((axiosError: AxiosError<ErrorResponse>) => {
        const message = i18n.t(axiosError.response?.data.message as string);
        errorMessage.value = message !== axiosError.response?.data.message ? message : i18n.t("genericErrorMessage");
        error.value = true;
        snackbar.value = true;
    });
};

defineExpose({ isFormValid, submit });
</script>
