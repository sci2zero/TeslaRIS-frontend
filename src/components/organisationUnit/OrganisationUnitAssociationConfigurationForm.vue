<template>
    <v-form v-model="isFormValid" @submit.prevent>
        <v-row>
            <v-col>
                <v-checkbox
                    v-model="showOutputs"
                    :label="$t('showOutputsLabel')"
                />
            </v-col>
        </v-row>

        <v-expand-transition>
            <div v-if="showOutputs">
                <v-row>
                    <v-col>
                        <v-checkbox
                            v-model="includeBySpecifiedAffiliation"
                            :label="$t('showBySpecifiedAffiliationLabel')"
                        />
                    </v-col>
                </v-row>

                <v-row>
                    <v-col>
                        <v-checkbox
                            v-model="includeByEmploymentDuringContribution"
                            :label="$t('showByPublicationYearEmploymentsLabel')"
                        />
                    </v-col>
                </v-row>

                <v-row>
                    <v-col>
                        <v-checkbox
                            v-model="includeByCurrentEmployment"
                            :label="$t('showByCurrentEmploymentsLabel')"
                        />
                    </v-col>
                </v-row>
            </div>
        </v-expand-transition>
    </v-form>
</template>

<script lang="ts">
import { defineComponent, onMounted, watch } from 'vue';
import { ref } from 'vue';
import OrganisationUnitAssociationConfigurationService from '@/services/OrganisationUnitAssociationConfigurationService';
import type { OrganisationUnitAssociationConfiguration } from '@/models/OrganisationUnitModel';


export default defineComponent({
    name: "OrganisationUnitAssociationConfigurationForm",
    props: {
        institutionId: {
            type: Number,
            required: true
        }
    },
    emits: ["update"],
    setup(props, { emit }) {
        const isFormValid = ref(false);

        onMounted(() => {
            fetchDetails();
        });

        watch(() => props.institutionId, () => {
            fetchDetails();
        });

        const fetchDetails = () => {
            if (props.institutionId) {
                OrganisationUnitAssociationConfigurationService.fetchConfigurationForOrganisationUnit(props.institutionId)
                .then(response => {
                    setValues(response.data);
                });
            }
        };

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
                emit("update", showOutputs.value);
            });
        };

        return {
            isFormValid, submit, showOutputs,
            includeBySpecifiedAffiliation,
            includeByEmploymentDuringContribution,
            includeByCurrentEmployment
        };
    }
});
</script>
