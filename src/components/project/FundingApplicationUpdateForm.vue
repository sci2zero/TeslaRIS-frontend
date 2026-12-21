<template>
    <v-form v-model="isFormValid" @submit.prevent>
        <v-row>
            <v-col>
                <project-autocomplete-search v-model="selectedProject" />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <funding-call-autocomplete-search
                    v-model="selectedFundingCall"
                    required
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <person-autocomplete-search
                    v-model="submitter"
                    label="submitterLabel"
                    :required="false" />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <monetary-amount-input
                    ref="requestedAmountRef"
                    :preset-amount="presetFundingApplication?.requestedAmount"
                    @update:model-value="requestedAmount = $event" />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <multilingual-text-input
                    ref="descriptionRef"
                    v-model="description"
                    :label="$t('descriptionLabel')"
                    is-area
                    :initial-value="toMultilingualTextInput(presetFundingApplication?.description, languageTags)" />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <multilingual-text-input
                    ref="responseSummaryRef"
                    v-model="responseSummary"
                    :label="$t('responseSummaryLabel')"
                    is-area
                    :initial-value="toMultilingualTextInput(presetFundingApplication?.responseSummary, languageTags)" />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="12">
                <flexible-date-picker v-model="submissionDate" :label="$t('submissionDateLabel')" />
            </v-col>
            <v-col cols="12">
                <flexible-date-picker v-model="decisionDate" :label="$t('dateOfDecisionLabel')" />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="12">
                <flexible-date-picker v-model="reviewDateFrom" :label="$t('reviewStartedLabel')" />
            </v-col>
            <v-col cols="12">
                <flexible-date-picker v-model="reviewDateTo" :label="$t('reviewEndedLabel')" :additional-rules="reviewDateToAfterReviewDateFromRules" />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="12">
                <flexible-date-picker v-model="revisedProposalOrNextRoundDeadlineDate" :label="$t('deadlineForRequestedChangesLabel')" />
            </v-col>
            <v-col cols="6">
                <ui-input
                    v-model="result"
                    control="select"
                    :label="$t('resultLabel')"
                    :items="resultOptions"
                    item-title="title"
                    item-value="value"
                    clearable />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <funding-application-autocomplete-search
                    v-model="selectedRevisedFundingApplication"
                    label="revisedFundingApplicationLabel"
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <funding-autocomplete-search
                    v-model="selectedFunding"
                    label="approvedFundingLabel"
                />
            </v-col>
        </v-row>

        <v-row>
            <p class="required-fields-message">
                {{ $t("requiredFieldsMessage") }}
            </p>
        </v-row>
    </v-form>
</template>

<script setup lang="ts">
import { useValidationUtils } from '@/utils/ValidationUtils';
import UiInput from "@/components/ui/input/Input.vue";
import {computed, ref, watch} from 'vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import MonetaryAmountInput from '@/components/core/MonetaryAmountInput.vue';
import PersonAutocompleteSearch from '@/components/person/PersonAutocompleteSearch.vue';
import ProjectAutocompleteSearch from '@/components/project/ProjectAutocompleteSearch.vue';
import FundingCallAutocompleteSearch from '@/components/project/FundingCallAutocompleteSearch.vue';
import FundingAutocompleteSearch from '@/components/project/FundingAutocompleteSearch.vue';
import FundingApplicationAutocompleteSearch from '@/components/project/FundingApplicationAutocompleteSearch.vue';
import {returnCurrentLocaleContent, toMultilingualTextInput} from '@/i18n/MultilingualContentUtil';
import {useLanguageTags} from '@/composables/useLanguageTags';
import type { FlexibleDate, MonetaryAmount, MultilingualContent } from '@/models/Common';
import {type FundingApplication, FundingApplicationResult} from '@/models/FundingApplicationModel';
import {getFundingApplicationResultsForGivenLocale} from '@/i18n/fundingApplicationResult';
import PersonService from '@/services/PersonService';
import ProjectService from '@/services/project/ProjectService';
import FundingCallService from '@/services/project/FundingCallService';
import FundingService from '@/services/project/FundingService';
import FundingApplicationService from '@/services/project/FundingApplicationService';

const props = defineProps<{
  presetFundingApplication: FundingApplication | undefined;
}>();

const emit = defineEmits<{
  (e: "update", payload: any): void;
}>();

const isFormValid = ref(false);
const { languageTags } = useLanguageTags();

const requestedAmountRef = ref<typeof MonetaryAmountInput>();
const descriptionRef = ref<typeof MultilingualTextInput>();
const responseSummaryRef = ref<typeof MultilingualTextInput>();

const searchPlaceholder = { title: "", value: -1 };

const selectedProject = ref<{ title: string, value: number }>({ ...searchPlaceholder });
const selectedFundingCall = ref<{ title: string, value: number }>({ ...searchPlaceholder });
const selectedFunding = ref<{ title: string, value: number }>({ ...searchPlaceholder });
const selectedRevisedFundingApplication = ref<{ title: string, value: number }>({ ...searchPlaceholder });

const submitter = ref<{ title: string, value: number } | undefined>(undefined);
const submitterId = ref<number | undefined>(props.presetFundingApplication?.submitterId);

const requestedAmount = ref<MonetaryAmount | undefined>(props.presetFundingApplication?.requestedAmount);
const description = ref<MultilingualContent[]>([]);
const responseSummary = ref<MultilingualContent[]>([]);

const submissionDate = ref<FlexibleDate | undefined>(props.presetFundingApplication?.submissionDate ?? undefined);
const reviewDateFrom = ref<FlexibleDate | undefined>(props.presetFundingApplication?.reviewDateFrom ?? undefined);
const reviewDateTo = ref<FlexibleDate | undefined>(props.presetFundingApplication?.reviewDateTo ?? undefined);
const { flexibleDateRangeRules } = useValidationUtils();
const reviewDateToAfterReviewDateFromRules = flexibleDateRangeRules(() => reviewDateFrom.value, () => reviewDateTo.value);
const decisionDate = ref<FlexibleDate | undefined>(props.presetFundingApplication?.decisionDate ?? undefined);
const revisedProposalOrNextRoundDeadlineDate = ref<FlexibleDate | undefined>(props.presetFundingApplication?.revisedProposalOrNextRoundDeadlineDate ?? undefined);

const result = ref<FundingApplicationResult | undefined>(props.presetFundingApplication?.result);
const resultOptions = computed(() => getFundingApplicationResultsForGivenLocale());

if (props.presetFundingApplication?.submitterId) {
    PersonService.readPerson(props.presetFundingApplication.submitterId).then((response) => {
        submitter.value = {
            title: `${response.data.personName.firstname} ${response.data.personName.lastname}`,
            value: props.presetFundingApplication?.submitterId as number
        };
    });
}

const resolvePresetSelections = () => {
    const projectId = props.presetFundingApplication?.projectId;
    selectedProject.value = { ...searchPlaceholder };
    if (projectId) {
        ProjectService.readProject(projectId).then((response) => {
            selectedProject.value = { title: returnCurrentLocaleContent(response.data.name) as string, value: projectId };
        });
    }

    const fundingCallId = props.presetFundingApplication?.fundingCallId;
    selectedFundingCall.value = { ...searchPlaceholder };
    if (fundingCallId) {
        FundingCallService.readFundingCall(fundingCallId).then((response) => {
            selectedFundingCall.value = { title: returnCurrentLocaleContent(response.data.name) as string, value: fundingCallId };
        });
    }

    const fundingId = props.presetFundingApplication?.fundingId;
    selectedFunding.value = { ...searchPlaceholder };
    if (fundingId) {
        FundingService.readFunding(fundingId).then((response) => {
            selectedFunding.value = {
                title: returnCurrentLocaleContent(response.data.name) ?? `#${fundingId}`,
                value: fundingId
            };
        });
    }

    const revisedFundingApplicationId = props.presetFundingApplication?.revisedFundingApplicationId;
    selectedRevisedFundingApplication.value = { ...searchPlaceholder };
    if (revisedFundingApplicationId) {
        FundingApplicationService.readFundingApplication(revisedFundingApplicationId).then((response) => {
            selectedRevisedFundingApplication.value = {
                title: returnCurrentLocaleContent(response.data.description) ?? `#${revisedFundingApplicationId}`,
                value: revisedFundingApplicationId
            };
        });
    }
};

resolvePresetSelections();

watch(submitter, () => {
    const selectedId = submitter.value?.value;
    submitterId.value = selectedId && selectedId > 0 ? selectedId : undefined;
});

watch(() => props.presetFundingApplication, () => {
    if (props.presetFundingApplication) {
        refreshForm();
    }
});

const refreshForm = () => {
    resolvePresetSelections();
    submitterId.value = props.presetFundingApplication?.submitterId;

    submissionDate.value = props.presetFundingApplication?.submissionDate ?? undefined;
    reviewDateFrom.value = props.presetFundingApplication?.reviewDateFrom ?? undefined;
    reviewDateTo.value = props.presetFundingApplication?.reviewDateTo ?? undefined;
    decisionDate.value = props.presetFundingApplication?.decisionDate ?? undefined;
    revisedProposalOrNextRoundDeadlineDate.value = props.presetFundingApplication?.revisedProposalOrNextRoundDeadlineDate ?? undefined;

    result.value = props.presetFundingApplication?.result;

    requestedAmountRef.value?.setValue(props.presetFundingApplication?.requestedAmount);

    descriptionRef.value?.clearInput();
    description.value = props.presetFundingApplication?.description as MultilingualContent[];

    responseSummaryRef.value?.clearInput();
    responseSummary.value = props.presetFundingApplication?.responseSummary as MultilingualContent[];

    descriptionRef.value?.forceRefreshModelValue(toMultilingualTextInput(description.value, languageTags.value));
    responseSummaryRef.value?.forceRefreshModelValue(toMultilingualTextInput(responseSummary.value, languageTags.value));

    if (props.presetFundingApplication?.submitterId) {
        PersonService.readPerson(props.presetFundingApplication.submitterId).then((response) => {
            submitter.value = {
                title: `${response.data.personName.firstname} ${response.data.personName.lastname}`,
                value: props.presetFundingApplication?.submitterId as number
            };
        });
    }
};

const submit = () => {
    const updatedFundingApplication = {
        projectId: selectedProject.value.value > 0 ? selectedProject.value.value : undefined,
        fundingCallId: selectedFundingCall.value.value,
        revisedFundingApplicationId: selectedRevisedFundingApplication.value.value > 0 ? selectedRevisedFundingApplication.value.value : undefined,
        fundingId: selectedFunding.value.value > 0 ? selectedFunding.value.value : undefined,
        submitterId: submitterId.value,
        requestedAmount: requestedAmount.value,
        description: description.value,
        responseSummary: responseSummary.value,
        submissionDate: submissionDate.value,
        reviewDateFrom: reviewDateFrom.value,
        reviewDateTo: reviewDateTo.value,
        decisionDate: decisionDate.value,
        revisedProposalOrNextRoundDeadlineDate: revisedProposalOrNextRoundDeadlineDate.value,
        result: result.value
    };

    emit("update", updatedFundingApplication);
};

defineExpose({
    submit,
    isFormValid,
    refreshForm
});
</script>
