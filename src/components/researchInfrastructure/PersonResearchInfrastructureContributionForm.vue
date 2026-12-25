<template>
    <v-form v-model="isBaseFormValid" class="flex flex-col gap-4" @submit.prevent>
        <research-infrastructure-autocomplete-search
            v-if="selectsResearchInfrastructure"
            v-model="selectedResearchInfrastructure"
            :label="$t('researchInfrastructureLabel')"
            required
        />
        <person-contribution-base
            :basic="false"
            :required="false"
            :allow-external-associate="!fixedPersonId"
            :lock-search-field="!!fixedPersonId"
            :is-update="presetContribution !== undefined || !!fixedPersonId"
            :preset-contribution-value="contribution"
            @set-input="contribution = $event"
        />
        <ui-input
            v-model="contributionType"
            control="select"
            :label="$t('contributionTypeLabel') + '*'"
            :items="contributionTypes"
            item-title="title"
            item-value="value"
            :rules="requiredSelectionValueRules"
        />
    </v-form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import UiInput from '@/components/ui/input/Input.vue';
import PersonContributionBase from '@/components/core/PersonContributionBase.vue';
import ResearchInfrastructureAutocompleteSearch from '@/components/researchInfrastructure/ResearchInfrastructureAutocompleteSearch.vue';
import { getPersonResearchInfrastructureContributionTypesForGivenLocale } from '@/i18n/personResearchInfrastructureContributionType';
import {
    PersonResearchInfrastructureContributionType,
    type PersonResearchInfrastructureContribution
} from '@/models/ResearchInfrastructureModel';

const props = defineProps<{
    presetContribution?: PersonResearchInfrastructureContribution;
    nextOrderNumber?: number;
    fixedPersonId?: number;
}>();

const emit = defineEmits<{
    (e: "create", payload: PersonResearchInfrastructureContribution): void;
    (e: "update", payload: PersonResearchInfrastructureContribution): void;
}>();

const i18n = useI18n();
const requiredSelectionValueRules = [(v: any) => (v !== undefined && v !== null) || i18n.t("mandatoryFieldError")];

const isBaseFormValid = ref(false);

const contribution = ref<any>(props.presetContribution ? {
    personId: props.presetContribution.personId,
    description: props.presetContribution.contributionDescription,
    affiliationStatement: props.presetContribution.displayAffiliationStatement,
    selectedOtherName: [
        props.presetContribution.personName?.firstname,
        props.presetContribution.personName?.otherName,
        props.presetContribution.personName?.lastname
    ],
    institutionIds: props.presetContribution.institutionIds,
    dateFrom: props.presetContribution.dateFrom,
    dateTo: props.presetContribution.dateTo,
    researchAreas: props.presetContribution.researchAreas,
    researchAreasId: props.presetContribution.researchAreas?.map(researchArea => researchArea.id)
} : props.fixedPersonId ? {
    personId: props.fixedPersonId,
    description: [],
    affiliationStatement: [],
    selectedOtherName: [],
    institutionIds: []
} : {});

const selectsResearchInfrastructure = computed(() => !!props.fixedPersonId && !props.presetContribution);

const selectedResearchInfrastructure = ref<{ title: string, value: number }>({ title: "", value: -1 });

const researchInfrastructureId = computed(() =>
    selectedResearchInfrastructure.value?.value > 0 ? selectedResearchInfrastructure.value.value : undefined
);

const contributionType = ref<PersonResearchInfrastructureContributionType>(
    props.presetContribution?.contributionType ?? PersonResearchInfrastructureContributionType.USER
);

const contributionTypes = computed(() => getPersonResearchInfrastructureContributionTypesForGivenLocale());

const hasContributor = computed(() => {
    const hasPerson = contribution.value.personId > 0;
    const hasTypedName = (contribution.value.selectedOtherName ?? [])
        .slice(0, 3)
        .some((namePart: string | undefined) => namePart);

    return hasPerson || hasTypedName;
});

const isFormValid = computed(() =>
    isBaseFormValid.value && hasContributor.value && (!selectsResearchInfrastructure.value || !!researchInfrastructureId.value)
);

const submit = () => {
    const otherName = contribution.value.selectedOtherName;

    const personResearchInfrastructureContribution: PersonResearchInfrastructureContribution = {
        personId: contribution.value.personId > 0 ? contribution.value.personId : undefined,
        contributionDescription: contribution.value.description ?? [],
        displayAffiliationStatement: contribution.value.affiliationStatement ?? [],
        orderNumber: props.presetContribution?.orderNumber ?? props.nextOrderNumber ?? 1,
        personName: otherName ? {
            firstname: otherName[0],
            otherName: otherName[1],
            lastname: otherName[2],
            dateFrom: otherName[3],
            dateTo: otherName[4]
        } : undefined,
        institutionIds: contribution.value.institutionIds ?? [],
        researchAreasId: contribution.value.researchAreasId ?? [],
        dateFrom: contribution.value.dateFrom || undefined,
        dateTo: contribution.value.dateTo || undefined,
        contributionType: contributionType.value,
        researchInfrastructureId: selectsResearchInfrastructure.value ? researchInfrastructureId.value : undefined
    } as PersonResearchInfrastructureContribution;

    if (props.presetContribution) {
        emit("update", personResearchInfrastructureContribution);
    } else {
        emit("create", personResearchInfrastructureContribution);
    }
};

defineExpose({
    submit,
    isFormValid
});
</script>
