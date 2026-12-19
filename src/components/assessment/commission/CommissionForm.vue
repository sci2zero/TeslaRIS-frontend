<template>
    <v-form v-model="isFormValid" @submit.prevent>
        <v-row>
            <v-col>
                <multilingual-text-input
                    ref="descriptionRef"
                    v-model="description"
                    :rules="requiredFieldRules"
                    :label="$t('nameLabel') + '*'"
                    :initial-value="toMultilingualTextInput(presetCommission?.description, languageTags)"
                />
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <flexible-date-picker
                    v-model="dateFrom"
                    :label="$t('fromLabel') + '*'"
                    required
                />
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <flexible-date-picker
                    v-model="dateTo"
                    :label="$t('toLabel') + '*'"
                    required
                    :additional-rules="dateToAfterDateFromRules"
                />
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <v-select
                    v-model="formalDescriptionOfRule"
                    :items="ruleEngines"
                    :label="$t('formalDescriptionOfRuleLabel') + '*'"
                    :rules="requiredSelectionRules"
                    return-object />
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <v-checkbox
                    v-model="isDefault"
                    :label="$t('defaultForMServiceLabel')"
                    class="table-checkbox"
                    hide-details
                />
            </v-col>
            <v-col>
                <v-checkbox
                    v-model="isReportingCommission"
                    :label="$t('reportingCommissionLabel')"
                    class="table-checkbox"
                    hide-details
                />
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <v-select
                    v-model="selectedResearchAreas"
                    :items="researchAreas"
                    :label="$t('researchAreasLabel') + '*'"
                    :rules="requiredMultiSelectionRules"
                    multiple
                    return-object />
            </v-col>
        </v-row>
        <v-row>
            <p class="required-fields-message">
                {{ $t("requiredFieldsMessage") }}
            </p>
        </v-row>
    </v-form>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import { ref } from 'vue';
import type { FlexibleDate, MultilingualContent } from '@/models/Common';
import { onMounted } from 'vue';
import { useValidationUtils } from '@/utils/ValidationUtils';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import type { Commission, CommissionResponse } from '@/models/AssessmentModel';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import CommissionService from '@/services/assessment/CommissionService';
import AssessmentResearchAreaService from '@/services/assessment/AssessmentResearchAreaService';
import { useLanguageTags } from '@/composables/useLanguageTags';


export default defineComponent({
    name: "CommissionForm",
    components: { MultilingualTextInput, FlexibleDatePicker },
    props: {
        presetCommission: {
            type: Object as PropType<CommissionResponse | undefined>,
            default: undefined
        },
        isUpdate: {
            type: Boolean,
            default: false
        },
    },
    emits: ["create"],
    setup(props, { emit }) {
        const isFormValid = ref(false);

        const { languageTags } = useLanguageTags();

        const ruleEngines = ref<{ title: string, value: string }[]>([]);

        const researchAreas = ref<{title: string, value: string}[]>([]);
        const selectedResearchAreas = ref<{title: string, value: string}[]>([]);

        onMounted(() => {
            CommissionService.readApplicableRuleEngines().then((response) => {
                ruleEngines.value.splice(0);
                response.data.forEach((ruleEngine) => {
                    ruleEngines.value.push({title: ruleEngine, value: ruleEngine});
                });
            });

            AssessmentResearchAreaService.readAssessmentResearchAreas().then(response => {
                response.data.forEach(researchArea => {
                    researchAreas.value.push({title: returnCurrentLocaleContent(researchArea.name) as string, value: researchArea.code});
                });

                if (props.presetCommission && props.presetCommission.recognisedResearchAreas.length > 0) {
                    const areas: any[] = [];
                    props.presetCommission.recognisedResearchAreas.forEach(researchArea => {
                        areas.push({title: (researchAreas.value.find(item => item.value === researchArea) || {}).title as string, value: researchArea});
                    });
                    selectedResearchAreas.value = areas;
                } else {
                    selectedResearchAreas.value = researchAreas.value;
                }
            });
        });

        const nameRef = ref<typeof MultilingualTextInput>();
        const descriptionRef = ref<typeof MultilingualTextInput>();

        const name = ref<any>([]);
        const description = ref<any>(props.presetCommission?.description ? props.presetCommission?.description : []);
        const dateFrom = ref(props.presetCommission?.assessmentDateFrom ?? undefined);
        const dateTo = ref(props.presetCommission?.assessmentDateTo ?? undefined);
        const isDefault = ref(props.presetCommission?.isDefault ? props.presetCommission?.isDefault : false);
        const isReportingCommission = ref(props.presetCommission?.isReportingCommission ? props.presetCommission?.isReportingCommission : false);

        const { requiredFieldRules, requiredSelectionRules, requiredMultiSelectionRules, flexibleDateRangeRules } = useValidationUtils();
        const dateToAfterDateFromRules = flexibleDateRangeRules(() => dateFrom.value, () => dateTo.value);

        const formalDescriptionOfRule = ref<{ title: string, value: string }>({title: props.presetCommission ? props.presetCommission.formalDescriptionOfRule as string : "", value: props.presetCommission ? props.presetCommission.formalDescriptionOfRule as string : ""});

        const submit = () => {
            const commission: Commission = {
                description: description.value as MultilingualContent[],
                assessmentDateFrom: dateFrom.value as FlexibleDate,
                assessmentDateTo: dateTo.value as FlexibleDate,
                formalDescriptionOfRule: formalDescriptionOfRule.value.value,
                recognisedResearchAreas: selectedResearchAreas.value.map(researchArea => researchArea.value),
                isDefault: isDefault.value,
                isReportingCommission: isReportingCommission.value
            };

            emit("create", commission);
        };

        return {
            isFormValid,
            name, description,
            nameRef, descriptionRef,
            toMultilingualTextInput,
            languageTags, requiredFieldRules,
            requiredSelectionRules, submit,
            dateFrom, dateTo, ruleEngines, dateToAfterDateFromRules,
            formalDescriptionOfRule, isDefault,
            researchAreas, selectedResearchAreas,
            requiredMultiSelectionRules,
            isReportingCommission
        };
    }
});
</script>
