<template>
    <v-dialog v-model="dialog" persistent max-width="800px">
        <template #activator="scope">
            <v-btn
                v-bind="scope.props"
                variant="outlined"
                size="small"
                class="text-none"
                prepend-icon="mdi-briefcase-plus">
                {{ $t("addEmployeeLabel") }}
            </v-btn>
        </template>
        <v-card class="bg-slate-100">
            <v-card-title>
                <span class="text-h5">{{ $t("addEmployeeLabel") }}</span>
            </v-card-title>
            <v-card-text>
                <v-container>
                    <v-form v-model="isFormValid" @submit.prevent>
                        <v-row>
                            <v-col>
                                <person-autocomplete-search
                                    v-model="selectedPerson"
                                    required
                                />
                            </v-col>
                        </v-row>
                        <v-row>
                            <v-col>
                                <ui-input
                                    v-model="selectedEmploymentPosition"
                                    control="select"
                                    :items="employmentPositions"
                                    :label="$t('employmentPositionLabel') + '*'"
                                    :rules="requiredSelectionRules"
                                    return-object
                                />
                            </v-col>
                        </v-row>
                    </v-form>
                </v-container>
            </v-card-text>
            <v-card-actions>
                <v-spacer />
                <v-btn color="blue darken-1" @click="dialog = false">
                    {{ $t("closeLabel") }}
                </v-btn>
                <v-btn color="blue darken-1" :disabled="!isFormValid" @click="saveEmployment">
                    {{ $t("saveLabel") }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script lang="ts">
import { computed, ref } from "vue";
import { defineComponent } from "vue";
import { InvolvementType, type Employment } from "@/models/InvolvementModel";
import InvolvementService from "@/services/InvolvementService";
import { getEmploymentPositionsForGivenLocale } from "@/i18n/employmentPosition";
import { useValidationUtils } from "@/utils/ValidationUtils";
import PersonAutocompleteSearch from "../PersonAutocompleteSearch.vue";
import UiInput from "@/components/ui/input/Input.vue";


export default defineComponent({
    name: "AddEmploymentModal",
    components: { PersonAutocompleteSearch, UiInput },
    props: {
        institutionId: {
            type: Number,
            required: true
        }
    },
    emits: ["update", "create"],
    setup(props, { emit }) {
        const dialog = ref(false);
        const isFormValid = ref(false);

        const searchPlaceholder = {title: "", value: -1};
        const selectedPerson = ref<{ title: string, value: number }>(searchPlaceholder);

        const employmentPositions = computed(() => getEmploymentPositionsForGivenLocale());
        const selectedEmploymentPosition = ref(searchPlaceholder);

        const { requiredSelectionRules } = useValidationUtils();

        const saveEmployment = () => {
            const today = new Date();
            const involvement: Employment = {
                dateFrom: { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() },
                dateTo: undefined,
                involvementType: InvolvementType.EMPLOYED_AT,
                displayOrganisationUnit: [],
                organisationUnitId: props.institutionId,
                role: [],
                employmentPosition: selectedEmploymentPosition.value.value
            };

            InvolvementService.addEmployment(involvement, selectedPerson.value.value as number).then(() => {
                emit("update", true);
                dialog.value = false;
            }).catch(() => {
                emit("update", false);
                dialog.value = false;
            });
        };

        return {
            dialog, selectedPerson,
            saveEmployment, isFormValid,
            selectedEmploymentPosition,
            employmentPositions,
            requiredSelectionRules
        };
    }
});
</script>
