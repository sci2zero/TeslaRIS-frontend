<template>
    <v-form v-model="isBaseFormValid" class="flex flex-col gap-4" @submit.prevent>
        <research-infrastructure-autocomplete-search
            v-if="fixedOrganisationUnitId"
            v-model="selectedResearchInfrastructure"
            :label="$t('researchInfrastructureLabel')"
            required
        />
        <template v-else>
            <organisation-unit-autocomplete-search
                v-if="!enterExternalOU"
                v-model="selectedOrganisationUnit"
            />
            <multilingual-text-input
                v-else
                v-model="displayOrganisationUnit"
                :label="$t('externalOUNameLabel')"
                :initial-value="toMultilingualTextInput(displayOrganisationUnit, languageTags)"
            />
            <div>
                <v-btn color="blue darken-1" compact @click="toggleExternalOU">
                    {{ enterExternalOU ? $t("searchInSystemLabel") : $t("enterExternalOULabel") }}
                </v-btn>
            </div>
        </template>
        <ui-input
            v-model="contributionType"
            control="select"
            :label="$t('contributionTypeLabel') + '*'"
            :items="contributionTypes"
            item-title="title"
            item-value="value"
            :rules="requiredSelectionValueRules"
        />
        <person-autocomplete-search
            v-model="selectedContactPerson"
            disable-submission
            label="contactPersonLabel"
        />
        <div class="grid grid-cols-2 gap-4">
            <date-picker v-model="dateFrom" :label="$t('fromLabel')" color="primary" />
            <date-picker v-model="dateTo" :label="$t('toLabel')" color="primary" />
        </div>
        <multilingual-text-input
            v-model="contributionDescription"
            :label="$t('descriptionLabel')"
            :initial-value="toMultilingualTextInput(contributionDescription, languageTags)"
            is-area
        />
    </v-form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import DatePicker from '@/components/core/DatePicker.vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import OrganisationUnitAutocompleteSearch from '@/components/organisationUnit/OrganisationUnitAutocompleteSearch.vue';
import PersonAutocompleteSearch from '@/components/person/PersonAutocompleteSearch.vue';
import ResearchInfrastructureAutocompleteSearch from '@/components/researchInfrastructure/ResearchInfrastructureAutocompleteSearch.vue';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { getOrganisationUnitResearchInfrastructureContributionTypesForGivenLocale } from '@/i18n/organisationUnitResearchInfrastructureContributionType';
import { useLanguageTags } from '@/composables/useLanguageTags';
import type { MultilingualContent } from '@/models/Common';
import {
    OrganisationUnitResearchInfrastructureContributionType,
    type OrganisationUnitResearchInfrastructureContribution
} from '@/models/ResearchInfrastructureModel';

const props = defineProps<{
    presetContribution?: OrganisationUnitResearchInfrastructureContribution;
    nextOrderNumber?: number;
    fixedOrganisationUnitId?: number;
}>();

const emit = defineEmits<{
    (e: "create", payload: OrganisationUnitResearchInfrastructureContribution): void;
    (e: "update", payload: OrganisationUnitResearchInfrastructureContribution): void;
}>();

const i18n = useI18n();
const { languageTags } = useLanguageTags();
const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("mandatoryFieldError")];

const searchPlaceholder = { title: "", value: -1 };

const isBaseFormValid = ref(false);

const preset = props.presetContribution;

const enterExternalOU = ref(!!preset && !preset.organisationUnitId && (preset.displayOrganisationUnit?.length ?? 0) > 0);

const selectedOrganisationUnit = ref<{ title: string, value: number }>(preset?.organisationUnitId ? {
    title: returnCurrentLocaleContent(preset.organisationUnitName) as string,
    value: preset.organisationUnitId
} : { ...searchPlaceholder });

const displayOrganisationUnit = ref<MultilingualContent[]>(preset?.displayOrganisationUnit ?? []);

const selectedResearchInfrastructure = ref<{ title: string, value: number }>({ ...searchPlaceholder });

const contributionType = ref<OrganisationUnitResearchInfrastructureContributionType>(
    preset?.contributionType ?? OrganisationUnitResearchInfrastructureContributionType.OWNER
);

const selectedContactPerson = ref<{ title: string, value: number }>(preset?.contactPersonId ? {
    title: [preset.contactPersonName?.firstname, preset.contactPersonName?.lastname].filter(Boolean).join(" "),
    value: preset.contactPersonId
} : { ...searchPlaceholder });

const dateFrom = ref<string | undefined>(preset?.dateFrom);
const dateTo = ref<string | undefined>(preset?.dateTo);
const contributionDescription = ref<MultilingualContent[]>(preset?.contributionDescription ?? []);

const contributionTypes = computed(() => getOrganisationUnitResearchInfrastructureContributionTypesForGivenLocale());

const toggleExternalOU = () => {
    enterExternalOU.value = !enterExternalOU.value;

    if (enterExternalOU.value) {
        selectedOrganisationUnit.value = { ...searchPlaceholder };
    } else {
        displayOrganisationUnit.value = [];
    }
};

const organisationUnitId = computed(() => {
    if (props.fixedOrganisationUnitId) {
        return props.fixedOrganisationUnitId;
    }

    return !enterExternalOU.value && selectedOrganisationUnit.value?.value > 0 ? selectedOrganisationUnit.value.value : undefined;
});

const researchInfrastructureId = computed(() =>
    selectedResearchInfrastructure.value?.value > 0 ? selectedResearchInfrastructure.value.value : undefined
);

const hasOrganisation = computed(() =>
    !!organisationUnitId.value ||
    (enterExternalOU.value && displayOrganisationUnit.value.some(name => name.content?.trim()))
);

const isFormValid = computed(() =>
    isBaseFormValid.value && hasOrganisation.value && (!props.fixedOrganisationUnitId || !!researchInfrastructureId.value)
);

const submit = () => {
    const contribution: OrganisationUnitResearchInfrastructureContribution = {
        researchInfrastructureId: props.fixedOrganisationUnitId ? researchInfrastructureId.value : undefined,
        organisationUnitId: organisationUnitId.value,
        displayOrganisationUnit: enterExternalOU.value ? displayOrganisationUnit.value : [],
        contributionDescription: contributionDescription.value ?? [],
        contributionType: contributionType.value,
        orderNumber: preset?.orderNumber ?? props.nextOrderNumber ?? 1,
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
        contactPersonId: selectedContactPerson.value?.value > 0 ? selectedContactPerson.value.value : undefined,
        isMainContributor: preset?.isMainContributor,
        favorite: preset?.favorite,
        uris: preset?.uris
    };

    if (preset) {
        emit("update", contribution);
    } else {
        emit("create", contribution);
    }
};

defineExpose({
    submit,
    isFormValid
});
</script>
