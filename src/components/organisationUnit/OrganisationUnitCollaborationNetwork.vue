<template>
    <div class="mt-5 ml-5 depth-input">
        <v-text-field
            v-model.number="depth"
            :label="$t('depthLabel')"
            type="number"
            :min="1"
            :max="MAX_DEPTH"
        />
    </div>
    <v-row>
        <v-col>
            <force-layout-graph
                :data="{ nodes, links, categories }"
                :category-resolver="getCategoryName"
                title-label="organisationUnitCollaborationNetworkLabel"
                node-name-label="nameLabel"
                node-page-name="organisationUnitLandingPage"
                @drill-down="showSharedProjects"
            />
        </v-col>
    </v-row>

    <collaboration-projects
        ref="projectsViewRef"
        between-organisation-units
        :source-id="sourceId"
        :target-id="targetId"
        :collaboration-name="collaborationName"
        :year-from="yearFrom"
        :year-to="yearTo"
    />
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { CollaborationLink, OrganisationUnitNode, PersonNode } from '@/models/Common';
import CollaborationNetworkService from '@/services/visualization/CollaborationNetworkService';
import ForceLayoutGraph from '../charts/ForceLayoutGraph.vue';
import CollaborationProjects from '../project/CollaborationProjects.vue';


const MAX_DEPTH = 2;

const props = defineProps({
    organisationUnitId: {
        type: Number,
        required: true
    },
    yearFrom: {
        type: Number,
        required: true
    },
    yearTo: {
        type: Number,
        required: true
    }
});

const i18n = useI18n();

const depth = ref(1);
const units = ref<OrganisationUnitNode[]>([]);
const links = ref<CollaborationLink[]>([]);

const sourceId = ref(-1);
const targetId = ref(-1);
const collaborationName = ref("");
const projectsViewRef = ref<typeof CollaborationProjects>();

const getCategoryName = (level: number) =>
    i18n.t(level === 0 ? "rootOrganisationUnitLabel" : `level${level}Label`);

const nodes = computed<PersonNode[]>(() => units.value.map(unit => ({
    id: unit.id,
    name: (i18n.locale.value.startsWith("sr") ? unit.nameSr : unit.nameOther).trim(),
    symbolSize: unit.symbolSize,
    value: unit.value,
    category: unit.category
})));

const categories = computed(() =>
    [...new Set(units.value.map(unit => unit.category))].map(level => ({
        name: getCategoryName(level),
        value: level
    }))
);

const fetchCollaborationNetwork = () => {
    if (!props.yearFrom || !props.yearTo || !depth.value || depth.value < 1 || depth.value > MAX_DEPTH) {
        return;
    }

    CollaborationNetworkService.getOrganisationUnitCollaborationNetwork(
        props.organisationUnitId,
        depth.value,
        props.yearFrom,
        props.yearTo
    ).then(response => {
        units.value = response.data.nodes;
        links.value = response.data.links;
    });
};

onMounted(fetchCollaborationNetwork);

watch(depth, fetchCollaborationNetwork);

const showSharedProjects = (edge: CollaborationLink, name: string) => {
    sourceId.value = parseInt(edge.source);
    targetId.value = parseInt(edge.target);
    collaborationName.value = name;

    projectsViewRef.value?.toggle();
};

defineExpose({
    fetchCollaborationNetwork
});
</script>

<style scoped>

.depth-input {
    max-width: 200px;
}

</style>
