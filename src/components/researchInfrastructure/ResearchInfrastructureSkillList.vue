<template>
    <landing-section-card
        class="[&>header]:flex-wrap [&>header>h3]:min-w-24"
        :title="$t('researchInfrastructureSkillsLabel')"
        :count="skills.length"
        icon="mdi-microscope"
        icon-class="bg-violet-50 text-violet-600">
        <template v-if="canEdit" #action>
            <generic-crud-modal
                :form-component="ResearchInfrastructureSkillForm"
                entity-name="ResearchInfrastructureSkill"
                @create="addSkill">
                <template #activator="{ props: activatorProps }">
                    <v-btn
                        v-bind="activatorProps"
                        variant="outlined" size="small" class="text-none"
                        prepend-icon="mdi-plus">
                        {{ $t("addResearchInfrastructureSkillLabel") }}
                    </v-btn>
                </template>
            </generic-crud-modal>
        </template>
        <p v-if="skills.length === 0" class="px-4 py-5 text-sm text-slate-500">
            {{ $t("notYetSetMessage") }}
        </p>
        <div class="divide-y divide-slate-100">
            <div v-for="skill in skills" :key="skill.id" class="px-4 py-4">
                <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0">
                        <h4 class="break-words text-sm font-semibold text-slate-800">
                            <localized-link
                                v-if="skill.researchInfrastructureId"
                                class="text-primary"
                                :to="'research-infrastructure/' + skill.researchInfrastructureId">
                                {{ returnCurrentLocaleContent(skill.researchInfrastructureName) }}
                            </localized-link>
                            <template v-else>
                                {{ returnCurrentLocaleContent(skill.researchInfrastructureTypeName) }}
                            </template>
                        </h4>
                        <p v-if="skill.researchInfrastructureKind" class="text-xs text-slate-500">
                            {{ getResearchInfrastructureKindTitleFromValueAutoLocale(skill.researchInfrastructureKind) }}
                        </p>
                        <p
                            v-if="skill.researchInfrastructureId && skill.researchInfrastructureTypeId"
                            class="text-xs text-slate-500">
                            {{ $t("researchInfrastructureTypeLabel") }}:
                            {{ returnCurrentLocaleContent(skill.researchInfrastructureTypeName) }}
                        </p>
                    </div>
                    <div v-if="canEdit" class="shrink-0">
                        <generic-crud-modal
                            :form-component="ResearchInfrastructureSkillForm"
                            :form-props="{ presetSkill: skill }"
                            entity-name="ResearchInfrastructureSkill"
                            is-update
                            @update="updateSkill(skill.id!, $event)">
                            <template #activator="{ props: activatorProps }">
                                <v-menu location="bottom end">
                                    <template #activator="{ props: menuProps }">
                                        <v-btn
                                            v-bind="menuProps"
                                            icon="mdi-dots-horizontal" variant="text" size="small"
                                            class="shrink-0 text-slate-500"
                                            :aria-label="$t('moreActionsLabel')" />
                                    </template>
                                    <v-list class="min-w-48 rounded-lg border border-slate-200 py-1" density="compact">
                                        <v-list-item
                                            v-bind="activatorProps"
                                            prepend-icon="mdi-pencil-outline"
                                            :title="$t('editActionLabel')" />
                                        <v-list-item
                                            prepend-icon="mdi-delete-outline"
                                            :title="$t('deleteLabel')"
                                            class="text-red-600"
                                            @click="deleteSkill(skill.id!)" />
                                    </v-list>
                                </v-menu>
                            </template>
                        </generic-crud-modal>
                    </div>
                </div>
                <div class="mt-3 flex flex-wrap gap-2">
                    <v-chip variant="tonal" size="small" color="primary">
                        {{ getResearchInfrastructureSkillTypeTitleFromValueAutoLocale(skill.skillType) }}
                    </v-chip>
                    <v-chip variant="tonal" size="small">
                        {{ $t("skillLevelLabel") }}: {{ getResearchInfrastructureSkillLevelTitleFromValueAutoLocale(skill.skillLevel) }}
                    </v-chip>
                </div>
                <p v-if="returnCurrentLocaleContent(skill.description)" class="mt-2 text-sm text-slate-600">
                    {{ returnCurrentLocaleContent(skill.description) }}
                </p>
            </div>
        </div>

        <toast v-model="snackbar" :message="snackbarMessage" />
    </landing-section-card>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import LandingSectionCard from '@/components/landing/LandingSectionCard.vue';
import GenericCrudModal from '@/components/core/GenericCrudModal.vue';
import Toast from '@/components/core/Toast.vue';
import LocalizedLink from '@/components/localization/LocalizedLink.vue';
import ResearchInfrastructureSkillForm from '@/components/researchInfrastructure/ResearchInfrastructureSkillForm.vue';
import ResearchInfrastructureSkillService from '@/services/ResearchInfrastructureSkillService';
import { getErrorMessageForErrorKey } from '@/i18n';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';
import { getResearchInfrastructureKindTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureKind';
import { getResearchInfrastructureSkillTypeTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureSkillType';
import { getResearchInfrastructureSkillLevelTitleFromValueAutoLocale } from '@/i18n/researchInfrastructureSkillLevel';
import type { ResearchInfrastructureSkill } from '@/models/ResearchInfrastructureModel';

const props = defineProps<{
    personId: number;
    canEdit: boolean;
}>();

const i18n = useI18n();

const skills = ref<ResearchInfrastructureSkill[]>([]);
const snackbar = ref(false);
const snackbarMessage = ref("");

const fetchSkills = () => {
    ResearchInfrastructureSkillService.readSkills(props.personId).then(response => {
        skills.value = response.data;
    });
};

onMounted(fetchSkills);

watch(() => props.personId, fetchSkills);

const showMessage = (message: string) => {
    snackbarMessage.value = message;
    snackbar.value = true;
};

const showError = (error: any) => {
    showMessage(getErrorMessageForErrorKey(error.response?.data?.message));
};

const addSkill = (skill: ResearchInfrastructureSkill) => {
    ResearchInfrastructureSkillService.addSkill(props.personId, skill).then(() => {
        showMessage(i18n.t("savedMessage"));
        fetchSkills();
    }).catch(showError);
};

const updateSkill = (skillId: number, skill: ResearchInfrastructureSkill) => {
    ResearchInfrastructureSkillService.updateSkill(props.personId, skillId, skill).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchSkills();
    }).catch(showError);
};

const deleteSkill = (skillId: number) => {
    ResearchInfrastructureSkillService.deleteSkill(props.personId, skillId).then(() => {
        showMessage(i18n.t("updatedSuccessMessage"));
        fetchSkills();
    }).catch(showError);
};
</script>
