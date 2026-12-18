<template>
    <landing-page-layout
        id="institution"
        v-model="currentTab"
        :loading="!organisationUnit"
        loader-layout="table"
        :tab-number="5"
    >
        <template #header>
            <entity-landing-header
                :loading="!organisationUnit"
                :entity-label="$t('organisationUnitLabel')"
                :year="organisationUnit?.dateEstablished ? organisationUnit.dateEstablished.substring(0, 4) : ''"
                icon="mdi-city"
                visual-shape="circle"
                :can-edit="canEdit"
                :edit-label="$t('updateOrganisationUnitLabel')"
                :entity-type="EntityType.ORGANISATION_UNIT"
                :entity-id="organisationUnit?.id"
                @edit="openModal(updateModalRef)"
            >
                <template #modals>
                    <generic-crud-modal
                        v-if="canEdit"
                        ref="updateModalRef"
                        hide-activator
                        :form-component="OrganisationUnitUpdateForm"
                        :form-props="{ presetOU: organisationUnit }"
                        entity-name="OrganisationUnit"
                        is-update
                        is-section-update
                        :read-only="!canEdit"
                        @update="updateBasicInfo"
                    />
                </template>
                <template #visual>
                    <organisation-unit-logo
                        class="org-unit-header-logo"
                        :filename="organisationUnit?.logoServerFilename"
                        :background-color-hex="organisationUnit?.logoBackgroundHex"
                        :org-unit-id="organisationUnit?.id"
                        :can-edit="canEdit"
                    />
                </template>
                <template #title>
                    {{ returnCurrentLocaleContent(organisationUnit?.name) }} {{ organisationUnit?.nameAbbreviation && organisationUnit?.nameAbbreviation.length > 0 ? `(${returnCurrentLocaleContent(organisationUnit?.nameAbbreviation)})` : "" }}
                </template>
                <template #affiliation>
                    <p v-if="organisationUnit?.superInstitutionId" class="text-lg sm:text-xl font-semibold text-slate-600">
                        <localized-link :to="'organisation-units/' + organisationUnit?.superInstitutionId" class="font-medium text-gray-900 underline">
                            {{ returnCurrentLocaleContent(organisationUnit?.superInstitutionName) }}
                        </localized-link>
                    </p>
                </template>
                <template #meta>
                    <featured-identifiers
                        :entity-type="ApplicableEntityType.ORGANISATION_UNIT"
                        :source="organisationUnit"
                        :entity-identifiers="organisationUnitIdentifiers" />
                    <landing-meta-item v-if="organisationUnit?.location?.address" :label="$t('addressLabel')" icon="mdi-map-marker" tone="slate">
                        {{ organisationUnit.location.address }}
                    </landing-meta-item>
                    <landing-meta-item v-if="organisationUnit?.contact?.contactEmail" :label="$t('emailLabel')" icon="mdi-email" tone="indigo">
                        <identifier-link :identifier="organisationUnit.contact.contactEmail" type="email" compact />
                    </landing-meta-item>
                    <landing-meta-item v-if="organisationUnit?.uris && organisationUnit.uris.length > 0" :label="$t('websiteLabel')" icon="mdi-web" tone="blue">
                        <a :href="organisationUnit.uris[0]" target="_blank" rel="noopener noreferrer" class="underline break-all">
                            {{ organisationUnit.uris[0] }}
                        </a>
                    </landing-meta-item>
                </template>
                <template #actions>
                    <generic-crud-modal
                        v-if="canEdit"
                        ref="externalIndicatorsModalRef"
                        hide-activator
                        :form-component="ExternalIndicatorsConfigurationForm"
                        :form-props="{ institutionId: organisationUnit?.id }"
                        entity-name="ExternalIndicatorConfiguration"
                        is-update
                        :read-only="!canEdit"
                        @update="updateSuccess"
                    />
                    <generic-crud-modal
                        v-if="canEdit"
                        ref="publicReviewModalRef"
                        hide-activator
                        :form-component="PublicReviewContentForm"
                        :form-props="{ institutionId: organisationUnit?.id, presetPageContent: publicReviewPageContent }"
                        entity-name="PublicReviewPageContent"
                        is-update
                        wide
                        :read-only="!canEdit"
                        @update="updateSuccess(); fetchPublicReviewPageContent()"
                    />
                    <generic-crud-modal
                        v-if="canEdit && (isAdmin || isInstitutionalEditor)"
                        ref="trustConfigModalRef"
                        hide-activator
                        :form-component="OrganisationUnitTrustConfigurationForm"
                        :form-props="{ institutionId: organisationUnit?.id }"
                        entity-name="OrganisationUnitTrustConfiguration"
                        is-update
                        :read-only="!canEdit"
                        @update="updateSuccess()"
                    />
                    <generic-crud-modal
                        v-if="canEdit && (isAdmin || isInstitutionalEditor)"
                        ref="importSourceModalRef"
                        hide-activator
                        :form-component="OrganisationUnitImportSourceForm"
                        :form-props="{ institutionId: organisationUnit?.id }"
                        entity-name="OrganisationUnitImportSource"
                        is-update
                        :read-only="!canEdit"
                    />
                    <generic-crud-modal
                        v-if="canEditDefaultSubmissionContent"
                        ref="defaultSubmissionModalRef"
                        hide-activator
                        :form-component="InstitutionDefaultSubmissionContentForm"
                        :form-props="{ institutionId: organisationUnit?.id }"
                        entity-name="InstitutionDefaultSubmissionContent"
                        is-update
                        wide
                        :read-only="false"
                        @update="updateSuccess()"
                    />
                    <generic-crud-modal
                        v-if="canEdit && (isAdmin || isInstitutionalEditor)"
                        ref="outputConfigModalRef"
                        hide-activator
                        :form-component="OrganisationUnitAssociationConfigurationForm"
                        :form-props="{ institutionId: organisationUnit?.id }"
                        entity-name="OrganisationUnitAssociationConfiguration"
                        is-update
                        :read-only="!canEdit"
                        @update="associationConfigurationUpdated"
                    />
                    <generic-crud-modal
                        v-if="canEdit && (isAdmin || isInstitutionalEditor)"
                        ref="chartDisplayModalRef"
                        hide-activator
                        :form-component="ChartDisplayConfigurationForm"
                        :form-props="{ organisationUnitId: organisationUnit?.id }"
                        entity-name="ChartDisplayConfiguration"
                        is-update
                        wide
                        :read-only="!canEdit"
                    />
                    <generic-crud-modal
                        v-if="canEdit && (isAdmin || isInstitutionalLibrarian || isHeadOfLibrary)"
                        ref="dlDisplayModalRef"
                        hide-activator
                        :form-component="DLDisplayConfigurationForm"
                        :form-props="{ organisationUnitId: organisationUnit?.id }"
                        entity-name="DLDisplayConfiguration"
                        is-update
                        wide
                        :read-only="!canEdit"
                    />

                    <UiButton
                        v-if="isDigitalLibraryEnabled"
                        variant="outline"
                        size="md"
                        class="w-full sm:w-auto whitespace-normal! sm:whitespace-nowrap!"
                        @click="navigateToPublicTheses"
                    >
                        <span class="mdi mdi-eye-outline" />
                        {{ $t("routeLabel.publicDissertationsReport") }}
                    </UiButton>

                    <v-menu v-if="hasMoreInstitutionActions" location="bottom">
                        <template #activator="{ props: menuProps }">
                            <UiButton variant="outline" size="md" class="w-full sm:w-auto whitespace-normal! sm:whitespace-nowrap!" v-bind="menuProps">
                                <span class="mdi mdi-dots-horizontal" />
                                {{ $t("moreActionsLabel") }}
                                <span class="mdi mdi-chevron-down" />
                            </UiButton>
                        </template>
                        <v-list class="min-w-64 py-2 rounded-lg border border-slate-200">
                            <v-list-item
                                v-if="canEdit"
                                prepend-icon="mdi-chart-box-outline"
                                :title="$t('updateExternalIndicatorConfigurationLabel')"
                                @click="openModal(externalIndicatorsModalRef)"
                            />
                            <v-list-item
                                v-if="isDigitalLibraryEnabled && canEdit"
                                prepend-icon="mdi-text-box-edit-outline"
                                :title="$t('updatePublicReviewPageContentLabel')"
                                @click="openModal(publicReviewModalRef)"
                            />
                            <v-list-item
                                v-if="canEdit && (isAdmin || isInstitutionalEditor)"
                                prepend-icon="mdi-shield-check-outline"
                                :title="$t('updateOrganisationUnitTrustConfigurationLabel')"
                                @click="openModal(trustConfigModalRef)"
                            />
                            <v-list-item
                                v-if="canEdit && (isAdmin || isInstitutionalEditor)"
                                prepend-icon="mdi-database-import-outline"
                                :title="$t('updateOrganisationUnitImportSourceLabel')"
                                @click="openModal(importSourceModalRef)"
                            />
                            <v-list-item
                                v-if="isDigitalLibraryEnabled && canEditDefaultSubmissionContent"
                                prepend-icon="mdi-file-document-edit-outline"
                                :title="$t('updateInstitutionDefaultSubmissionContentLabel')"
                                @click="openModal(defaultSubmissionModalRef)"
                            />
                            <v-list-item
                                v-if="canEdit && (isAdmin || isInstitutionalEditor)"
                                prepend-icon="mdi-cog-outline"
                                :title="$t('updateOrganisationUnitAssociationConfigurationLabel')"
                                @click="openModal(outputConfigModalRef)"
                            />
                            <v-list-item
                                v-if="canEdit && (isAdmin || isInstitutionalEditor)"
                                prepend-icon="mdi-chart-line"
                                :title="$t('updateChartDisplayConfigurationLabel')"
                                @click="openModal(chartDisplayModalRef)"
                            />
                            <v-list-item
                                v-if="isDigitalLibraryEnabled && canEdit && (isAdmin || isInstitutionalLibrarian || isHeadOfLibrary)"
                                prepend-icon="mdi-bookshelf"
                                :title="$t('updateDLDisplayConfigurationLabel')"
                                @click="openModal(dlDisplayModalRef)"
                            />
                            <v-list-item
                                v-if="isInstitutionalEditor && canEdit"
                                prepend-icon="mdi-import"
                                :title="$t('importerLabel')"
                                @click="performNavigation('importer')"
                            />
                            <v-list-item
                                v-if="isInstitutionalEditor && canEdit"
                                prepend-icon="mdi-backup-restore"
                                :title="$t('backupLabel')"
                                @click="navigateToBackupPage"
                            />
                            <v-list-item
                                v-if="isAdmin || (isInstitutionalEditor && canEdit)"
                                prepend-icon="mdi-magnify-plus-outline"
                                :title="$t('enrichDocumentMetadata')"
                                @click="openMetadataEnrichmentDialog"
                            />
                        </v-list>
                    </v-menu>
                </template>
            </entity-landing-header>
        </template>

        <template #tabs>
            <v-tab v-if="showOverviewTab" value="overview">
                {{ $t("overviewLabel") }}
            </v-tab>
            <v-tab v-show="showOutputs" value="publications">
                {{ $t("scientificResultsListLabel") }}
            </v-tab>
            <v-tab value="employees">
                {{ $t("employeesLabel") }}
            </v-tab>
            <v-tab v-show="showProjects" value="projects">
                {{ $t("projectsLabel") }}
            </v-tab>
            <v-tab v-show="showResearchInfrastructure" value="researchInfrastructures">
                {{ $t("researchInfrastructureLabel") }}
            </v-tab>
            <v-tab value="relations">
                {{ $t("relationsLabel") }}
            </v-tab>
            <v-tab value="researchAreas">
                {{ $t("additionalInfoLabel") }}
            </v-tab>
            <v-tab v-if="ouIndicators && ouIndicators.length > 0" value="indicators">
                {{ $t("indicatorListLabel") }}
            </v-tab>
            <v-tab v-show="displaySettings.shouldDisplayVisualisations()" value="visualizations">
                {{ $t("visualizationsLabel") }}
            </v-tab>
            <v-tab v-show="displaySettings.shouldDisplayLeaderboards()" value="leaderboards">
                {{ $t("leaderboardsLabel") }}
            </v-tab>
            <v-tab v-show="canReviewDataQuality && canAssessDataQuality" value="revisions">
                {{ $t("revisionHistoryLabel") }}
            </v-tab>
            <v-tab v-show="canReviewDataQuality && canAssessDataQuality" value="dataQuality">
                {{ $t("dataQualityLabel") }}
            </v-tab>
        </template>

        <template #default>
            <v-tabs-window-item value="overview">
                <landing-overview-tab
                    v-show="showOverview"
                    :description="organisationUnit?.description"
                    is-general-description
                    description-tab="researchAreas"
                    @has-content="onOverviewContent"
                    @see-all="currentTab = $event"
                />
            </v-tabs-window-item>
            <v-tabs-window-item value="publications">
                <landing-section-card
                    :title="$t('scientificResultsListLabel')"
                    :count="totalPublications"
                    icon="mdi-file-document-multiple-outline"
                    icon-class="bg-indigo-50 text-indigo-600">
                    <template
                        v-if="canEdit || (isLibrarianUser && userInstitutionid === (organisationUnit?.id as number))"
                        #action>
                        <div class="flex flex-wrap items-center justify-end gap-2">
                            <add-publication-menu outlined />
                            <v-btn
                                v-if="isInstitutionalEditor && canEdit"
                                variant="outlined"
                                size="small"
                                class="text-none"
                                prepend-icon="mdi-database-import"
                                @click="performNavigation('importer')">
                                {{ $t("importerLabel") }}
                            </v-btn>
                        </div>
                    </template>

                    <div class="space-y-4 px-4 py-4">
                        <publication-table-component
                            ref="publicationsRef"
                            embedded
                            :publications="publications"
                            :total-publications="totalPublications"
                            :has-active-type-filters="selectedPublicationTypes.length > 0"
                            enable-export
                            :allow-comparison="isInstitutionalEditor && canEdit"
                            :endpoint-type="ExportableEndpointType.ORGANISATION_UNIT_OUTPUTS"
                            :endpoint-token-parameters="[`${organisationUnit?.id}`, `${returnOnlyNonArchived}`, publicationSearchParams]"
                            :endpoint-body-parameters="
                                {
                                    allowedTypes: selectedPublicationTypes?.map(publicationType => publicationType.value),
                                    institutionId: (organisationUnit?.id as number),
                                    commissionId: null
                                }"
                            :allow-researcher-unbinding="canEdit && isInstitutionalEditor"
                            @switch-page="switchPublicationsPage">
                            <template #top-left>
                                <search-bar-component
                                    class="w-full min-w-0 max-w-none!"
                                    :transparent="false"
                                    size="small"
                                    @search="clearSortAndPerformPublicationSearch($event)"
                                />
                            </template>
                            <template #actions>
                                <v-menu v-if="isAdmin || isInstitutionalLibrarian || isHeadOfLibrary" :close-on-content-click="false" location="bottom end">
                                    <template #activator="{ props }">
                                        <v-btn
                                            v-bind="props"
                                            variant="outlined"
                                            size="small"
                                            prepend-icon="mdi-tune"
                                            class="text-none">
                                            {{ $t('optionsLabel') }}
                                        </v-btn>
                                    </template>
                                    <div class="entity-filter-panel">
                                        <v-checkbox
                                            v-model="returnOnlyNonArchived" :label="$t('showNonArchivedLabel')" density="compact" hide-details
                                            color="primary" />
                                    </div>
                                </v-menu>
                            </template>

                            <template #type-filter-menu>
                                <publication-type-filter v-model="selectedPublicationTypes" :items="publicationTypes || []" />
                            </template>
                        </publication-table-component>
                    </div>
                </landing-section-card>
            </v-tabs-window-item>
            <v-tabs-window-item value="employees">
                <div class="space-y-5">
                    <landing-section-card
                        :title="$t('employeesLabel')"
                        :count="totalEmployees"
                        icon="mdi-account-group-outline"
                        icon-class="bg-indigo-50 text-indigo-600"
                        padded>
                        <template v-if="(organisationUnit?.id as number) > 0 && (isAdmin || isInstitutionalEditor)" #action>
                            <add-employment-modal
                                :institution-id="(organisationUnit?.id as number)"
                                @update="employeesRef?.notifyUserAndRefreshTable($event)" />
                        </template>
                        <person-table-component
                            ref="employeesRef"
                            embedded
                            hide-add-employment
                            :persons="employees"
                            :total-persons="totalEmployees"
                            :employment-institution-id="organisationUnit?.id"
                            enable-export
                            allow-comparison
                            :endpoint-type="ExportableEndpointType.ORGANISATION_UNIT_EMPLOYEES"
                            :endpoint-token-parameters="[`${organisationUnit?.id}`, personSearchParams, 'false']"
                            @switch-page="switchEmployeesPage"
                            @delete="fetchEmployees(true); fetchEmployees(false);">
                            <template #top-left>
                                <search-bar-component
                                    class="w-full min-w-0 max-w-none!"
                                    size="small" :transparent="false"
                                    @search="clearSortAndPerformPersonSearch($event)"
                                />
                            </template>
                        </person-table-component>
                    </landing-section-card>
                    <landing-section-card
                        v-if="totalAlumni > 0"
                        :title="$t('alumniLabel')"
                        :count="totalAlumni"
                        icon="mdi-school-outline"
                        icon-class="bg-indigo-50 text-indigo-600"
                        padded>
                        <person-table-component
                            ref="alumniRef"
                            embedded
                            :persons="alumni"
                            :total-persons="totalAlumni"
                            is-alumni-table
                            enable-export
                            :endpoint-type="ExportableEndpointType.ORGANISATION_UNIT_EMPLOYEES"
                            :endpoint-token-parameters="[`${organisationUnit?.id}`, personSearchParams, 'true']"
                            @switch-page="switchAlumniPage" />
                    </landing-section-card>
                </div>
            </v-tabs-window-item>
            <v-tabs-window-item value="projects">
                <landing-section-card
                    :title="$t('projectsLabel')"
                    :count="totalProjects"
                    icon="mdi-briefcase-outline"
                    icon-class="bg-indigo-50 text-indigo-600"
                    padded>
                    <template #action>
                        <v-menu :close-on-content-click="false" location="bottom end">
                            <template #activator="{ props: optionsProps }">
                                <v-btn
                                    v-bind="optionsProps"
                                    variant="outlined"
                                    size="small"
                                    class="text-none"
                                    prepend-icon="mdi-tune">
                                    {{ $t("optionsLabel") }}
                                </v-btn>
                            </template>
                            <div class="entity-filter-panel">
                                <v-checkbox
                                    v-model="returnOnlyActiveProjects"
                                    :label="$t('showOnlyActiveLabel')"
                                    density="compact"
                                    color="primary"
                                    hide-details />
                            </div>
                        </v-menu>
                    </template>
                    <project-table-component
                        ref="projectsRef"
                        embedded
                        hide-bulk-actions
                        :projects="projects"
                        :total-projects="totalProjects"
                        :has-active-status-filters="selectedProjectStatuses.length > 0"
                        :allow-unbinding="canEdit && isInstitutionalEditor"
                        @switch-page="switchProjectsPage">
                        <template #top-left>
                            <search-bar-component
                                class="w-full min-w-0 max-w-none!"
                                :transparent="false"
                                size="small"
                                @search="clearSortAndPerformProjectSearch($event)"
                            />
                        </template>
                        <template #status-filter-menu>
                            <project-status-filter v-model="selectedProjectStatuses" />
                        </template>
                    </project-table-component>
                </landing-section-card>
            </v-tabs-window-item>
            <v-tabs-window-item value="researchInfrastructures">
                <landing-section-card
                    :title="$t('researchInfrastructureLabel')"
                    :count="totalResearchInfrastructures"
                    icon="mdi-microscope"
                    icon-class="bg-indigo-50 text-indigo-600"
                    padded>
                    <template #action>
                        <div class="flex flex-wrap items-center justify-end gap-2">
                            <generic-crud-modal
                                v-if="canEdit"
                                :form-component="OrganisationUnitResearchInfrastructureContributionForm"
                                :form-props="{ fixedOrganisationUnitId: organisationUnit?.id }"
                                entity-name="OrganisationUnitResearchInfrastructureContribution"
                                @create="linkResearchInfrastructure"
                            >
                                <template #activator="{ props: activatorProps }">
                                    <v-btn
                                        v-bind="activatorProps"
                                        variant="outlined"
                                        size="small"
                                        class="text-none"
                                        prepend-icon="mdi-link-plus">
                                        {{ $t("linkResearchInfrastructureLabel") }}
                                    </v-btn>
                                </template>
                            </generic-crud-modal>
                            <v-menu :close-on-content-click="false" location="bottom end">
                                <template #activator="{ props: optionsProps }">
                                    <v-btn
                                        v-bind="optionsProps"
                                        variant="outlined"
                                        size="small"
                                        class="text-none"
                                        prepend-icon="mdi-tune">
                                        {{ $t("optionsLabel") }}
                                    </v-btn>
                                </template>
                                <div class="entity-filter-panel">
                                    <v-checkbox
                                        v-model="includeIndirectResearchInfrastructures"
                                        :label="$t('includeIndirectResearchInfrastructureLabel')"
                                        density="compact"
                                        color="primary"
                                        hide-details />
                                </div>
                            </v-menu>
                        </div>
                    </template>
                    <research-infrastructure-table-component
                        ref="researchInfrastructuresRef"
                        embedded
                        hide-bulk-actions
                        show-roles
                        :show-association-path="includeIndirectResearchInfrastructures"
                        :allow-link-editing="canEdit"
                        :research-infrastructures="researchInfrastructures"
                        :total-research-infrastructures="totalResearchInfrastructures"
                        @switch-page="switchResearchInfrastructuresPage"
                        @edit-link="startLinkUpdate"
                        @delete-link="startLinkRemoval" />
                    <generic-crud-modal
                        v-if="editedLink"
                        :key="editedLink.contribution.id"
                        ref="updateLinkModalRef"
                        hide-activator
                        :form-component="OrganisationUnitResearchInfrastructureContributionForm"
                        :form-props="{ presetContribution: editedLink.contribution }"
                        entity-name="OrganisationUnitResearchInfrastructureContribution"
                        is-update
                        @update="updateLink"
                    />
                    <persistent-question-dialog
                        v-model="displayUnlinkDialog"
                        :title="$t('areYouSureLabel')"
                        :message="$t('unlinkResearchInfrastructureMessage')"
                        @continue="removeLink"
                    />
                </landing-section-card>
            </v-tabs-window-item>
            <v-tabs-window-item value="relations">
                <landing-section-card
                    :title="$t('hierarchyTitle')"
                    icon="mdi-file-tree-outline"
                    icon-class="bg-indigo-50 text-indigo-600">
                    <template v-if="canEdit && isAdmin" #action>
                        <organisation-unit-relation-update-modal :relations="relations" :source-o-u="organisationUnit" :read-only="!canEdit || !isAdmin" @update="updateRelations">
                            <template #activator="{ props: activatorProps }">
                                <v-btn
                                    v-bind="activatorProps"
                                    variant="outlined"
                                    size="small"
                                    class="text-none"
                                    prepend-icon="mdi-pencil-outline"
                                    :title="$t('updateOURelationLabel')">
                                    {{ $t('editActionLabel') }}
                                </v-btn>
                            </template>
                        </organisation-unit-relation-update-modal>
                    </template>
                    <relations-graph
                        :nodes="relationChain?.nodes"
                        :links="relationChain?.links"
                        :current-id="organisationUnit?.id" />
                </landing-section-card>
                <landing-section-card
                    class="mt-5" :title="$t('subUnitsLabel')" :count="totalSubUnits" icon="mdi-office-building-outline"
                    padded>
                    <template v-if="(organisationUnit?.id as number) > 0 && (isAdmin || isInstitutionalEditor)" #action>
                        <add-sub-unit-modal
                            :institution-id="(organisationUnit?.id as number)"
                            @update="subUnitAdded" />
                    </template>
                    <organisation-unit-table-component
                        embedded
                        :organisation-units="subUnits"
                        :total-o-us="totalSubUnits"
                        allow-comparison
                        enable-export
                        :endpoint-type="ExportableEndpointType.ORGANISATION_UNIT_SEARCH"
                        :endpoint-token-parameters="['*', String((organisationUnit?.id as number))]"
                        :top-level-institution-id="(organisationUnit?.id as number)"
                        @switch-page="switchSubUnitsPage" />
                </landing-section-card>
            </v-tabs-window-item>
            <v-tabs-window-item value="researchAreas">
                <landing-additional-info-tab
                    :details-title="$t('generalInfoLabel')"
                    :keywords="organisationUnit?.keyword ? organisationUnit.keyword : []"
                    :description="organisationUnit?.description ? organisationUnit.description : []"
                    :can-edit="canEdit"
                    is-general-description
                    :show-remark="false"
                    @search-keyword="searchKeyword"
                    @update-keywords="updateKeywords"
                    @update-description="updateDescription"
                >
                    <template #details>
                        <landing-detail-field v-if="organisationUnit?.numberOfEmployees" :label="$t('numberOfEmployeesLabel')" :value="organisationUnit.numberOfEmployees" />
                        <landing-detail-field v-if="isAdmin && organisationUnit?.clientInstitutionCris" :label="$t('clientInstitutionCrisLabel')" :value="$t('clientInstitutionCrisLabel')" />
                        <landing-detail-field v-if="isAdmin && organisationUnit?.clientInstitutionDl" :label="$t('clientInstitutionDlLabel')" :value="$t('clientInstitutionDlLabel')" />
                        <landing-detail-field v-if="isAdmin && organisationUnit?.legalEntity" :label="$t('legalEntityLabel')" :value="$t('legalEntityLabel')" />
                        <landing-detail-field v-if="organisationUnit?.startup" :label="$t('startupLabel')" :value="$t('startupLabel')" />
                        <landing-detail-field v-if="organisationUnit?.sector" :label="$t('organisationUnitSectorLabel')" :value="getOUSectorFromValueAutoLocale(organisationUnit?.sector)" />
                        <landing-detail-field v-if="organisationUnit?.dateEstablished" :label="$t('dateEstablishedLabel')" :value="localiseDate(organisationUnit?.dateEstablished)" />
                        <landing-detail-field v-if="organisationUnit?.dateDissolved" :label="$t('dateDissolvedLabel')" :value="localiseDate(organisationUnit?.dateDissolved)" />
                        <landing-detail-field v-if="organisationUnit?.active != null" :label="$t('statusLabel')" :value="organisationUnit.active ? $t('activeStatusLabel') : $t('inactiveStatusLabel')" />
                        <landing-detail-field v-if="!organisationUnit?.location?.address" :label="$t('addressLabel')" :value="$t('notYetSetMessage')" />
                        <landing-detail-field v-if="!organisationUnit?.contact?.contactEmail" :label="$t('emailLabel')" :value="$t('notYetSetMessage')" />
                        <landing-detail-field v-if="loginStore.userLoggedIn" :label="$t('phoneNumberLabel')" :value="organisationUnit?.contact?.phoneNumber || $t('notYetSetMessage')" />
                        <landing-detail-field v-if="organisationUnit?.uris && organisationUnit.uris.length > 1" :label="$t('uriInputLabel')">
                            <uri-list :uris="organisationUnit.uris.slice(1)" />
                        </landing-detail-field>
                    </template>

                    <template #before-keywords>
                        <landing-section-card
                            :title="$t('identifiersLabel')"
                            icon="mdi-identifier"
                            icon-class="bg-indigo-50 text-indigo-600"
                            padded
                        >
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'ror', organisationUnit?.ror)"
                                    label="ROR">
                                    <identifier-link v-if="organisationUnit?.ror" :identifier="organisationUnit.ror" type="ror" compact />
                                    <span v-else>{{ $t("notYetSetMessage") }}</span>
                                </landing-detail-field>
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'scopusAfid', organisationUnit?.scopusAfid)"
                                    label="Scopus AFID">
                                    <identifier-link v-if="organisationUnit?.scopusAfid" :identifier="organisationUnit.scopusAfid" type="scopus_affiliation" compact />
                                    <span v-else>{{ $t("notYetSetMessage") }}</span>
                                </landing-detail-field>
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'openAlexId', organisationUnit?.openAlexId)"
                                    label="OpenAlex ID">
                                    <identifier-link v-if="organisationUnit?.openAlexId" :identifier="organisationUnit.openAlexId" type="open_alex" compact />
                                    <span v-else>{{ $t("notYetSetMessage") }}</span>
                                </landing-detail-field>
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'ringgold', organisationUnit?.ringgold)"
                                    label="Ringgold ID"
                                    :value="organisationUnit?.ringgold || $t('notYetSetMessage')" />
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'fundref', organisationUnit?.fundref)"
                                    label="FundRef">
                                    <identifier-link v-if="organisationUnit?.fundref" :identifier="organisationUnit.fundref" type="fundref" compact />
                                    <span v-else>{{ $t("notYetSetMessage") }}</span>
                                </landing-detail-field>
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'isni', organisationUnit?.isni)"
                                    label="ISNI">
                                    <identifier-link v-if="organisationUnit?.isni" :identifier="organisationUnit.isni" type="isni" compact />
                                    <span v-else>{{ $t("notYetSetMessage") }}</span>
                                </landing-detail-field>
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'fctId', organisationUnit?.fctId)"
                                    label="FCT ID"
                                    :value="organisationUnit?.fctId || $t('notYetSetMessage')" />
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'grid', organisationUnit?.grid)"
                                    label="GRID"
                                    :value="organisationUnit?.grid || $t('notYetSetMessage')" />
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'wikidata', organisationUnit?.wikidata)"
                                    label="Wikidata ID">
                                    <identifier-link v-if="organisationUnit?.wikidata" :identifier="organisationUnit.wikidata" type="wikidata" compact />
                                    <span v-else>{{ $t("notYetSetMessage") }}</span>
                                </landing-detail-field>
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'nationalId', organisationUnit?.nationalId)"
                                    :label="configuredNationalIdentifierLabel || $t('nationalIdLabel')">
                                    <identifier-link v-if="organisationUnit?.nationalId" :identifier="organisationUnit.nationalId" type="national_organisation_unit" compact />
                                    <span v-else>{{ $t("notYetSetMessage") }}</span>
                                </landing-detail-field>
                                <landing-detail-field
                                    v-if="isIdentifierShown(ApplicableEntityType.ORGANISATION_UNIT, 'taxNumber', organisationUnit?.taxNumber)"
                                    :label="$t('taxNumberLabel')"
                                    :value="organisationUnit?.taxNumber || $t('notYetSetMessage')" />
                            </div>
                            <entity-identifiers-list
                                :entity-identifiers="organisationUnitIdentifiers"
                                :can-edit="canEdit"
                                :entity-id="organisationUnit?.id"
                                :containing-entity-type="ApplicableEntityType.ORGANISATION_UNIT"
                                :concrete-entity-type="ApplicableEntityType.ORGANISATION_UNIT"
                                @updated="fetchIdentifiers"
                            />
                        </landing-section-card>
                        <landing-section-card
                            v-if="(organisationUnit?.location?.latitude && organisationUnit?.location?.longitude) || organisationUnit?.location?.address"
                            :title="$t('locationLabel')"
                            icon="mdi-map-marker-outline"
                            icon-class="bg-rose-50 text-rose-600"
                            padded
                        >
                            <p v-if="organisationUnit?.location?.address" class="mb-3 text-sm text-slate-700">
                                {{ organisationUnit.location.address }}
                            </p>
                            <open-layers-map
                                ref="mapRef"
                                height="250px"
                                :init-coordinates="[organisationUnit?.location?.longitude as number, organisationUnit?.location?.latitude as number]"
                                :init-address="organisationUnit?.location?.address"
                                :read-only="true"
                                :show-input="false"
                            />
                        </landing-section-card>
                    </template>

                    <landing-research-areas-section
                        :research-areas="organisationUnit?.researchAreas"
                        :can-edit="canEdit"
                        @update="updateResearchAreas"
                    />
                </landing-additional-info-tab>
            </v-tabs-window-item>
            <v-tabs-window-item value="indicators">
                <landing-section-card
                    :title="$t('indicatorListLabel')"
                    icon="mdi-chart-box-outline"
                    icon-class="bg-indigo-50 text-indigo-600"
                    padded>
                    <indicators-section
                        :indicators="ouIndicators"
                        :applicable-types="[ApplicableEntityType.ORGANISATION_UNIT]"
                        :entity-id="organisationUnit?.id"
                        :entity-type="ApplicableEntityType.PERSON"
                        :can-edit="false"
                        show-statistics
                        @updated="fetchIndicators"
                    />
                </landing-section-card>
            </v-tabs-window-item>
            <v-tabs-window-item value="visualizations">
                <landing-section-card
                    :title="$t('visualizationsLabel')"
                    icon="mdi-chart-bar"
                    icon-class="bg-indigo-50 text-indigo-600"
                    padded>
                    <organisation-unit-visualizations
                        :organisation-unit-id="(organisationUnit?.id as number)"
                        :display-settings="displaySettings.displaySettings.value"
                        :digital-library-display-settings="displaySettingsDL.displaySettings.value"
                        :display-publications-tab="displaySettings.shouldDisplayPublicationTab()"
                        :display-type-ratios-tab="displaySettings.shouldDisplayTypeTab()"
                        :display-statistics-tab="displaySettings.shouldDisplayStatisticsTab()"
                        :display-projects-tab="displaySettings.shouldDisplayProjectsTab()"
                        :is-digital-library-client="organisationUnit?.clientInstitutionDl"
                    />
                </landing-section-card>
            </v-tabs-window-item>
            <v-tabs-window-item value="leaderboards">
                <landing-section-card
                    :title="$t('leaderboardsLabel')"
                    icon="mdi-podium"
                    icon-class="bg-indigo-50 text-indigo-600"
                    padded>
                    <organisation-unit-leaderboards
                        :organisation-unit-id="(organisationUnit?.id as number)"
                        :display-settings="displaySettings.displaySettings.value"
                        :digital-library-display-settings="displaySettingsDL.displaySettings.value"
                        :display-publications-tab="displaySettings.shouldDisplayPublicationLeaderboards()"
                        :display-citations-tab="displaySettings.shouldDisplayCitationLeaderboards()"
                        :display-points-tab="displaySettings.shouldDisplayAssessmentPointsLeaderboards()"
                        :is-digital-library-client="organisationUnit?.clientInstitutionDl"
                    />
                </landing-section-card>
            </v-tabs-window-item>
            <v-tabs-window-item value="revisions">
                <landing-section-card
                    :title="$t('revisionHistoryLabel')"
                    icon="mdi-history"
                    icon-class="bg-indigo-50 text-indigo-600"
                    padded>
                    <revision-history-table-component
                        :entity-type="EntityType.ORGANISATION_UNIT"
                        :entity-id="organisationUnit?.id"
                        @restored="() => fetchOU(false)"
                        @show-assessment-details="showAssessmentDetails"
                    />
                </landing-section-card>
            </v-tabs-window-item>
            <v-tabs-window-item value="dataQuality">
                <landing-section-card
                    :title="$t('dataQualityLabel')"
                    icon="mdi-shield-check-outline"
                    icon-class="bg-indigo-50 text-indigo-600"
                    padded>
                    <data-quality-tabs-component
                        ref="dataQualityTabsRef"
                        :entity-type="EntityType.ORGANISATION_UNIT"
                        :entity-id="organisationUnit?.id"
                        :record-name="returnCurrentLocaleContent(organisationUnit?.name) ?? ''"
                    />
                </landing-section-card>
            </v-tabs-window-item>
        </template>

        <template #footer>
            <toast v-model="snackbar" :message="snackbarMessage" />

            <persistent-question-dialog
                v-model="displayPersistentDialog"
                :title="$t('selectEnrichmentTypeLabel')"
                :message="$t('selectEnrichmentTypeMessage')"
                :radio-options="[{title: $t('uiBasedLabel'), value: 1}, {title: $t('automaticLabel'), value: 2}]"
                show-radio-options
                @continue="startMetadataEnrichment"
            />
        </template>
    </landing-page-layout>
</template>

<script lang="ts">
import FeaturedIdentifiers from '@/components/landing/FeaturedIdentifiers.vue';
import { useIdentifierConfiguration } from '@/composables/useCrisContextInformation';
import { computed, onMounted, watch, nextTick } from 'vue';
import { defineComponent, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import PublicationTypeFilter from '@/components/publication/PublicationTypeFilter.vue';
import PublicationTableComponent from '@/components/publication/PublicationTableComponent.vue';
import { type DocumentPublicationIndex, PublicationType, ThesisType } from '@/models/PublicationModel';
import OpenLayersMap from '../../components/core/OpenLayersMap.vue';
import RelationsGraph from '../../components/core/RelationsGraph.vue';
import AddSubUnitModal from '@/components/organisationUnit/AddSubUnitModal.vue';
import AddEmploymentModal from '@/components/person/involvement/AddEmploymentModal.vue';
import LandingResearchAreasSection from '@/components/landing/LandingResearchAreasSection.vue';
import LandingSectionCard from '@/components/landing/LandingSectionCard.vue';
import type { OrganisationUnitAssociationConfiguration, OrganisationUnitIndex, OrganisationUnitRelationRequest, OrganisationUnitRelationResponse, OrganisationUnitRequest, OrganisationUnitResponse } from '@/models/OrganisationUnitModel';
import OrganisationUnitService from '@/services/OrganisationUnitService';
import DataQualityService from '@/services/revision/DataQualityService';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { useI18n } from 'vue-i18n';
import { ApplicableEntityType, ExportableEndpointType, type MultilingualContent } from '@/models/Common';
import PersonTableComponent from '@/components/person/PersonTableComponent.vue';
import ProjectTableComponent from '@/components/project/ProjectTableComponent.vue';
import ProjectStatusFilter from '@/components/project/ProjectStatusFilter.vue';
import ProjectService from '@/services/project/ProjectService';
import ResearchInfrastructureTableComponent from '@/components/researchInfrastructure/ResearchInfrastructureTableComponent.vue';
import ResearchInfrastructureService from '@/services/ResearchInfrastructureService';
import type { OrganisationUnitResearchInfrastructureContribution, ResearchInfrastructureTableItem } from '@/models/ResearchInfrastructureModel';
import OrganisationUnitResearchInfrastructureContributionForm from '@/components/researchInfrastructure/OrganisationUnitResearchInfrastructureContributionForm.vue';
import type { ProjectIndex, ProjectStatus } from '@/models/ProjectModel';
import type { PersonIndex } from '@/models/PersonModel';
import PersonService from '@/services/PersonService';
import GenericCrudModal from '@/components/core/GenericCrudModal.vue';
import OrganisationUnitRelationUpdateModal from '@/components/organisationUnit/update/OrganisationUnitRelationUpdateModal.vue';
import DocumentPublicationService from '@/services/DocumentPublicationService';
import { getErrorMessageForErrorKey } from '@/i18n';
import OrganisationUnitTableComponent from '@/components/organisationUnit/OrganisationUnitTableComponent.vue';
import IdentifierLink from '@/components/core/IdentifierLink.vue';
import UriList from '@/components/core/UriList.vue';
import OrganisationUnitUpdateForm from '@/components/organisationUnit/update/OrganisationUnitUpdateForm.vue';
import StatisticsService from '@/services/StatisticsService';
import EntityIndicatorService from '@/services/assessment/EntityIndicatorService';
import { type EntityIndicatorResponse, StatisticsType } from '@/models/AssessmentModel';
import { useLoginStore } from '@/stores/loginStore';
import Toast from '@/components/core/Toast.vue';
import { useUserRole } from '@/composables/useUserRole';
import OrganisationUnitLogo from '@/components/organisationUnit/OrganisationUnitLogo.vue';
import ExternalIndicatorsConfigurationForm from '@/components/assessment/indicators/ExternalIndicatorsConfigurationForm.vue';
import IndicatorsSection from '@/components/assessment/indicators/IndicatorsSection.vue';
import { getPublicationTypesForGivenLocale, getPublicationTypeTitleFromValueAutoLocale } from '@/i18n/publicationType';
import AddPublicationMenu from '@/components/publication/AddPublicationMenu.vue';
import SearchBarComponent from '@/components/core/SearchBarComponent.vue';
import PublicReviewContentForm from '@/components/thesisLibrary/PublicReviewContentForm.vue';
import { type PublicReviewPageContent } from '@/models/ThesisLibraryModel';
import PublicReviewPageConfigurationService from '@/services/thesisLibrary/PublicReviewPageConfigurationService';
import OrganisationUnitTrustConfigurationForm from '@/components/organisationUnit/OrganisationUnitTrustConfigurationForm.vue';
import OrganisationUnitImportSourceForm from '@/components/organisationUnit/OrganisationUnitImportSourceForm.vue';
import InstitutionDefaultSubmissionContentForm from '@/components/organisationUnit/InstitutionDefaultSubmissionContentForm.vue';
import OrganisationUnitAssociationConfigurationForm from '@/components/organisationUnit/OrganisationUnitAssociationConfigurationForm.vue';
import OrganisationUnitAssociationConfigurationService from '@/services/OrganisationUnitAssociationConfigurationService';
import { type AxiosResponseHeaders } from 'axios';
import { injectFairSignposting } from '@/utils/FairSignpostingHeadUtil';
import OrganisationUnitVisualizations from '@/components/organisationUnit/OrganisationUnitVisualizations.vue';
import OrganisationUnitLeaderboards from '@/components/organisationUnit/OrganisationUnitLeaderboards.vue';
import ChartDisplayConfigurationForm from '@/components/organisationUnit/ChartDisplayConfigurationForm.vue';
import { useOUChartDisplay } from '@/composables/useOUChartDisplay';
import { useDLChartDisplay } from '@/composables/useDLChartDisplay';
import DLDisplayConfigurationForm from '@/components/organisationUnit/DLDisplayConfigurationForm.vue';
import InstitutionDefaultSubmissionContentService from '@/services/InstitutionDefaultSubmissionContentService';
import LocalizedLink from '@/components/localization/LocalizedLink.vue';
import PersistentQuestionDialog from '@/components/core/comparators/PersistentQuestionDialog.vue';
import ImportService from '@/services/importer/ImportService';
import { getOUSectorFromValueAutoLocale } from '@/i18n/ouSector';
import { localiseDate } from '@/utils/DateUtil';
import type { EntityIdentifierResponse } from '@/models/IdentifierModel';
import EntityIdentifiersList from '@/components/core/identifiers/EntityIdentifiersList.vue';
import EntityIdentifierService from '@/services/EntityIdentifierService';
import RevisionHistoryTableComponent from '@/components/core/revisions/RevisionHistoryTableComponent.vue';
import { EntityType } from '@/models/MergeModel';
import DataQualityTabsComponent from '@/components/core/revisions/DataQualityTabsComponent.vue';
import EntityLandingHeader from '@/components/landing/EntityLandingHeader.vue';
import LandingMetaItem from '@/components/landing/LandingMetaItem.vue';
import LandingDetailField from '@/components/landing/LandingDetailField.vue';
import LandingAdditionalInfoTab from '@/components/landing/LandingAdditionalInfoTab.vue';
import LandingOverviewTab from '@/components/landing/LandingOverviewTab.vue';
import { useLandingOverview } from '@/composables/useLandingOverview';
import LandingPageLayout from '@/components/landing/LandingPageLayout.vue';
import { UiButton } from '@/components/ui/button';
import { useCrisContextInformation } from '@/composables/useCrisContextInformation.js';

import { useNationalIdentifierLabel } from '@/composables/useCrisContextInformation';
export default defineComponent({
    name: "OrgUnitLanding",
    components: { FeaturedIdentifiers, PublicationTypeFilter, LandingPageLayout, PublicationTableComponent, OpenLayersMap, LandingResearchAreasSection, LandingSectionCard, Toast, RelationsGraph, AddSubUnitModal, AddEmploymentModal, PersonTableComponent, GenericCrudModal, OrganisationUnitRelationUpdateModal, IndicatorsSection, OrganisationUnitTableComponent, IdentifierLink, UriList, OrganisationUnitLogo, AddPublicationMenu, SearchBarComponent, OrganisationUnitVisualizations, OrganisationUnitLeaderboards, LocalizedLink, PersistentQuestionDialog, EntityIdentifiersList, RevisionHistoryTableComponent, DataQualityTabsComponent, EntityLandingHeader, LandingMetaItem, LandingDetailField, LandingAdditionalInfoTab, LandingOverviewTab, UiButton, ProjectTableComponent, ProjectStatusFilter, ResearchInfrastructureTableComponent },
    setup() {
        const { isIdentifierShown } = useIdentifierConfiguration();
        const { configuredNationalIdentifierLabel } = useNationalIdentifierLabel(ApplicableEntityType.ORGANISATION_UNIT);
        const currentTab = ref("overview");

        const dataQualityTabsRef = ref<typeof DataQualityTabsComponent>();
        const updateModalRef = ref<{ dialog: boolean } | null>(null);
        const externalIndicatorsModalRef = ref<{ dialog: boolean } | null>(null);
        const publicReviewModalRef = ref<{ dialog: boolean } | null>(null);
        const trustConfigModalRef = ref<{ dialog: boolean } | null>(null);
        const importSourceModalRef = ref<{ dialog: boolean } | null>(null);
        const defaultSubmissionModalRef = ref<{ dialog: boolean } | null>(null);
        const outputConfigModalRef = ref<{ dialog: boolean } | null>(null);
        const chartDisplayModalRef = ref<{ dialog: boolean } | null>(null);
        const dlDisplayModalRef = ref<{ dialog: boolean } | null>(null);

        const openModal = (modal: { dialog: boolean } | null) => {
            if (modal) {
                modal.dialog = true;
            }
        };

        const showAssessmentDetails = (
            version: { majorVersion: number, minorVersion: number }) => {
            currentTab.value = "dataQuality";

            nextTick(() => dataQualityTabsRef.value?.selectVersion(
                version.majorVersion, version.minorVersion));
        };
        const displayPersistentDialog = ref(false);

        const snackbar = ref(false);
        const snackbarMessage = ref("");

        const router = useRouter();
        const currentRoute = useRoute();

        const organisationUnit = ref<OrganisationUnitResponse>();
        const { showOverview, showOverviewTab, onOverviewContent } = useLandingOverview(
            organisationUnit,
            currentTab,
            "employees",
        );

        const relationChain = ref();

        const publications = ref<DocumentPublicationIndex[]>([]);
        const totalPublications = ref<number>(0);

        const employees = ref<PersonIndex[]>([]);
        const totalEmployees = ref<number>(0);

        const alumni = ref<PersonIndex[]>([]);
        const totalAlumni = ref<number>(0);

        const publicationsPage = ref(0);
        const publicationsSize = ref(1);
        const publicationsSort = ref("");
        const publicationsDirection = ref("");
        const publicationSearchParams = ref("tokens=*");

        const employeesPage = ref(0);
        const employeesSize = ref(1);
        const employeesSort = ref("");
        const employeesDirection = ref("");
        const alumniPage = ref(0);
        const alumniSize = ref(1);
        const alumniSort = ref("");
        const alumniDirection = ref("");
        const personSearchParams = ref("tokens=*");

        const projects = ref<ProjectIndex[]>([]);
        const totalProjects = ref<number>(0);
        const projectsPage = ref(0);
        const projectsSize = ref(10);
        const projectsSort = ref("");
        const projectsDirection = ref("");
        const projectSearchParams = ref("tokens=*");
        const selectedProjectStatuses = ref<ProjectStatus[]>([]);
        const returnOnlyActiveProjects = ref(false);
        const projectsRef = ref<typeof ProjectTableComponent>();

        const researchInfrastructures = ref<ResearchInfrastructureTableItem[]>([]);
        const totalResearchInfrastructures = ref<number>(0);
        const researchInfrastructuresPage = ref(0);
        const researchInfrastructuresSize = ref(10);
        const researchInfrastructuresSort = ref("");
        const researchInfrastructuresDirection = ref("");
        const researchInfrastructuresRef = ref<typeof ResearchInfrastructureTableComponent>();
        const includeIndirectResearchInfrastructures = ref(false);
        const editedLink = ref<{ researchInfrastructureId: number, contribution: OrganisationUnitResearchInfrastructureContribution }>();
        const updateLinkModalRef = ref<{ dialog: boolean } | null>(null);
        const removedLink = ref<{ researchInfrastructureId: number, contribution: OrganisationUnitResearchInfrastructureContribution }>();
        const displayUnlinkDialog = ref(false);

        const subUnitsPage = ref(0);
        const subUnitsSize = ref(10);
        const subUnitsSort = ref("");
        const subUnitsDirection = ref("");

        const canEdit = ref(false);
        const canAssessDataQuality = ref(false);
        const canEditDefaultSubmissionContent = ref(false);

        const i18n = useI18n();

        const relations = ref<OrganisationUnitRelationResponse[]>([]);

        const subUnits = ref<OrganisationUnitIndex[]>([]);
        const totalSubUnits = ref<number>(0);

        const ouIndicators = ref<EntityIndicatorResponse[]>();

        const loginStore = useLoginStore();

        const {
            isAdmin, isInstitutionalEditor,
            isInstitutionalLibrarian, isHeadOfLibrary,
            loggedInUser, userInstitutionid,
            isLibrarianUser, canReviewDataQuality
        } = useUserRole();

        const { isDigitalLibraryEnabled } = useCrisContextInformation();

        const hasMoreInstitutionActions = computed(() =>
            canEdit.value
            || canEditDefaultSubmissionContent.value
            || (isInstitutionalEditor.value && canEdit.value)
            || isAdmin.value
        );

        const publicationTypes = computed(() => getPublicationTypesForGivenLocale()?.filter(type => type.value !== PublicationType.PROCEEDINGS));
        const selectedPublicationTypes = ref<{ title: string, value: PublicationType }[]>([]);
        const returnOnlyNonArchived = ref(false);

        const employeesRef = ref<typeof PersonTableComponent>();
        const alumniRef = ref<typeof PersonTableComponent>();
        const publicationsRef = ref<typeof PublicationTableComponent>();

        const showOutputs = ref(false);
        const showProjects = ref(false);
        const showResearchInfrastructure = ref(false);

        const displaySettings = useOUChartDisplay(parseInt(currentRoute.params.id as string));
        const displaySettingsDL = useDLChartDisplay(parseInt(currentRoute.params.id as string));

        const organisationUnitIdentifiers = ref<EntityIdentifierResponse[]>([]);

        onMounted(() => {
            if (loginStore.userLoggedIn) {
                DataQualityService.canAssessDataQuality(
                    EntityType.ORGANISATION_UNIT,
                    parseInt(currentRoute.params.id as string)
                ).then((response) => {
                    canAssessDataQuality.value = response.data;
                });

                OrganisationUnitService.canEdit(parseInt(currentRoute.params.id as string)).then((response) => {
                    canEdit.value = response.data;
                });

                InstitutionDefaultSubmissionContentService.canEdit(parseInt(currentRoute.params.id as string)).then((response) => {
                    canEditDefaultSubmissionContent.value = response.data;
                });
            }

            StatisticsService.registerOUView(parseInt(currentRoute.params.id as string));

            fetchOU(true);
            fetchIdentifiers();
            fetchIndicators();
            fetchRelations();

            OrganisationUnitService.getAllRelationsForSourceOU(parseInt(currentRoute.params.id as string)).then((response) => {
                relations.value = response.data;
            });

            selectedPublicationTypes.value.splice(0);
            if (isInstitutionalLibrarian.value || isHeadOfLibrary.value) {
                selectedPublicationTypes.value.push(
                    {
                        title: getPublicationTypeTitleFromValueAutoLocale(PublicationType.THESIS) as string,
                        value: PublicationType.THESIS
                    }
                );
            }

            fetchPublicReviewPageContent();
        });

        const fetchOU = (uponStartup: boolean) => {
            OrganisationUnitAssociationConfigurationService.fetchConfigurationForOrganisationUnit(
                parseInt(currentRoute.params.id as string)
            ).then((response) => {
                showOutputs.value = response.data.showOutputs;
                showProjects.value = response.data.showProjects;
                showResearchInfrastructure.value = response.data.showResearchInfrastructure;

                injectFairSignposting(response.headers as AxiosResponseHeaders);

                OrganisationUnitService.readOU(
                    parseInt(currentRoute.params.id as string)
                ).then((response) => {
                    organisationUnit.value = response.data;

                    document.title = returnCurrentLocaleContent(organisationUnit.value.name) as string;

                    if(uponStartup) {
                        const operations =
                            [fetchEmployees(false), fetchEmployees(true)];
                        if (showProjects.value) {
                            operations.push(fetchProjects());
                        }
                        if (showResearchInfrastructure.value) {
                            operations.push(fetchResearchInfrastructures());
                        }
                        if (showOutputs.value) {
                            operations.push(fetchPublications());
                        }

                        Promise.all(operations).then(() => {
                            setStartTab();
                        });
                    }

                    fetchSubUnits();
                }).catch(() => {
                    router.push({ name: "notFound" });
                });
            });
        };

        const fetchSubUnits = () => {
            OrganisationUnitService.readOUSubUnits(
                parseInt(currentRoute.params.id as string),
                `page=${subUnitsPage.value}&size=${subUnitsSize.value}&sort=${subUnitsSort.value}`
            ).then((response) => {
                subUnits.value = response.data.content;
                totalSubUnits.value = response.data.totalElements;
            });
        };

        const fetchRelations = () => {
            return OrganisationUnitService.readOURelationsGraph(parseInt(currentRoute.params.id as string)).then((response) => {
                relationChain.value = response.data;
            });
        };

        const fetchIndicators = () => {
            EntityIndicatorService.fetchOUIndicators(parseInt(currentRoute.params.id as string)).then(response => {
                ouIndicators.value = response.data;
            });
        };

        const fetchIdentifiers = () => {
            EntityIdentifierService.fetchOUIdentifiers(parseInt(currentRoute.params.id as string)).then(response => {
                organisationUnitIdentifiers.value = response.data;
            });
        };

        const switchSubUnitsPage = (nextPage: number, pageSize: number, sortField: string, sortDir: string) => {
            subUnitsPage.value = nextPage;
            subUnitsSize.value = pageSize;
            subUnitsSort.value = sortField;
            subUnitsDirection.value = sortDir;
            fetchSubUnits();
        };

        const switchPublicationsPage = (nextPage: number, pageSize: number, sortField: string, sortDir: string) => {
            publicationsPage.value = nextPage;
            publicationsSize.value = pageSize;
            publicationsSort.value = sortField;
            publicationsDirection.value = sortDir;
            fetchPublications();
        };

        const switchEmployeesPage = (nextPage: number, pageSize: number, sortField: string, sortDir: string) => {
            employeesPage.value = nextPage;
            employeesSize.value = pageSize;
            employeesSort.value = sortField;
            employeesDirection.value = sortDir;
            fetchEmployees(false);
        };

        const switchAlumniPage = (nextPage: number, pageSize: number, sortField: string, sortDir: string) => {
            alumniPage.value = nextPage;
            alumniSize.value = pageSize;
            alumniSort.value = sortField;
            alumniDirection.value = sortDir;
            fetchEmployees(true);
        };

        const fetchPublications = () => {
            return DocumentPublicationService.findPublicationsForOrganisationUnit(
                parseInt(currentRoute.params.id as string),
                selectedPublicationTypes.value.map(publicationType => publicationType.value),
                `${publicationSearchParams.value}&page=${publicationsPage.value}&size=${publicationsSize.value}&sort=${publicationsSort.value},${publicationsDirection.value}`,
                returnOnlyNonArchived.value
            ).then((publicationResponse) => {
                publications.value = publicationResponse.data.content;
                totalPublications.value = publicationResponse.data.totalElements;
            });
        };

        const fetchEmployees = (fetchAlumni: boolean) => {
            return PersonService.findEmployeesForOU(
                parseInt(currentRoute.params.id as string),
                `${personSearchParams.value}&page=${fetchAlumni ? alumniPage.value : employeesPage.value}&size=${fetchAlumni ? alumniSize.value : employeesSize.value}&sort=${fetchAlumni ? alumniSort.value : employeesSort.value},${fetchAlumni ? alumniDirection.value : employeesDirection.value}`,
                fetchAlumni
            ).then((response) => {
                if (fetchAlumni) {
                    alumni.value = response.data.content;
                    totalAlumni.value = response.data.totalElements;
                } else {
                    employees.value = response.data.content;
                    totalEmployees.value = response.data.totalElements;
                }
            });
        };

        const switchProjectsPage = (nextPage: number, pageSize: number, sortField?: string, sortDir?: string) => {
            projectsPage.value = nextPage;
            projectsSize.value = pageSize;
            projectsSort.value = sortField ?? "";
            projectsDirection.value = sortDir ?? "";
            fetchProjects();
        };

        const fetchProjects = () => {
            return ProjectService.findProjectsForOrganisationUnit(
                parseInt(currentRoute.params.id as string),
                `${projectSearchParams.value}&page=${projectsPage.value}&size=${projectsSize.value}&sort=${projectsSort.value},${projectsDirection.value}`,
                returnOnlyActiveProjects.value,
                selectedProjectStatuses.value
            ).then((response) => {
                projects.value = response.data.content;
                totalProjects.value = response.data.totalElements;
            });
        };

        watch([selectedProjectStatuses, returnOnlyActiveProjects], () => {
            projectsRef.value?.setSortAndPageOption([], 1);
            projectsPage.value = 0;
            fetchProjects();
        });

        const switchResearchInfrastructuresPage = (nextPage: number, pageSize: number, sortField?: string, sortDir?: string) => {
            researchInfrastructuresPage.value = nextPage;
            researchInfrastructuresSize.value = pageSize;
            researchInfrastructuresSort.value = sortField ?? "";
            researchInfrastructuresDirection.value = sortDir ?? "";
            fetchResearchInfrastructures();
        };

        const fetchResearchInfrastructures = () => {
            return ResearchInfrastructureService.findResearchInfrastructuresForOrganisationUnit(
                parseInt(currentRoute.params.id as string),
                includeIndirectResearchInfrastructures.value,
                `&page=${researchInfrastructuresPage.value}&size=${researchInfrastructuresSize.value}&sort=${researchInfrastructuresSort.value},${researchInfrastructuresDirection.value}`
            ).then((response) => {
                researchInfrastructures.value = response.data.content.map(result => ({
                    ...result.researchInfrastructure,
                    associationPath: result.associationPath,
                    directContributions: result.directContributions,
                    personContributions: result.personContributions
                }));
                totalResearchInfrastructures.value = response.data.totalElements;
            });
        };

        const showLinkError = (error: any) => {
            snackbarMessage.value = getErrorMessageForErrorKey(error.response?.data?.message);
            snackbar.value = true;
        };

        const linkResearchInfrastructure = (contribution: OrganisationUnitResearchInfrastructureContribution) => {
            const { researchInfrastructureId, ...body } = contribution;
            ResearchInfrastructureService.addOrganisationUnitContribution(researchInfrastructureId as number, body).then(() => {
                snackbarMessage.value = i18n.t("savedMessage");
                snackbar.value = true;
                fetchResearchInfrastructures();
            }).catch(showLinkError);
        };

        const startLinkUpdate = async (researchInfrastructureId: number, contribution: OrganisationUnitResearchInfrastructureContribution) => {
            editedLink.value = undefined;
            await nextTick();
            editedLink.value = { researchInfrastructureId, contribution };
            await nextTick();
            updateLinkModalRef.value!.dialog = true;
        };

        const updateLink = (contribution: OrganisationUnitResearchInfrastructureContribution) => {
            const link = editedLink.value!;
            ResearchInfrastructureService.updateOrganisationUnitContribution(
                link.researchInfrastructureId, link.contribution.id as number, contribution
            ).then(() => {
                snackbarMessage.value = i18n.t("updatedSuccessMessage");
                snackbar.value = true;
                fetchResearchInfrastructures();
            }).catch(showLinkError);
        };

        const startLinkRemoval = (researchInfrastructureId: number, contribution: OrganisationUnitResearchInfrastructureContribution) => {
            removedLink.value = { researchInfrastructureId, contribution };
            displayUnlinkDialog.value = true;
        };

        const removeLink = () => {
            const link = removedLink.value!;
            ResearchInfrastructureService.deleteOrganisationUnitContribution(
                link.researchInfrastructureId, link.contribution.id as number
            ).then(() => {
                snackbarMessage.value = i18n.t("updatedSuccessMessage");
                snackbar.value = true;
                fetchResearchInfrastructures();
            }).catch(showLinkError);
        };

        watch(includeIndirectResearchInfrastructures, () => {
            researchInfrastructuresRef.value?.setSortAndPageOption([], 1);
            researchInfrastructuresPage.value = 0;
            fetchResearchInfrastructures();
        });

        const clearSortAndPerformProjectSearch = (tokenParams: string) => {
            projectSearchParams.value = tokenParams;
            projectsRef.value?.setSortAndPageOption([], 1);
            projectsPage.value = 0;
            projectsSort.value = "";
            projectsDirection.value = "";
            fetchProjects();
        };

        const clearSortAndPerformPersonSearch = (tokenParams: string) => {
            personSearchParams.value = tokenParams;
            employeesRef.value?.setSortAndPageOption([], 1);
            alumniRef.value?.setSortAndPageOption([], 1);
            employeesPage.value = 0;
            employeesSort.value = "";
            employeesDirection.value = "";
            fetchEmployees(false);
            fetchEmployees(true);
        };

        const clearSortAndPerformPublicationSearch = (tokenParams: string) => {
            publicationSearchParams.value = tokenParams;
            publicationsRef.value?.setSortAndPageOption([], 1);
            publicationsPage.value = 0;
            publicationsSort.value = "";
            publicationsDirection.value = "";
            fetchPublications();
        };

        const setStartTab = () => {
            if (currentTab.value !== "dataQuality" && showOverview.value) {
                currentTab.value = "overview";
            }
        };

        const updateKeywords = (keywords: MultilingualContent[]) => {
            organisationUnit.value!.keyword = keywords;
            performUpdate(false);
        };

        const updateDescription = (description: MultilingualContent[]) => {
            organisationUnit.value!.description = description;
            performUpdate(false);
        };

        const updateBasicInfo = (basicInfo: OrganisationUnitRequest) => {
            organisationUnit.value!.name = basicInfo.name;
            organisationUnit.value!.nameAbbreviation = basicInfo.nameAbbreviation;
            organisationUnit.value!.location = basicInfo.location;
            organisationUnit.value!.contact = basicInfo.contact;
            organisationUnit.value!.scopusAfid = basicInfo.scopusAfid;
            organisationUnit.value!.openAlexId = basicInfo.openAlexId;
            organisationUnit.value!.ror = basicInfo.ror;
            organisationUnit.value!.ringgold = basicInfo.ringgold;
            organisationUnit.value!.fundref = basicInfo.fundref;
            organisationUnit.value!.isni = basicInfo.isni;
            organisationUnit.value!.taxNumber = basicInfo.taxNumber;
            organisationUnit.value!.fctId = basicInfo.fctId;
            organisationUnit.value!.grid = basicInfo.grid;
            organisationUnit.value!.wikidata = basicInfo.wikidata;
            organisationUnit.value!.nationalId = basicInfo.nationalId;
            organisationUnit.value!.uris = basicInfo.uris;
            organisationUnit.value!.allowedThesisTypes = basicInfo.allowedThesisTypes;
            organisationUnit.value!.clientInstitutionCris = basicInfo.clientInstitutionCris;
            organisationUnit.value!.validatingEmailDomainCris = basicInfo.validatingEmailDomainCris;
            organisationUnit.value!.allowingSubdomainsCris = basicInfo.allowingSubdomainsCris;
            organisationUnit.value!.institutionEmailDomainCris = basicInfo.institutionEmailDomainCris;
            organisationUnit.value!.legalEntity = basicInfo.legalEntity;
            organisationUnit.value!.clientInstitutionDl = basicInfo.clientInstitutionDl;
            organisationUnit.value!.validatingEmailDomainDl = basicInfo.validatingEmailDomainDl;
            organisationUnit.value!.allowingSubdomainsDl = basicInfo.allowingSubdomainsDl;
            organisationUnit.value!.institutionEmailDomainDl = basicInfo.institutionEmailDomainDl;
            organisationUnit.value!.sector = basicInfo.sector;
            organisationUnit.value!.startup = basicInfo.startup;
            organisationUnit.value!.dateEstablished = basicInfo.dateEstablished;
            organisationUnit.value!.dateDissolved = basicInfo.dateDissolved;
            organisationUnit.value!.active = basicInfo.active;
            organisationUnit.value!.numberOfEmployees = basicInfo.numberOfEmployees;
            organisationUnit.value!.postalAddress = basicInfo.postalAddress;
            performUpdate(false);
        };

        const updateRelations = async (newRelations: OrganisationUnitRelationRequest[], toDelete: number[]) => {
            await Promise.all(toDelete.map(relationIdToDelete => OrganisationUnitService.deleteOURelation(relationIdToDelete)));

            const relationsForUpdate = newRelations.filter(relation => relation.id);
            const relationsToAdd = newRelations.filter(relation => !relation.id);

            if (relationsForUpdate.length === 0) {
                await addNewRelations(relationsToAdd);
                return;
            }

            await Promise.all(relationsForUpdate.map(relation => OrganisationUnitService.updateOURelation(relation, relation.id)));

            if (relationsToAdd.length > 0) {
                await addNewRelations(relationsToAdd);
            }

            await fetchAndSetRelations();
        };

        const addNewRelations = async (relationsToAdd: OrganisationUnitRelationRequest[]) => {
            await Promise.all(relationsToAdd.map(relation => OrganisationUnitService.createOURelation(relation)));
            await fetchAndSetRelations();
        };

        const subUnitAdded = (success: boolean) => {
            snackbarMessage.value = i18n.t(success ? "savedMessage" : "genericErrorMessage");
            snackbar.value = true;
            fetchSubUnits();
            fetchAndSetRelations();
        };

        const fetchAndSetRelations = async () => {
            await fetchRelations();
            const sourceOUId = parseInt(currentRoute.params.id as string);
            const response = await OrganisationUnitService.getAllRelationsForSourceOU(sourceOUId);
            relations.value = response.data;
        };

        const updateResearchAreas = (researchAreaIds: number[]) => {
            const updateRequest: OrganisationUnitRequest = {
                name: organisationUnit.value!.name,
                nameAbbreviation: organisationUnit.value?.nameAbbreviation,
                keyword: organisationUnit.value!.keyword,
                description: organisationUnit.value!.description,
                researchAreasId: researchAreaIds,
                location: organisationUnit.value?.location,
                contact: organisationUnit.value?.contact,
                ror: organisationUnit.value?.ror,
                ringgold: organisationUnit.value?.ringgold,
                fundref: organisationUnit.value?.fundref,
                isni: organisationUnit.value?.isni,
                fctId: organisationUnit.value?.fctId,
                grid: organisationUnit.value?.grid,
                nationalId: organisationUnit.value?.nationalId,
                wikidata: organisationUnit.value?.wikidata,
                taxNumber: organisationUnit.value?.taxNumber,
                uris: organisationUnit.value?.uris as string[],
                allowedThesisTypes: organisationUnit.value?.allowedThesisTypes as ThesisType[],
                clientInstitutionCris: organisationUnit.value?.clientInstitutionCris as boolean,
                validatingEmailDomainCris: organisationUnit.value?.validatingEmailDomainCris as boolean,
                allowingSubdomainsCris: organisationUnit.value?.allowingSubdomainsCris as boolean,
                institutionEmailDomainCris: organisationUnit.value?.institutionEmailDomainCris as string,
                legalEntity: organisationUnit.value?.legalEntity as boolean,
                clientInstitutionDl: organisationUnit.value?.clientInstitutionDl as boolean,
                validatingEmailDomainDl: organisationUnit.value?.validatingEmailDomainDl as boolean,
                allowingSubdomainsDl: organisationUnit.value?.allowingSubdomainsDl as boolean,
                institutionEmailDomainDl: organisationUnit.value?.institutionEmailDomainDl as string,
                sector: organisationUnit.value?.sector,
                startup: organisationUnit.value?.startup,
                dateEstablished: organisationUnit.value?.dateEstablished,
                dateDissolved: organisationUnit.value?.dateDissolved,
                active: organisationUnit.value?.active,
                numberOfEmployees: organisationUnit.value?.numberOfEmployees,
                postalAddress: organisationUnit.value?.postalAddress
            };

            OrganisationUnitService.updateOrganisationUnit(organisationUnit.value?.id as number, updateRequest).then(() => {
                updateSuccess();
                fetchOU(false);
            }).catch(() => {
                snackbarMessage.value = i18n.t("genericErrorMessage");
                snackbar.value = true;
                fetchOU(false);
            });
        };

        const performUpdate = (reload: boolean) => {
            const updateRequest: OrganisationUnitRequest = {
                name: organisationUnit.value!.name,
                nameAbbreviation: organisationUnit.value?.nameAbbreviation,
                keyword: organisationUnit.value!.keyword,
                description: organisationUnit.value!.description,
                researchAreasId: organisationUnit.value!.researchAreas.map(leafResearchArea => leafResearchArea.id as number),
                location: organisationUnit.value?.location,
                contact: organisationUnit.value?.contact,
                scopusAfid: organisationUnit.value?.scopusAfid,
                ror: organisationUnit.value?.ror,
                ringgold: organisationUnit.value?.ringgold,
                fundref: organisationUnit.value?.fundref,
                isni: organisationUnit.value?.isni,
                fctId: organisationUnit.value?.fctId,
                grid: organisationUnit.value?.grid,
                nationalId: organisationUnit.value?.nationalId,
                wikidata: organisationUnit.value?.wikidata,
                taxNumber: organisationUnit.value?.taxNumber,
                uris: organisationUnit.value?.uris as string[],
                allowedThesisTypes: organisationUnit.value?.allowedThesisTypes as ThesisType[],
                clientInstitutionCris: organisationUnit.value?.clientInstitutionCris as boolean,
                validatingEmailDomainCris: organisationUnit.value?.validatingEmailDomainCris as boolean,
                allowingSubdomainsCris: organisationUnit.value?.allowingSubdomainsCris as boolean,
                institutionEmailDomainCris: organisationUnit.value?.institutionEmailDomainCris as string,
                legalEntity: organisationUnit.value?.legalEntity as boolean,
                clientInstitutionDl: organisationUnit.value?.clientInstitutionDl as boolean,
                validatingEmailDomainDl: organisationUnit.value?.validatingEmailDomainDl as boolean,
                allowingSubdomainsDl: organisationUnit.value?.allowingSubdomainsDl as boolean,
                institutionEmailDomainDl: organisationUnit.value?.institutionEmailDomainDl as string,
                sector: organisationUnit.value?.sector,
                startup: organisationUnit.value?.startup,
                dateEstablished: organisationUnit.value?.dateEstablished,
                dateDissolved: organisationUnit.value?.dateDissolved,
                active: organisationUnit.value?.active,
                numberOfEmployees: organisationUnit.value?.numberOfEmployees,
                postalAddress: organisationUnit.value?.postalAddress
            };

            OrganisationUnitService.updateOrganisationUnit(organisationUnit.value?.id as number, updateRequest).then(() => {
                updateSuccess();
                if(reload) {
                    fetchOU(false);
                }
            }).catch((error) => {
                snackbarMessage.value = getErrorMessageForErrorKey(error.response.data.message);
                snackbar.value = true;
                if(reload) {
                    fetchOU(false);
                }
            });
        };

        const searchKeyword = (keyword: string) => {
            router.push({name:"advancedSearch", query: { searchQuery: keyword.trim(), tab: "organisationUnits", search: "simple" }});
        };

        const updateSuccess = () => {
            snackbarMessage.value = i18n.t("updatedSuccessMessage");
            snackbar.value = true;
        };

        const associationConfigurationUpdated = (configuration: OrganisationUnitAssociationConfiguration) => {
            showOutputs.value = configuration.showOutputs;
            showProjects.value = configuration.showProjects;

            if (configuration.showOutputs) {
                clearSortAndPerformPublicationSearch(publicationSearchParams.value);
            }

            if (configuration.showProjects) {
                fetchProjects();
            }

            showResearchInfrastructure.value = configuration.showResearchInfrastructure;
            if (configuration.showResearchInfrastructure) {
                fetchResearchInfrastructures();
            }

            updateSuccess();
        }

        const performNavigation = (pageName: string) => {
            router.push({name: pageName});
        };

        const navigateToPublicTheses = () => {
            router.push({name: "publicDissertationsReport", query: {institutionId: organisationUnit.value?.id as number}});
        };

        const navigateToBackupPage = () => {
            router.push({name: "documentBackup", query: {institutionId: organisationUnit.value?.id as number}});
        };

        const publicReviewPageContent = ref<PublicReviewPageContent[]>([]);
        const fetchPublicReviewPageContent = () => {
            publicReviewPageContent.value.splice(0);
            PublicReviewPageConfigurationService.getConfigurationForInstitution(
                parseInt(currentRoute.params.id as string)
            ).then(response => {
                publicReviewPageContent.value = response.data;
            });
        };



        watch([selectedPublicationTypes, returnOnlyNonArchived], () => {
            clearSortAndPerformPublicationSearch(publicationSearchParams.value);
        });

        const openMetadataEnrichmentDialog = () => {
            displayPersistentDialog.value = true;
        };

        const startMetadataEnrichment = (option: number) => {
            ImportService.scanInstitutionForMetadataEnrichment(organisationUnit.value?.id as number, option === 2)
            .then(() => {
                snackbarMessage.value = i18n.t("metadataEnrichmentStartedSuccessfully");
            }).catch(() => {
                snackbarMessage.value = i18n.t("metadataEnrichmentStartFailed");
            }).finally(() => {
                snackbar.value = true;
            });
        };

        return {
            isIdentifierShown,
            configuredNationalIdentifierLabel,
            canAssessDataQuality,
            canReviewDataQuality,
            organisationUnit, currentTab, showOverview, showOverviewTab, onOverviewContent, isHeadOfLibrary,
            publications, totalPublications, userInstitutionid,
            employees, totalEmployees, publicationsRef,
            switchPublicationsPage, publicationTypes,
            switchEmployeesPage, isAdmin, performNavigation,
            searchKeyword, relationChain, selectedPublicationTypes,
            returnCurrentLocaleContent, canEdit, switchAlumniPage,
            updateKeywords, updateBasicInfo, navigateToPublicTheses,
            snackbar, snackbarMessage, relations, totalAlumni,
            updateRelations, updateResearchAreas,
            subUnits, totalSubUnits, switchSubUnitsPage, subUnitAdded,
            OrganisationUnitUpdateForm, fetchEmployees,
            ouIndicators, StatisticsType, loginStore,
            ExportableEndpointType, updateSuccess,
            ExternalIndicatorsConfigurationForm,
            ApplicableEntityType, fetchIndicators,
            clearSortAndPerformPersonSearch, alumni,
            clearSortAndPerformPublicationSearch, isLibrarianUser,
            employeesRef, alumniRef, personSearchParams,
            publicationSearchParams, isInstitutionalEditor,
            PublicReviewContentForm, publicReviewPageContent,
            fetchPublicReviewPageContent, isInstitutionalLibrarian,
            OrganisationUnitTrustConfigurationForm, displaySettings,
            OrganisationUnitImportSourceForm, showOutputs, showProjects,
            OrganisationUnitAssociationConfigurationForm,
            InstitutionDefaultSubmissionContentForm,
            associationConfigurationUpdated, loggedInUser,
            navigateToBackupPage, ChartDisplayConfigurationForm,
            displaySettingsDL, DLDisplayConfigurationForm,
            returnOnlyNonArchived, canEditDefaultSubmissionContent,
            openMetadataEnrichmentDialog, displayPersistentDialog,
            startMetadataEnrichment, updateDescription,
            getOUSectorFromValueAutoLocale, localiseDate,
            organisationUnitIdentifiers, fetchIdentifiers,
            EntityType, fetchOU,
            dataQualityTabsRef, showAssessmentDetails,
            updateModalRef, openModal,
            externalIndicatorsModalRef, publicReviewModalRef, trustConfigModalRef,
            importSourceModalRef, defaultSubmissionModalRef, outputConfigModalRef,
            chartDisplayModalRef, dlDisplayModalRef, hasMoreInstitutionActions,
            isDigitalLibraryEnabled, projects, totalProjects, projectsRef,
            switchProjectsPage, selectedProjectStatuses, returnOnlyActiveProjects,
            clearSortAndPerformProjectSearch, showResearchInfrastructure,
            researchInfrastructures, totalResearchInfrastructures,
            researchInfrastructuresRef, switchResearchInfrastructuresPage,
            includeIndirectResearchInfrastructures, linkResearchInfrastructure,
            OrganisationUnitResearchInfrastructureContributionForm, editedLink,
            updateLinkModalRef, displayUnlinkDialog, startLinkUpdate, updateLink,
            startLinkRemoval, removeLink
        };
}})

</script>

<style scoped>
    :deep(.checkbox-item .v-label--clickable) {
        width: 100%;
    }

    :deep(.org-unit-header-logo) {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    #institution :deep(.org-unit-header-logo .large-institution-icon) {
        font-size: 4em !important;
    }

    :deep(.org-unit-header-logo .image-container) {
        width: 100%;
        height: 100%;
    }
</style>
