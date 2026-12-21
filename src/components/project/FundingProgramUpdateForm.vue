<template>
    <v-form v-model="isFormValid" @submit.prevent>
        <v-row>
            <v-col>
                <multilingual-text-input
                    ref="nameRef"
                    v-model="name"
                    :rules="requiredFieldRules"
                    :label="$t('nameLabel') + '*'"
                    :initial-value="toMultilingualTextInput(presetFundingProgram?.name, languageTags)"
                />
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <multilingual-text-input
                    ref="nameAbbreviationRef"
                    v-model="nameAbbreviation"
                    :label="$t('nameAbbreviationLabel')"
                    :initial-value="toMultilingualTextInput(presetFundingProgram?.nameAbbreviation, languageTags)"
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <organisation-unit-autocomplete-search
                    v-model="selectedFunder"
                    label="funderLabel"
                    required
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <ui-input
                    v-model="selectedFundingTypes"
                    control="select"
                    :label="$t('fundingTypesLabel')"
                    :items="fundingTypeOptions"
                    item-title="title"
                    item-value="value"
                    multiple
                    chips
                    closable-chips
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="12">
                <flexible-date-picker v-model="dateFrom" :label="$t('dateFromLabel')" />
            </v-col>
            <v-col cols="12">
                <flexible-date-picker v-model="dateTo" :label="$t('dateToLabel')" :additional-rules="dateToAfterDateFromRules" />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <monetary-amount-input
                    ref="totalAmountRef"
                    :preset-amount="props.presetFundingProgram?.totalAmount"
                    @update:model-value="totalAmount = $event"
                />
            </v-col>
        </v-row>

        <v-row>
            <v-col>
                <uri-input ref="urisRef" v-model="uris" />
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="6">
                <ui-checkbox
                    v-model="oaMandated"
                    :label="$t('oaMandatedLabel')"
                />
            </v-col>
            <v-col v-if="oaMandated" cols="6">
                <ui-input
                    v-model="oaMandateUrl"
                    :label="$t('oaMandateUrlLabel')"
                    :placeholder="$t('oaMandateUrlLabel')"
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
import UiInput from "@/components/ui/input/Input.vue";
import UiCheckbox from "@/components/ui/checkbox/Checkbox.vue";
import { ref, computed, watch } from 'vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import UriInput from '@/components/core/UriInput.vue';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import MonetaryAmountInput from '@/components/core/MonetaryAmountInput.vue';
import OrganisationUnitAutocompleteSearch from '@/components/organisationUnit/OrganisationUnitAutocompleteSearch.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import type { FundingProgram, FundingType } from '@/models/FundingModel';
import { getFundingTypesForGivenLocale } from '@/i18n/fundingType';
import type { FlexibleDate, MonetaryAmount, MultilingualContent } from '@/models/Common';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { useValidationUtils } from '@/utils/ValidationUtils';

const props = defineProps<{
    presetFundingProgram: FundingProgram | undefined;
}>();

const emit = defineEmits<{
    (e: "update", payload: any): void;
}>();

const isFormValid = ref(false);
const { languageTags } = useLanguageTags();

const { requiredFieldRules, flexibleDateRangeRules } = useValidationUtils();
const dateToAfterDateFromRules = flexibleDateRangeRules(() => dateFrom.value, () => dateTo.value);

const nameRef = ref<typeof MultilingualTextInput>();
const nameAbbreviationRef = ref<typeof MultilingualTextInput>();
const urisRef = ref<typeof UriInput>();
const totalAmountRef = ref<typeof MonetaryAmountInput>();

const name = ref<any>([]);
const nameAbbreviation = ref<any>([]);
const dateFrom = ref<FlexibleDate | undefined>(props.presetFundingProgram?.dateFrom ?? undefined);
const dateTo = ref<FlexibleDate | undefined>(props.presetFundingProgram?.dateTo ?? undefined);
const uris = ref<string[]>(props.presetFundingProgram?.uris as string[] ?? []);
const oaMandated = ref<boolean>(props.presetFundingProgram?.oaMandated ?? false);
const oaMandateUrl = ref(props.presetFundingProgram?.oaMandateUrl);

const fundingTypeOptions = computed(() => getFundingTypesForGivenLocale());
const selectedFundingTypes = ref<FundingType[]>(props.presetFundingProgram?.fundingTypes ?? []);

const totalAmount = ref<MonetaryAmount | undefined>(props.presetFundingProgram?.totalAmount);

const selectedFunder = ref<{ title: string, value: number }>({
    title: returnCurrentLocaleContent(props.presetFundingProgram?.funderName) ?? "",
    value: props.presetFundingProgram?.funderId as number
});

watch(() => props.presetFundingProgram, () => {
    if (props.presetFundingProgram) {
        refreshForm();
    }
});

const refreshForm = () => {
    dateFrom.value = props.presetFundingProgram?.dateFrom ?? undefined;
    dateTo.value = props.presetFundingProgram?.dateTo ?? undefined;
    oaMandated.value = props.presetFundingProgram?.oaMandated ?? false;
    oaMandateUrl.value = props.presetFundingProgram?.oaMandateUrl;
    selectedFundingTypes.value = props.presetFundingProgram?.fundingTypes ?? [];
    totalAmountRef.value?.setValue(props.presetFundingProgram?.totalAmount);

    selectedFunder.value = {
        title: returnCurrentLocaleContent(props.presetFundingProgram?.funderName) ?? "",
        value: props.presetFundingProgram?.funderId as number
    };

    nameRef.value?.clearInput();
    name.value = props.presetFundingProgram?.name as MultilingualContent[];

    nameAbbreviationRef.value?.clearInput();
    nameAbbreviation.value = props.presetFundingProgram?.nameAbbreviation as MultilingualContent[];

    urisRef.value?.refreshModelValue(props.presetFundingProgram?.uris as string[] ?? []);
    uris.value = props.presetFundingProgram?.uris as string[] ?? [];

    nameRef.value?.forceRefreshModelValue(toMultilingualTextInput(name.value, languageTags.value));
    nameAbbreviationRef.value?.forceRefreshModelValue(toMultilingualTextInput(nameAbbreviation.value, languageTags.value));
};

const submit = () => {
    const updatedFundingProgram = {
        name: name.value,
        nameAbbreviation: nameAbbreviation.value,
        funderId: selectedFunder.value?.value,
        fundingTypes: selectedFundingTypes.value,
        dateFrom: dateFrom.value,
        dateTo: dateTo.value,
        totalAmount: totalAmount.value,
        uris: uris.value,
        oaMandated: oaMandated.value,
        oaMandateUrl: oaMandated.value ? oaMandateUrl.value : undefined
    };

    emit("update", updatedFundingProgram);
};

defineExpose({
    submit,
    isFormValid,
    refreshForm
});
</script>
