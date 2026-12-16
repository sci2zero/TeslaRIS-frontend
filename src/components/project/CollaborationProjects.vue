<template>
    <div justify="start">
        <v-dialog v-model="dialog" persistent>
            <v-card>
                <v-card-title>
                    <span class="text-h5">{{ $t("collaborationProjectsLabel") + ` - ${collaborationName} - (${yearFrom}-${yearTo})` }}</span>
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


const props = defineProps({
    sourceId: {
        type: Number,
        required: true
    },
    targetId: {
        type: Number,
        required: true
    },
    collaborationName: {
        type: String,
        required: true
    },
    yearFrom: {
        type: Number,
        required: true
    },
    yearTo: {
        type: Number,
        required: true
    },
    betweenOrganisationUnits: {
        type: Boolean,
        default: false
    }
});

const dialog = ref(false);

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
    if (!dialog.value || props.sourceId <= 0 || props.targetId <= 0) {
        return;
    }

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
    const request = props.betweenOrganisationUnits ?
        ProjectService.findSharedProjectsOfOrganisationUnits(props.sourceId, props.targetId, props.yearFrom, props.yearTo, parameters) :
        ProjectService.findSharedProjects(props.sourceId, props.targetId, props.yearFrom, props.yearTo, parameters);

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
</script>
