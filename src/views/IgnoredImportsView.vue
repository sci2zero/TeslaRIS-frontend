<template>
    <v-container>
        <div class="d-flex align-center">
            <v-btn
                icon
                variant="text"
                class="mr-2"
                :to="'/' + $i18n.locale + '/loader'">
                <v-icon>mdi-arrow-left</v-icon>
                <v-tooltip activator="parent" location="bottom">
                    {{ $t("backToLoaderLabel") }}
                </v-tooltip>
            </v-btn>
            <h1>{{ $t("ignoredImportsLabel") }}</h1>
        </div>
        <p class="text-gray-600 mt-2 mb-4">
            {{ $t("ignoredImportsDescription") }}
        </p>

        <v-row class="d-flex flex-row align-center">
            <v-col v-if="!showAll" cols="8">
                <organisation-unit-autocomplete-search
                    v-model:model-value="selectedOrganisationUnit"
                    disable-submission
                    :only-harvestable-institutions="showOnlyHarvestableInstitutions"
                    :label="$t('institutionLabel')"
                />
            </v-col>
            <v-col v-if="!showAll" cols="2">
                <v-checkbox
                    v-model="showOnlyHarvestableInstitutions"
                    :label="$t('onlyWithImportIdentifiersLabel')"
                />
            </v-col>
            <v-col cols="auto">
                <v-btn
                    class="mt-3"
                    @click="showAll = !showAll">
                    {{ showAll ? $t("showForInstitutionLabel") : $t("showAllLabel") }}
                </v-btn>
            </v-col>
        </v-row>

        <ignored-imports-table :institution-id="institutionId" />
    </v-container>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import OrganisationUnitAutocompleteSearch from "@/components/organisationUnit/OrganisationUnitAutocompleteSearch.vue";
import IgnoredImportsTable from "@/components/import/IgnoredImportsTable.vue";


export default defineComponent({
    name: "IgnoredImportsView",
    components: { OrganisationUnitAutocompleteSearch, IgnoredImportsTable },
    setup() {
        const i18n = useI18n();

        const showAll = ref(true);
        const showOnlyHarvestableInstitutions = ref(true);
        const selectedOrganisationUnit = ref<{ title: string, value: number }>({ title: "", value: -1 });

        const institutionId = computed(() => {
            if (showAll.value || !selectedOrganisationUnit.value || selectedOrganisationUnit.value.value <= 0) {
                return null;
            }

            return selectedOrganisationUnit.value.value;
        });

        watch(showAll, () => {
            if (showAll.value) {
                selectedOrganisationUnit.value = { title: "", value: -1 };
            }
        });

        onMounted(() => {
            document.title = i18n.t("ignoredImportsLabel");
        });

        return {
            showAll, showOnlyHarvestableInstitutions,
            selectedOrganisationUnit, institutionId
        };
    }
});
</script>
