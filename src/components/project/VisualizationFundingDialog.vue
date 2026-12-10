<template>
    <div justify="start">
        <v-dialog v-model="dialog" persistent>
            <v-card>
                <v-card-title>
                    <span class="text-h5">{{ $t("fundingPartsInYearLabel", { name: entityName, year: props.year }) }}</span>
                </v-card-title>
                <v-card-text>
                    <v-container>
                        <v-data-table
                            :headers="headers"
                            :items="rows"
                            :loading="loading"
                            item-value="fundingPartId"
                            density="compact">
                            <template #[`item.fundingName`]="{ item }">
                                <localized-link :to="'funding/' + item.fundingId">
                                    {{ returnCurrentLocaleContent(item.fundingName) }}
                                </localized-link>
                            </template>
                            <template #[`item.projectName`]="{ item }">
                                <localized-link :to="'project/' + item.projectId">
                                    {{ returnCurrentLocaleContent(item.projectName) }}
                                </localized-link>
                            </template>
                            <template #[`item.partDescription`]="{ item }">
                                {{ returnCurrentLocaleContent(item.partDescription) }}
                            </template>
                            <template #[`item.amount`]="{ item }">
                                {{ item.amount.toLocaleString() }}
                            </template>
                        </v-data-table>
                        <p class="text-caption mt-3">
                            {{ $t("attributedFundingNote") }}
                        </p>
                    </v-container>
                </v-card-text>
                <v-card-actions>
                    <v-spacer />
                    <v-btn color="blue darken-1" @click="dialog = false">
                        {{ $t("closeLabel") }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { FundingDrillDownRow } from '@/models/Common';
import PersonVisualizationService from '@/services/visualization/PersonVisualizationService';
import OrganisationUnitVisualizationService from '@/services/visualization/OrganisationUnitVisualizationService';
import PersonService from '@/services/PersonService';
import OrganisationUnitService from '@/services/OrganisationUnitService';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import LocalizedLink from '@/components/localization/LocalizedLink.vue';


const props = defineProps({
    personId: {
        type: Number,
        default: -1
    },
    institutionId: {
        type: Number,
        default: -1
    },
    year: {
        type: Number,
        required: true
    }
});

const i18n = useI18n();

const dialog = ref(false);
const entityName = ref("");
const rows = ref<FundingDrillDownRow[]>([]);
const loading = ref(false);

const headers = computed(() => [
    { title: i18n.t("fundingLabel"), key: "fundingName", sortable: false },
    { title: i18n.t("projectLabel"), key: "projectName", sortable: false },
    { title: i18n.t("descriptionLabel"), key: "partDescription", sortable: false },
    { title: i18n.t("amountLabel"), key: "amount" },
    { title: i18n.t("currencyLabel"), key: "currencyCode" }
]);

defineExpose({
    dialog,
    open: () => dialog.value = true,
    close: () => dialog.value = false,
    toggle: () => dialog.value = !dialog.value
});

watch(dialog, () => {
    if (!dialog.value || (props.personId <= 0 && props.institutionId <= 0)) {
        return;
    }

    setEntityName();
    fetchRows();
});

const fetchRows = () => {
    loading.value = true;
    rows.value = [];

    const request = props.personId > 0 ?
        PersonVisualizationService.getFundingParts(props.personId, props.year) :
        OrganisationUnitVisualizationService.getFundingParts(props.institutionId, props.year);

    request.then(response => {
        rows.value = response.data;
    }).finally(() => {
        loading.value = false;
    });
};

const setEntityName = () => {
    if (props.personId > 0) {
        PersonService.getPersonWithUser(props.personId).then(response => {
            entityName.value = `${response.data.personName.firstname} ${response.data.personName.lastname}`;
        });
    } else if (props.institutionId > 0) {
        OrganisationUnitService.readOU(props.institutionId).then(response => {
            entityName.value = returnCurrentLocaleContent(response.data.name) as string;
        });
    }
};
</script>
