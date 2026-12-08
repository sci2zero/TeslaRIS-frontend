<template>
    <v-form v-model="isFormValid" @submit.prevent>
        <v-row>
            <v-col cols="12">
                <v-row>
                    <v-col cols="12">
                        <i-d-f-funding-metadata-prepopulator
                            @metadata-fetched="populateMetadata"
                            @update:doi="(value: string) => doi = value"
                        />
                    </v-col>
                </v-row>

                <!-- Project -->
                <v-row v-if="!presetProject">
                    <v-col cols="12">
                        <project-autocomplete-search v-model="selectedProject" />
                    </v-col>
                </v-row>

                <!-- Funding Call -->
                <v-row v-if="!presetFundingCallId">
                    <v-col cols="12">
                        <funding-call-autocomplete-search v-model="selectedFundingCall" />
                    </v-col>
                </v-row>

                <!-- Funder -->
                <v-row>
                    <v-col cols="12">
                        <organisation-unit-autocomplete-search
                            ref="funderRef"
                            v-model="selectedFunder"
                            label="funderLabel"
                            allow-manual-clearing
                        />
                    </v-col>
                </v-row>

                <!-- Name* -->
                <v-row>
                    <v-col>
                        <multilingual-text-input
                            ref="nameRef"
                            v-model="name"
                            :rules="requiredFieldRules"
                            :label="$t('nameLabel') + '*'"
                            :initial-value="toMultilingualTextInput(presetProject?.name, languageTags)"
                        />
                    </v-col>
                </v-row>

                <!-- Name Abbreviation -->
                <v-row>
                    <v-col>
                        <multilingual-text-input
                            ref="nameAbbreviationRef"
                            v-model="nameAbbreviation"
                            :label="$t('nameAbbreviationLabel')"
                            :initial-value="toMultilingualTextInput(presetProject?.nameAbbreviation, languageTags)"
                        />
                    </v-col>
                </v-row>

                <!-- Grant Agreement ID -->
                <v-row v-if="canBeUpdated(ApplicableEntityType.FUNDING, 'grantAgreementId')">
                    <v-col cols="12">
                        <ui-input
                            v-model="grantAgreementId"
                            :label="$t('grantAgreementIdLabel')"
                            :placeholder="$t('grantAgreementIdLabel')"
                        />
                    </v-col>
                </v-row>

                <!-- Funding Types -->
                <v-row>
                    <v-col cols="12">
                        <ui-input
                            v-model="selectedFundingTypes"
                            control="select"
                            :items="fundingTypes"
                            :label="$t('fundingTypesLabel') + '*'"
                            :rules="requiredSelectionRules"
                            multiple
                            return-object
                        />
                    </v-col>
                </v-row>

                <!-- Funding Location -->
                <v-row>
                    <v-col cols="12">
                        <ui-input
                            v-model="fundingLocationType"
                            control="select"
                            :items="fundingLocationTypes"
                            :label="$t('fundingLocationTypeLabel')"
                            item-title="title"
                            item-value="value"
                            clearable
                        />
                    </v-col>
                </v-row>

                <!-- Start Date / End Date -->
                <v-row>
                    <v-col cols="12" sm="6">
                        <ui-input
                            v-model="dateFrom"
                            :label="$t('dateFromLabel')"
                            type="date"
                        />
                    </v-col>
                    <v-col cols="12" sm="6">
                        <ui-input
                            v-model="dateTo"
                            :label="$t('dateToLabel')"
                            type="date"
                        />
                    </v-col>
                </v-row>

                <!-- Monetary Amount -->
                <monetary-amount-input
                    ref="monetaryAmountRef"
                    v-model="amount"
                    :required="false"
                />

                <!-- Additional Fields Toggle -->
                <v-btn color="blue darken-1" @click="additionalFields = !additionalFields">
                    {{ $t("additionalFieldsLabel") }} {{ additionalFields ? "▲" : "▼" }}
                </v-btn>

                <v-container v-if="additionalFields">
                    <!-- Description -->
                    <v-row>
                        <v-col>
                            <multilingual-text-input
                                ref="descriptionRef"
                                v-model="description"
                                is-area
                                :label="$t('descriptionLabel')"
                                :initial-value="toMultilingualTextInput(presetProject?.description, languageTags)"
                            />
                        </v-col>
                    </v-row>

                    <!-- Keywords -->
                    <v-row>
                        <v-col>
                            <multilingual-text-input
                                ref="keywordsRef"
                                v-model="keywords"
                                is-area
                                :label="$t('keywordsLabel')"
                                :initial-value="toMultilingualTextInput(presetProject?.keywords, languageTags)"
                            />
                        </v-col>
                    </v-row>

                    <!-- URIs -->
                    <v-row>
                        <v-col>
                            <uri-input ref="urisRef" v-model="uris" />
                        </v-col>
                    </v-row>

                    <!-- Submitted On / Awarded On -->
                    <v-row>
                        <v-col cols="12" sm="6">
                            <ui-input
                                v-model="dateSubmitted"
                                :label="$t('dateSubmittedLabel')"
                                type="date"
                            />
                        </v-col>
                        <v-col cols="12" sm="6">
                            <ui-input
                                v-model="dateAwarded"
                                :label="$t('dateAwardedLabel')"
                                type="date"
                            />
                        </v-col>
                    </v-row>

                    <!-- Boolean flags -->
                    <v-row>
                        <v-col cols="12" sm="6" md="3">
                            <ui-checkbox v-model="competitive" :label="$t('competitiveLabel')" />
                        </v-col>
                        <v-col cols="12" sm="6" md="3">
                            <ui-checkbox v-model="renewable" :label="$t('renewableLabel')" />
                        </v-col>
                        <v-col cols="12" sm="6" md="3">
                            <ui-checkbox v-model="internalInvestment" :label="$t('internalInvestmentLabel')" />
                        </v-col>
                        <v-col cols="12" sm="6" md="3">
                            <ui-checkbox v-model="oaMandated" :label="$t('oaMandatedLabel')" />
                        </v-col>
                    </v-row>

                    <!-- OA Mandate URL -->
                    <v-row v-if="oaMandated">
                        <v-col cols="12">
                            <ui-input
                                v-model="oaMandateUrl"
                                :label="$t('oaMandateUrlLabel')"
                                :placeholder="$t('oaMandateUrlLabel')"
                            />
                        </v-col>
                    </v-row>
                </v-container>
            </v-col>
        </v-row>

        <v-row>
            <p class="required-fields-message">
                {{ $t("requiredFieldsMessage") }}
            </p>
        </v-row>
    </v-form>

    <toast v-model="snackbar" :message="!error ? $t('savedMessage') : errorMessage" />
</template>

<script setup lang="ts">
import UiInput from "@/components/ui/input/Input.vue";
import UiCheckbox from "@/components/ui/checkbox/Checkbox.vue";
import {ref, computed, nextTick, type PropType} from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import UriInput from '@/components/core/UriInput.vue';
import Toast from '@/components/core/Toast.vue';
import { useValidationUtils } from '@/utils/ValidationUtils';
import { sanitizeUri } from '@/utils/StringUtil';
import FundingService from '@/services/project/FundingService';
import { getFundingTypesForGivenLocale } from '@/i18n/fundingType';
import { getFundingLocationTypesForGivenLocale } from '@/i18n/fundingLocationType';
import type { AxiosError } from 'axios';
import type { ErrorResponse } from '@/models/Common';
import type {Funding, FundingLocationType, FundingType, PrepopulatedFundingMetadata} from "@/models/FundingModel";
import MonetaryAmountInput from "@/components/core/MonetaryAmountInput.vue";
import { useIdentifierConfiguration } from '@/composables/useCrisContextInformation';
import { ApplicableEntityType } from '@/models/Common';
import type { MonetaryAmount } from "@/models/Common";
import IDFFundingMetadataPrepopulator from "@/components/project/IDFFundingMetadataPrepopulator.vue";
import ProjectAutocompleteSearch from "@/components/project/ProjectAutocompleteSearch.vue";
import FundingCallAutocompleteSearch from "@/components/project/FundingCallAutocompleteSearch.vue";
import OrganisationUnitAutocompleteSearch from "@/components/organisationUnit/OrganisationUnitAutocompleteSearch.vue";
import type { Project } from "@/models/ProjectModel";

const props = defineProps({
    presetFundingCallId: {
        type: Number,
        default: undefined
    },
    presetProject: {
        type: Object as PropType<Project>,
        default: undefined
    }
});

const emit = defineEmits(["create"]);

const router = useRouter();
const i18n = useI18n();

const isFormValid = ref(false);
const additionalFields = ref(
    (props.presetProject?.description?.length ?? 0) > 0 ||
    (props.presetProject?.keywords?.length ?? 0) > 0
);
const snackbar = ref(false);
const error = ref(false);
const errorMessage = ref(i18n.t("genericErrorMessage"));

const nameRef = ref<InstanceType<typeof MultilingualTextInput>>();
const nameAbbreviationRef = ref<InstanceType<typeof MultilingualTextInput>>();
const descriptionRef = ref<InstanceType<typeof MultilingualTextInput>>();
const keywordsRef = ref<InstanceType<typeof MultilingualTextInput>>();
const urisRef = ref<InstanceType<typeof UriInput>>();

const name = ref<any[]>([]);
const nameAbbreviation = ref<any[]>([]);
const description = ref<any[]>([]);
const keywords = ref<any[]>([]);
const uris = ref<string[]>([]);
const doi = ref("");
const grantAgreementId = ref("");
const searchPlaceholder = { title: "", value: -1 };
const selectedProject = ref<{ title: string, value: number }>({ ...searchPlaceholder });
const selectedFundingCall = ref<{ title: string, value: number }>({ ...searchPlaceholder });
const selectedFunder = ref<{ title: string, value: number }>({ ...searchPlaceholder });
const dateFrom = ref(props.presetProject?.dateFrom ?? "");
const dateTo = ref(props.presetProject?.dateTo ?? "");
const dateSubmitted = ref("");
const dateAwarded = ref("");
const competitive = ref(false);
const renewable = ref(false);
const internalInvestment = ref(false);
const oaMandated = ref(false);
const oaMandateUrl = ref("");
const amount = ref<MonetaryAmount | undefined>(undefined);
const selectedFundingTypes = ref<{ title: string, value: FundingType }[]>([]);
const fundingLocationType = ref<FundingLocationType>();
const displayCall = ref<any[]>([]);
const displayProgram = ref<any[]>([]);
const displayFunder = ref<any[]>([]);

const monetaryAmountRef = ref<InstanceType<typeof MonetaryAmountInput>>();
const funderRef = ref<InstanceType<typeof OrganisationUnitAutocompleteSearch>>();

const fundingTypes = computed(() => getFundingTypesForGivenLocale());
const fundingLocationTypes = computed(() => getFundingLocationTypesForGivenLocale());

const {
    requiredFieldRules,
    uriValidationRules
} = useValidationUtils();

const { canBeUpdated } = useIdentifierConfiguration();

const requiredSelectionRules = [(v: any[]) => v.length > 0 || i18n.t("requiredFieldMessage")];


import { toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { useLanguageTags } from '@/composables/useLanguageTags';

const { languageTags } = useLanguageTags();

const populateMetadata = async (metadata: PrepopulatedFundingMetadata) => {
    if (name.value.length === 0 && metadata.name.length > 0) {
        name.value = metadata.name;
        nameRef.value?.forceRefreshModelValue(toMultilingualTextInput(name.value, languageTags.value));
    }

    if (nameAbbreviation.value.length === 0 && metadata.nameAbbreviation.length > 0) {
        nameAbbreviation.value = metadata.nameAbbreviation;
        nameAbbreviationRef.value?.forceRefreshModelValue(toMultilingualTextInput(nameAbbreviation.value, languageTags.value));
    }

    doi.value = doi.value ? doi.value : metadata.doi;
    grantAgreementId.value = grantAgreementId.value ? grantAgreementId.value : metadata.grantAgreementId;

    // Harvested metadata carries unencoded URLs (Crossref hands out landing pages with spaces and
    // quotes in the query), and an invalid one silently blocks the whole form - Vuetify validates it
    // on mount without rendering the message. Repair what can be repaired, drop the rest.
    metadata.uris.forEach(uri => {
        const sanitizedUri = sanitizeUri(uri);
        if (
            sanitizedUri && uriValidationRules[0](sanitizedUri) === true &&
            !uris.value.includes(sanitizedUri)
        ) {
            uris.value.push(sanitizedUri);
        }
    });

    dateFrom.value = dateFrom.value ? dateFrom.value : (metadata.dateFrom ?? "");
    dateTo.value = dateTo.value ? dateTo.value : (metadata.dateTo ?? "");
    dateAwarded.value = dateAwarded.value ? dateAwarded.value : (metadata.dateAwarded ?? "");

    if (!amount.value && metadata.monetaryAmount) {
        monetaryAmountRef.value?.setValue(metadata.monetaryAmount);
        amount.value = metadata.monetaryAmount;
    }

    if (description.value.length === 0 && metadata.description.length > 0) {
        additionalFields.value = true;
        await nextTick();

        description.value = metadata.description;
        descriptionRef.value?.forceRefreshModelValue(toMultilingualTextInput(description.value, languageTags.value));
    }

    if (keywords.value.length === 0 && (metadata.keywords?.length ?? 0) > 0) {
        additionalFields.value = true;
        await nextTick();

        keywords.value = metadata.keywords;
        keywordsRef.value?.forceRefreshModelValue(toMultilingualTextInput(keywords.value, languageTags.value));
    }

    if (displayCall.value.length === 0 && (metadata.displayCall?.length ?? 0) > 0) {
        displayCall.value = metadata.displayCall;
    }

    if (displayProgram.value.length === 0 && (metadata.displayProgram?.length ?? 0) > 0) {
        displayProgram.value = metadata.displayProgram;
    }

    if (displayFunder.value.length === 0 && metadata.displayFunder.length > 0) {
        displayFunder.value = metadata.displayFunder;
    }
};

const submitFunding = (stayOnPage: boolean) => {
    const newFunding: Funding = {
        name: name.value,
        nameAbbreviation: nameAbbreviation.value,
        description: description.value,
        keywords: keywords.value,
        uris: uris.value,
        doi: doi.value || undefined,
        grantAgreementId: grantAgreementId.value || undefined,
        fundingTypes: selectedFundingTypes.value.map(t => t.value),
        fundingLocationType: fundingLocationType.value,
        dateFrom: dateFrom.value || undefined,
        dateTo: dateTo.value || undefined,
        dateSubmitted: dateSubmitted.value || undefined,
        dateAwarded: dateAwarded.value || undefined,
        amount: amount.value,
        competitive: competitive.value,
        renewable: renewable.value,
        internalInvestment: internalInvestment.value,
        oaMandated: oaMandated.value,
        oaMandateUrl: oaMandateUrl.value || undefined,
        projectId: props.presetProject?.id ?? (selectedProject.value.value > 0 ? selectedProject.value.value : undefined),
        fundingCallId: props.presetFundingCallId ?? (selectedFundingCall.value.value > 0 ? selectedFundingCall.value.value : undefined),
        funderId: selectedFunder.value.value > 0 ? selectedFunder.value.value : undefined,
        internalIdentifiers: [],
        oldIds: [],
        mergedIds: [],
        agreements: [],
        fundingParts: [],
        researchAreasId: [],
        displayCall: displayCall.value,
        displayProgram: displayProgram.value,
        displayFunder: displayFunder.value,
    };

    FundingService.createFunding(newFunding).then((response) => {
        emit("create", response.data);

        if (stayOnPage) {
            nameRef.value?.clearInput();
            nameAbbreviationRef.value?.clearInput();
            descriptionRef.value?.clearInput();
            keywordsRef.value?.clearInput();
            urisRef.value?.clearInput();
            doi.value = "";
            grantAgreementId.value = "";
            selectedProject.value = { ...searchPlaceholder };
            selectedFundingCall.value = { ...searchPlaceholder };
            funderRef.value?.clearInput();
            selectedFunder.value = { ...searchPlaceholder };
            displayCall.value = [];
            displayProgram.value = [];
            displayFunder.value = [];
            dateFrom.value = props.presetProject?.dateFrom ?? "";
            dateTo.value = props.presetProject?.dateTo ?? "";
            dateSubmitted.value = "";
            dateAwarded.value = "";
            amount.value = undefined;
            competitive.value = false;
            renewable.value = false;
            internalInvestment.value = false;
            oaMandated.value = false;
            oaMandateUrl.value = "";
            selectedFundingTypes.value = [];
            fundingLocationType.value = undefined;
            error.value = false;
            snackbar.value = true;
        } else {
            router.push({ name: "fundingLandingPage", params: { id: response.data.id } });
        }
    }).catch((axiosError: AxiosError<ErrorResponse>) => {
        const message = i18n.t(axiosError.response?.data.message as string);
        errorMessage.value = message !== axiosError.response?.data.message ? message : i18n.t("genericErrorMessage");
        error.value = true;
        snackbar.value = true;
    });
};

defineExpose({ isFormValid, submit: submitFunding, submitFunding });
</script>