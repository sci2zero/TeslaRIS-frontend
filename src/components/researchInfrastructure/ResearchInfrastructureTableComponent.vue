<template>
    <responsive-data-table
        v-model="selectedResearchInfrastructures"
        :container-class="embedded ? 'bg-white' : undefined"
        :sort-by="tableOptions.sortBy"
        :items="researchInfrastructures"
        :headers="headers"
        :items-length="totalResearchInfrastructures"
        :page="tableOptions.page"
        :items-per-page="tableOptions.itemsPerPage"
        :show-select="allowBulkActions"
        :has-active-filters="hasActiveKindFilters"
        filter-header-key="kind"
        @update:options="refreshTable"
    >
        <template v-if="$slots['top-left']" #top-left>
            <slot name="top-left" />
        </template>
        <template #selection-menu>
            <v-list-item
                v-if="allowBulkActions"
                class="action-menu-item"
                @click="displayPersistentDialog = true"
            >
                <template #prepend>
                    <v-icon color="error" size="18">
                        mdi-delete
                    </v-icon>
                </template>
                <v-list-item-title class="text-body-2">
                    {{ $t("deleteLabel") }}
                </v-list-item-title>
            </v-list-item>
        </template>
        <template #actions>
            <slot name="actions" />
        </template>
        <template v-if="$slots['kind-filter-menu']" #filter="scope">
            <slot name="kind-filter-menu" v-bind="scope" />
        </template>
        <template #compact-item="{ item }">
            <entity-list-card :to="'research-infrastructure/' + item.databaseId">
                <div class="flex items-start gap-2">
                    <div v-if="allowBulkActions" class="shrink-0" @click.stop>
                        <v-checkbox
                            v-model="selectedResearchInfrastructures" :value="item" hide-details density="compact"
                            :aria-label="name(item)" />
                    </div>
                    <entity-row-identity
                        :title="name(item)"
                        :to="'research-infrastructure/' + item.databaseId"
                        icon="mdi-microscope"
                        class="min-w-0 flex-1"
                    >
                        <p class="mt-1 text-xs text-slate-500">
                            {{ getResearchInfrastructureKindTitleFromValueAutoLocale(item.kind) }}
                            <span v-if="typeNames(item)"> · {{ typeNames(item) }}</span>
                        </p>
                        <p v-if="item.location" class="mt-1 text-xs text-slate-500">
                            {{ item.location }}
                        </p>
                        <v-chip
                            v-if="showAssociationPath && item.associationPath"
                            class="mt-1" size="small" color="primary" variant="flat">
                            {{ getResearchInfrastructureAssociationPathTitleFromValueAutoLocale(item.associationPath) }}
                        </v-chip>
                        <div v-if="showRoles" class="mt-2 flex flex-col gap-1.5 text-sm" @click.stop>
                            <div v-for="contribution in item.directContributions ?? []" :key="'organisation-unit-' + contribution.id" class="flex items-center gap-2">
                                <v-icon size="16" class="shrink-0 text-slate-500">
                                    mdi-domain
                                </v-icon>
                                <localized-link class="min-w-0 flex-1 text-primary" :to="'organisation-units/' + contribution.organisationUnitId">
                                    {{ organisationName(contribution) }}
                                </localized-link>
                                <v-chip class="shrink-0" size="x-small" color="primary" variant="flat">
                                    {{ getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale(contribution.contributionType) }}
                                </v-chip>
                                <v-menu v-if="allowLinkEditing" location="bottom end">
                                    <template #activator="{ props: menuProps }">
                                        <v-btn
                                            v-bind="menuProps"
                                            class="shrink-0"
                                            icon="mdi-dots-vertical"
                                            variant="text"
                                            size="x-small"
                                            :aria-label="$t('moreActionsLabel')"
                                        />
                                    </template>
                                    <v-list density="compact" class="action-menu-list">
                                        <v-list-item class="action-menu-item" @click="emit('editLink', item.databaseId, contribution)">
                                            <template #prepend>
                                                <v-icon size="18">
                                                    mdi-pencil-outline
                                                </v-icon>
                                            </template>
                                            <v-list-item-title class="text-body-2">
                                                {{ $t("updateLabel") }}
                                            </v-list-item-title>
                                        </v-list-item>
                                        <v-list-item class="action-menu-item" @click="emit('deleteLink', item.databaseId, contribution)">
                                            <template #prepend>
                                                <v-icon color="error" size="18">
                                                    mdi-delete
                                                </v-icon>
                                            </template>
                                            <v-list-item-title class="text-body-2">
                                                {{ $t("removeLabel") }}
                                            </v-list-item-title>
                                        </v-list-item>
                                    </v-list>
                                </v-menu>
                            </div>
                            <div v-for="contribution in item.personContributions ?? []" :key="'person-' + contribution.id" class="flex items-center gap-2">
                                <v-icon size="16" class="shrink-0 text-slate-500">
                                    mdi-account
                                </v-icon>
                                <localized-link class="min-w-0 flex-1 text-primary" :to="'persons/' + contribution.personId">
                                    {{ personName(contribution) }}
                                </localized-link>
                                <v-chip class="shrink-0" size="x-small" color="primary" variant="tonal">
                                    {{ getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale(contribution.contributionType) }}
                                </v-chip>
                                <span v-if="allowLinkEditing" class="w-8 shrink-0" />
                            </div>
                        </div>
                    </entity-row-identity>
                </div>
            </entity-list-card>
        </template>
        <template #row="{ item }">
            <tr>
                <td v-if="allowBulkActions">
                    <v-checkbox
                        v-model="selectedResearchInfrastructures"
                        :value="item"
                        class="table-checkbox"
                        hide-details
                    />
                </td>
                <td>
                    <entity-row-identity
                        :title="name(item)"
                        :to="'research-infrastructure/' + item.databaseId"
                        icon="mdi-microscope"
                        class="py-2"
                    />
                </td>
                <td>{{ getResearchInfrastructureKindTitleFromValueAutoLocale(item.kind) }}</td>
                <td>{{ displayTextOrPlaceholder(typeNames(item)) }}</td>
                <td>{{ displayTextOrPlaceholder(item.location) }}</td>
                <td v-if="showAssociationPath">
                    <v-chip v-if="item.associationPath" size="small" color="primary" variant="flat">
                        {{ getResearchInfrastructureAssociationPathTitleFromValueAutoLocale(item.associationPath) }}
                    </v-chip>
                </td>
                <td v-if="showRoles" class="py-2">
                    <div class="flex flex-col gap-1.5 text-sm">
                        <div v-for="contribution in item.directContributions ?? []" :key="'organisation-unit-' + contribution.id" class="flex items-center gap-2">
                            <v-icon size="16" class="shrink-0 text-slate-500">
                                mdi-domain
                            </v-icon>
                            <localized-link class="min-w-0 flex-1 text-primary" :to="'organisation-units/' + contribution.organisationUnitId">
                                {{ organisationName(contribution) }}
                            </localized-link>
                            <v-chip class="shrink-0" size="x-small" color="primary" variant="flat">
                                {{ getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale(contribution.contributionType) }}
                            </v-chip>
                            <v-menu v-if="allowLinkEditing" location="bottom end">
                                <template #activator="{ props: menuProps }">
                                    <v-btn
                                        v-bind="menuProps"
                                        class="shrink-0"
                                        icon="mdi-dots-vertical"
                                        variant="text"
                                        size="x-small"
                                        :aria-label="$t('moreActionsLabel')"
                                    />
                                </template>
                                <v-list density="compact" class="action-menu-list">
                                    <v-list-item class="action-menu-item" @click="emit('editLink', item.databaseId, contribution)">
                                        <template #prepend>
                                            <v-icon size="18">
                                                mdi-pencil-outline
                                            </v-icon>
                                        </template>
                                        <v-list-item-title class="text-body-2">
                                            {{ $t("updateLabel") }}
                                        </v-list-item-title>
                                    </v-list-item>
                                    <v-list-item class="action-menu-item" @click="emit('deleteLink', item.databaseId, contribution)">
                                        <template #prepend>
                                            <v-icon color="error" size="18">
                                                mdi-delete
                                            </v-icon>
                                        </template>
                                        <v-list-item-title class="text-body-2">
                                            {{ $t("removeLabel") }}
                                        </v-list-item-title>
                                    </v-list-item>
                                </v-list>
                            </v-menu>
                        </div>
                        <div v-for="contribution in item.personContributions ?? []" :key="'person-' + contribution.id" class="flex items-center gap-2">
                            <v-icon size="16" class="shrink-0 text-slate-500">
                                mdi-account
                            </v-icon>
                            <localized-link class="min-w-0 flex-1 text-primary" :to="'persons/' + contribution.personId">
                                {{ personName(contribution) }}
                            </localized-link>
                            <v-chip class="shrink-0" size="x-small" color="primary" variant="tonal">
                                {{ getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale(contribution.contributionType) }}
                            </v-chip>
                            <span v-if="allowLinkEditing" class="w-8 shrink-0" />
                        </div>
                    </div>
                </td>
            </tr>
        </template>
    </responsive-data-table>

    <div class="notificationContainer">
        <v-slide-y-transition group>
            <v-alert
                v-for="notification in notifications"
                :key="notification[0]"
                theme="dark"
            >
                {{ notification[1] }}
            </v-alert>
        </v-slide-y-transition>
    </div>

    <persistent-question-dialog
        v-model="displayPersistentDialog"
        :title="$t('areYouSureLabel')"
        :message="$t('confirmDeletionMessage')"
        :entity-names="selectedResearchInfrastructures.map(entity => name(entity))"
        @continue="deleteSelection" />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { isEqual } from 'lodash';
import { useI18n } from 'vue-i18n';
import type { OrganisationUnitResearchInfrastructureContribution, PersonResearchInfrastructureContribution, ResearchInfrastructureTableItem } from '@/models/ResearchInfrastructureModel';
import { getResearchInfrastructureKindTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureKind';
import { getResearchInfrastructureAssociationPathTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureAssociationPath';
import { getOrganisationUnitResearchInfrastructureContributionTypeTitleFromValueAutoLocale } from '@/i18n/organisationUnitResearchInfrastructureContributionType';
import { getPersonResearchInfrastructureContributionTypeTitleFromValueAutoLocale } from '@/i18n/personResearchInfrastructureContributionType';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import LocalizedLink from '@/components/localization/LocalizedLink.vue';
import { displayTextOrPlaceholder } from '@/utils/StringUtil';
import { toCyrillic, toLatin } from '@/i18n/serbianTransliteration';
import ResponsiveDataTable from '@/components/core/ResponsiveDataTable.vue';
import EntityListCard from '@/components/core/EntityListCard.vue';
import EntityRowIdentity from '@/components/core/EntityRowIdentity.vue';
import PersistentQuestionDialog from '@/components/core/comparators/PersistentQuestionDialog.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import { useUserRole } from '@/composables/useUserRole';

const props = withDefaults(defineProps<{
    researchInfrastructures: ResearchInfrastructureTableItem[];
    totalResearchInfrastructures: number;
    hasActiveKindFilters?: boolean;
    embedded?: boolean;
    hideBulkActions?: boolean;
    showAssociationPath?: boolean;
    showRoles?: boolean;
    allowLinkEditing?: boolean;
}>(), {
    hasActiveKindFilters: false,
    embedded: false,
    hideBulkActions: false,
    showAssociationPath: false,
    showRoles: false,
    allowLinkEditing: false
});

const emit = defineEmits<{
    switchPage: [page: number, size: number, sortField: string | undefined, sortDir: string];
    editLink: [researchInfrastructureId: number, contribution: OrganisationUnitResearchInfrastructureContribution];
    deleteLink: [researchInfrastructureId: number, contribution: OrganisationUnitResearchInfrastructureContribution];
}>();

const i18n = useI18n();

const { isAdmin } = useUserRole();

const allowBulkActions = computed(() => isAdmin.value && !props.hideBulkActions);

const selectedResearchInfrastructures = ref<ResearchInfrastructureTableItem[]>([]);
const notifications = ref<Map<string, string>>(new Map());
const displayPersistentDialog = ref(false);

// Index Serbian fields hold both SR and SR-CYR joined by " | " (core buildLanguageStrings); keep one script on the front.
const localise = (sr = "", other = "") => {
    if (!i18n.locale.value.startsWith("sr")) {
        return other;
    }
    const toScript = i18n.locale.value.endsWith("cyr") ? toCyrillic : toLatin;
    return [...new Set(sr.split(" | ").map(part => toScript(part)))].join(" | ");
};
const name = (item: ResearchInfrastructureTableItem) => {
    const abbreviation = localise(item.nameAbbreviationSr, item.nameAbbreviationOther);
    const fullName = localise(item.nameSr, item.nameOther);
    return abbreviation ? `${fullName} (${abbreviation})` : fullName;
};
const typeNames = (item: ResearchInfrastructureTableItem) => localise(item.typeNamesSr, item.typeNamesOther);
const organisationName = (contribution: OrganisationUnitResearchInfrastructureContribution) =>
    returnCurrentLocaleContent(contribution.organisationUnitName) ?? "";
const personName = (contribution: PersonResearchInfrastructureContribution) => [
    contribution.personName?.firstname,
    contribution.personName?.otherName,
    contribution.personName?.lastname
].filter(namePart => namePart && namePart.length > 0).join(" ");

const nameColumn = computed(() => i18n.t("nameColumn"));

const headers = computed(() => [
    { title: i18n.t("nameLabel"), align: "start", sortable: true, key: nameColumn.value },
    { title: i18n.t("researchInfrastructureKindLabel"), align: "start", sortable: true, key: "kind" },
    { title: i18n.t("researchInfrastructureTypesLabel"), align: "start", sortable: false, key: "types" },
    { title: i18n.t("locationLabel"), align: "start", sortable: false, key: "location" },
    ...(props.showAssociationPath ?
        [{ title: i18n.t("researchInfrastructureAssociationPathLabel"), align: "start", sortable: false, key: "associationPath" }] :
        []),
    ...(props.showRoles ?
        [{ title: i18n.t("researchInfrastructureAssociationRolesLabel"), align: "start", sortable: false, key: "roles" }] :
        [])
]);

const headersSortableMappings: Map<string, string> = new Map([
    ["nameSr", "name_sr_sortable"],
    ["nameOther", "name_other_sortable"],
    ["kind", "kind"]
]);

const tableOptions = ref<any>({initialCustomConfiguration: true, page: 1, itemsPerPage: 10, sortBy: [{key: nameColumn, order: "asc"}]});

const refreshTable = (event: any) => {
    if (tableOptions.value.initialCustomConfiguration) {
        tableOptions.value.initialCustomConfiguration = false;
        event = tableOptions.value;
    }
    tableOptions.value = event;
    let sortField: string | undefined = "";
    let sortDir = "";
    if (event.sortBy.length > 0) {
        sortField = headersSortableMappings.get(event.sortBy[0].key);
        sortDir = event.sortBy[0].order.toUpperCase();
    }
    emit("switchPage", event.page - 1, event.itemsPerPage, sortField, sortDir);
};

const addNotification = (message: string) => {
    const notificationId = self.crypto.randomUUID();

    notifications.value.set(notificationId, message);
    setTimeout(() => removeNotification(notificationId), 2000);
};

const removeNotification = (notificationId: string) => {
    notifications.value.delete(notificationId);
};

const deleteSelection = () => {
    Promise.all(selectedResearchInfrastructures.value.map((researchInfrastructure) => {
        return ResearchInfrastructureService.deleteResearchInfrastructure(researchInfrastructure.databaseId)
            .then(() => {
                addNotification(i18n.t("deleteSuccessNotification", { name: name(researchInfrastructure) }));
            })
            .catch(() => {
                addNotification(i18n.t("deleteFailedNotification", { name: name(researchInfrastructure) }));
                return researchInfrastructure;
            });
    })).then((failedDeletions) => {
        selectedResearchInfrastructures.value = selectedResearchInfrastructures.value
            .filter((researchInfrastructure) => failedDeletions.includes(researchInfrastructure));
        refreshTable(tableOptions.value);
    });
};

const setSortAndPageOption = (sortBy: {key: string, order: string}[], page: number) => {
    if (
        (
            isEqual([{key: nameColumn.value, order: "asc"}], tableOptions.value.sortBy) ||
            tableOptions.value.sortBy.length === 0
        ) &&
        page == tableOptions.value.page
    ) {
        tableOptions.value.sortBy.splice(0);
        return;
    }

    tableOptions.value.initialCustomConfiguration = true;
    if (sortBy.length === 0) {
        tableOptions.value.sortBy.splice(0);
    } else {
        tableOptions.value.sortBy = sortBy;
    }
    tableOptions.value.page = page;
};

defineExpose({ setSortAndPageOption });
</script>

<style scoped>
    .action-menu-list {
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
        border: 1px solid rgba(0, 0, 0, 0.08);
    }

    .action-menu-item {
        border-radius: 6px;
        margin: 2px 4px;
        transition: all 0.2s ease;
    }

    .action-menu-item:hover {
        background-color: rgba(25, 118, 210, 0.08);
    }
</style>
