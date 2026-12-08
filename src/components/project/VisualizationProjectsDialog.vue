<template>
    <div justify="start">
        <v-dialog v-model="dialog" persistent>
            <v-card>
                <v-card-title>
                    <span class="text-h5">{{ $t("activeProjectsInYearLabel", { name: entityName, year: props.year }) }}</span>
                </v-card-title>
                <v-card-text>
                    <v-container>
                        <project-table-component
                            ref="tableRef"
                            embedded
                            hide-bulk-actions
                            :projects="projects"
                            :total-projects="totalProjects"
                            @switch-page="switchPage" />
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
import { ref, watch } from 'vue';
import type { ProjectIndex } from '@/models/ProjectModel';
import ProjectTableComponent from './ProjectTableComponent.vue';
import ProjectService from '@/services/project/ProjectService';
import PersonService from '@/services/PersonService';
import OrganisationUnitService from '@/services/OrganisationUnitService';
import { returnCurrentLocaleContent } from '@/i18n/MultilingualContentUtil';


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

const dialog = ref(false);
const entityName = ref("");

const tableRef = ref<typeof ProjectTableComponent>();
const projects = ref<ProjectIndex[]>([]);
const totalProjects = ref(0);
const page = ref(0);
const size = ref(10);
const sort = ref("");
const direction = ref("");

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

    // On first opening the table is not mounted yet and requests its first page itself
    if (tableRef.value) {
        page.value = 0;
        sort.value = "";
        direction.value = "";
        tableRef.value.setSortAndPageOption([], 1);
        fetchProjects();
    }
});

const fetchProjects = () => {
    const parameters = `&page=${page.value}&size=${size.value}&sort=${sort.value},${direction.value}`;
    const request = props.personId > 0 ?
        ProjectService.findActiveProjectsForResearcher(props.personId, props.year, parameters) :
        ProjectService.findActiveProjectsForOrganisationUnit(props.institutionId, props.year, parameters);

    request.then(response => {
        projects.value = response.data.content;
        totalProjects.value = response.data.totalElements;
    });
};

const switchPage = (nextPage: number, pageSize: number, sortField: string | undefined, sortDir: string | undefined) => {
    page.value = nextPage;
    size.value = pageSize;
    sort.value = sortField ?? "";
    direction.value = sortDir ?? "";
    fetchProjects();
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
