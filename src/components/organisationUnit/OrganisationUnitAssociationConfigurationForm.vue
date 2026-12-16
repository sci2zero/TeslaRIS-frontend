<template>
    <v-form v-model="isFormValid" class="flex flex-col gap-6" @submit.prevent>
        <div class="flex flex-col gap-1">
            <h3 class="!m-0 !text-base !font-semibold text-slate-900">
                {{ $t("associationDisplayLabel") }}
            </h3>
            <ui-checkbox v-model="showOutputs" :label="$t('showOutputsLabel')" />
            <ui-checkbox v-model="showProjects" :label="$t('showProjectsLabel')" />
            <ui-checkbox
                v-model="showResearchInfrastructure"
                :label="$t('showResearchInfrastructureLabel')"
            />
        </div>
        <div class="flex flex-col gap-1">
            <h3 class="!m-0 !text-base !font-semibold text-slate-900">
                {{ $t("associationCriteriaLabel") }}
            </h3>
            <p class="text-sm text-slate-500">
                {{ $t("associationCriteriaDescription") }}
            </p>
            <ui-checkbox
                v-model="includeBySpecifiedAffiliation"
                :label="$t('includeBySpecifiedAffiliationLabel')"
            />
            <ui-checkbox
                v-model="includeByEmploymentDuringContribution"
                :label="$t('includeByEmploymentDuringContributionLabel')"
            />
            <ui-checkbox
                v-model="includeByCurrentEmployment"
                :label="$t('includeByCurrentEmploymentLabel')"
            />
        </div>
    </v-form>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import UiCheckbox from '@/components/ui/checkbox/Checkbox.vue';
import OrganisationUnitAssociationConfigurationService from '@/services/OrganisationUnitAssociationConfigurationService';
import type { OrganisationUnitAssociationConfiguration } from '@/models/OrganisationUnitModel';

const props = defineProps<{
    institutionId: number;
}>();

const emit = defineEmits<{
    update: [configuration: OrganisationUnitAssociationConfiguration];
}>();

const isFormValid = ref(false);

const showOutputs = ref(false);
const showProjects = ref(false);
const showResearchInfrastructure = ref(false);
const includeBySpecifiedAffiliation = ref(false);
const includeByEmploymentDuringContribution = ref(false);
const includeByCurrentEmployment = ref(false);

const setValues = (configuration: OrganisationUnitAssociationConfiguration) => {
    showOutputs.value = configuration.showOutputs;
    showProjects.value = configuration.showProjects;
    showResearchInfrastructure.value = configuration.showResearchInfrastructure;
    includeBySpecifiedAffiliation.value = configuration.includeBySpecifiedAffiliation;
    includeByEmploymentDuringContribution.value = configuration.includeByEmploymentDuringContribution;
    includeByCurrentEmployment.value = configuration.includeByCurrentEmployment;
};

const fetchDetails = () => {
    if (props.institutionId) {
        OrganisationUnitAssociationConfigurationService.fetchConfigurationForOrganisationUnit(
            props.institutionId
        ).then(response => {
            setValues(response.data);
        });
    }
};

onMounted(() => {
    fetchDetails();
});

watch(() => props.institutionId, () => {
    fetchDetails();
});

const submit = () => {
    const configuration: OrganisationUnitAssociationConfiguration = {
        showOutputs: showOutputs.value,
        showProjects: showProjects.value,
        showResearchInfrastructure: showResearchInfrastructure.value,
        includeBySpecifiedAffiliation: includeBySpecifiedAffiliation.value,
        includeByEmploymentDuringContribution: includeByEmploymentDuringContribution.value,
        includeByCurrentEmployment: includeByCurrentEmployment.value
    };

    OrganisationUnitAssociationConfigurationService.saveConfigurationForOrganisationUnit(
        props.institutionId, configuration
    ).then(response => {
        setValues(response.data);
        emit("update", response.data);
    });
};

defineExpose({ isFormValid, submit });
</script>
