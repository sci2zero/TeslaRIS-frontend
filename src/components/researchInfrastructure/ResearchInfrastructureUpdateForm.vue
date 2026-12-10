<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-4" @submit.prevent>
        <multilingual-text-input
            ref="nameRef"
            v-model="name"
            :rules="requiredFieldRules"
            :label="$t('nameLabel') + '*'"
            :initial-value="toMultilingualTextInput(presetResearchInfrastructure?.name, languageTags)"
        />
        <multilingual-text-input
            ref="nameAbbreviationRef"
            v-model="nameAbbreviation"
            :label="$t('nameAbbreviationLabel')"
            :initial-value="toMultilingualTextInput(presetResearchInfrastructure?.nameAbbreviation, languageTags)"
        />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
        </div>
        <flexible-date-picker
            v-model="dateCommissioned"
            :label="$t('dateCommissionedLabel')"
        />
        <flexible-date-picker
            v-model="dateDecommissioned"
            :label="$t('dateDecommissionedLabel')"
        />
        <uri-input ref="urisRef" v-model="uris" />
        <open-layers-map
            ref="mapRef"
            :read-only="false"
            :init-coordinates="presetCoordinates"
            :init-address="presetLocation?.address"
        />
    </v-form>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import UriInput from '@/components/core/UriInput.vue';
import OpenLayersMap from '@/components/core/OpenLayersMap.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import ResearchInfrastructureTypeAutocompleteSearch from './ResearchInfrastructureTypeAutocompleteSearch.vue';
import { useValidationUtils } from '@/utils/ValidationUtils';
import { useLanguageTags } from '@/composables/useLanguageTags';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureKindsForGivenLocale } from '@/i18n/researchInfrastructureKind';
import type { ResearchInfrastructureKind, ResearchInfrastructureResponse } from '@/models/ResearchInfrastructureModel';
import type { FlexibleDate, MultilingualContent } from '@/models/Common';
import type { GeoLocation } from '@/models/OrganisationUnitModel';

type TypeOption = { title: string, value: number };

const props = defineProps<{
    presetResearchInfrastructure: ResearchInfrastructureResponse | undefined;
}>();

const emit = defineEmits<{
    (e: "update", payload: Partial<ResearchInfrastructureResponse>): void;
}>();

const i18n = useI18n();
const { languageTags } = useLanguageTags();
const { requiredFieldRules } = useValidationUtils();
const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("requiredFieldMessage")];

const isFormValid = ref(false);

const nameRef = ref<typeof MultilingualTextInput>();
const nameAbbreviationRef = ref<typeof MultilingualTextInput>();
const urisRef = ref<InstanceType<typeof UriInput>>();
const mapRef = ref<InstanceType<typeof OpenLayersMap>>();

const toTypeOptions = (preset?: ResearchInfrastructureResponse): TypeOption[] =>
    (preset?.types ?? []).map(type => ({ title: returnCurrentLocaleContent(type.name) as string, value: type.id }));

const name = ref<any>([]);
const nameAbbreviation = ref<any>([]);
const kind = ref<ResearchInfrastructureKind | undefined>(props.presetResearchInfrastructure?.kind);
const selectedTypes = ref<TypeOption[]>(toTypeOptions(props.presetResearchInfrastructure));
const dateCommissioned = ref<FlexibleDate | undefined>(props.presetResearchInfrastructure?.dateCommissioned);
const dateDecommissioned = ref<FlexibleDate | undefined>(props.presetResearchInfrastructure?.dateDecommissioned);
const uris = ref<string[]>(props.presetResearchInfrastructure?.uris ?? []);

const kinds = computed(() => getResearchInfrastructureKindsForGivenLocale());

// The form edits a single location for now.
const presetLocation = computed(() => props.presetResearchInfrastructure?.locations?.[0]);
const presetCoordinates = computed(() =>
    presetLocation.value?.latitude && presetLocation.value?.longitude ?
        [presetLocation.value.longitude, presetLocation.value.latitude] : undefined
);

// Types must be of the resource's kind, so a kind change drops the chosen ones.
watch(kind, (newKind, oldKind) => {
    if (oldKind !== undefined && newKind !== oldKind) {
        selectedTypes.value = [];
    }
});

watch(() => props.presetResearchInfrastructure, () => {
    if (props.presetResearchInfrastructure) {
        refreshForm();
    }
});

const refreshForm = () => {
    const preset = props.presetResearchInfrastructure;

    kind.value = preset?.kind;
    selectedTypes.value = toTypeOptions(preset);
    dateCommissioned.value = preset?.dateCommissioned;
    dateDecommissioned.value = preset?.dateDecommissioned;

    nameRef.value?.clearInput();
    name.value = preset?.name as MultilingualContent[];
    nameAbbreviationRef.value?.clearInput();
    nameAbbreviation.value = preset?.nameAbbreviation as MultilingualContent[];

    urisRef.value?.refreshModelValue(preset?.uris ?? []);
    uris.value = preset?.uris ?? [];

    nameRef.value?.forceRefreshModelValue(toMultilingualTextInput(name.value, languageTags.value));
    nameAbbreviationRef.value?.forceRefreshModelValue(toMultilingualTextInput(nameAbbreviation.value, languageTags.value));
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

const submit = () => {
    emit("update", {
        name: name.value,
        nameAbbreviation: nameAbbreviation.value,
        kind: kind.value as ResearchInfrastructureKind,
        typeIds: selectedTypes.value.map(type => type.value),
        dateCommissioned: dateCommissioned.value,
        dateDecommissioned: dateDecommissioned.value,
        uris: uris.value,
        locations: getLocations()
    });
};

defineExpose({
    submit,
    isFormValid,
    refreshForm
});
</script>
