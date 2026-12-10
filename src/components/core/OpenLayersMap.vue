<template>
    <div class="flex w-full flex-col gap-3">
        <ui-input
            v-if="showInput"
            v-model="address"
            :readonly="readOnly"
            :label="$t('addressLabel')"
            :placeholder="$t('addressLabel')"
            @update:model-value="onAddressChange"
        />
        <div
            v-show="address || hasPoint"
            ref="mapElement"
            :style="'height: ' + height"
            class="openlayers-map"
        />
    </div>
</template>

<script setup lang="ts">
import 'ol/ol.css';
import { ref, onMounted, watch } from 'vue';
import { Map, View, Feature } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { Point } from 'ol/geom';
import { fromLonLat, toLonLat } from 'ol/proj';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import lodash from "lodash";
import TileJSON from 'ol/source/TileJSON.js';
import Style from 'ol/style/Style';
import Fill from 'ol/style/Fill';
import Stroke from 'ol/style/Stroke';
import CircleStyle from 'ol/style/Circle.js';
import UiInput from '@/components/ui/input/Input.vue';

const props = withDefaults(defineProps<{
    readOnly: boolean;
    showInput?: boolean;
    initCoordinates?: number[];
    initAddress?: string;
    height?: string;
}>(), {
    showInput: true,
    initCoordinates: undefined,
    initAddress: undefined,
    height: "300px"
});

const mapElement = ref<HTMLElement>();
const currentPosition = ref({lat: 0.0, lon: 0.0});
const address = ref("");
const hasPoint = ref(false);

const vectorSource = new VectorSource({});
const vectorLayer = new VectorLayer({source: vectorSource});
const view = new View({center: fromLonLat([19.8335, 45.2671]), zoom: 4});

const isValidPosition = (position?: number[]) =>
    !!position && position[0] != null && position[1] != null && !isNaN(position[0]) && !isNaN(position[1]);

// Stored coordinates win over geocoding the address, so no request is needed when both are known.
onMounted(() => {
    initializeMap();
    if (isValidPosition(props.initCoordinates)) {
        drawMap(props.initCoordinates);
    } else {
        drawBasedOnAddress();
    }
});

// Compared by value, since parents pass a new array literal on every render.
watch(() => props.initCoordinates?.join(","), () => {
    if (isValidPosition(props.initCoordinates)) {
        drawMap(props.initCoordinates);
    }
});

watch(() => props.initAddress, () => {
    if (!isValidPosition(props.initCoordinates)) {
        drawBasedOnAddress();
    }
});

const drawBasedOnAddress = () => {
    if (!props.initAddress) {
        return;
    }

    address.value = props.initAddress;
    getCoordsFromAddress(address.value);
};

const drawMap = (position?: number[]) => {
    if (!position || !isValidPosition(position)) {
        return;
    }

    view.setCenter(fromLonLat(position));
    view.setZoom(15);
    setMarker(position);

    currentPosition.value.lat = parseFloat(position.toString().split(",")[1]);
    currentPosition.value.lon = parseFloat(position.toString().split(",")[0]);

    if (props.initAddress) {
        address.value = props.initAddress;
    } else {
        reverseGeolocation(position);
    }
};

const initializeMap = () => {
    const adminBoundaryLayer = new TileLayer({
        source: new TileJSON({
            url: 'https://maps.gnosis.earth/ogcapi/collections/NaturalEarth:cultural:ne_10m_admin_0_disputed_areas_scale_rank_minor_islands/map/tiles/WorldCRS84Quad?f=tilejson',
            crossOrigin: 'anonymous',
        }),
    });

    const olMap = new Map({
        target: mapElement.value,
        layers: [
            new TileLayer({
                source: new OSM(),
            }),
            adminBoundaryLayer,
            vectorLayer
        ],
        view: view
    });

    if (!props.readOnly) {
        olMap.on('click', onPointClick);
    }
};

const setMarker = (position: number[]) => {
    const marker = new Feature(new Point(fromLonLat(position)));
    marker.setStyle(new Style({
        image: new CircleStyle({
            radius: 25,
            fill: new Fill({
                color: 'rgba(255, 255, 255, 0.5)',
            }),
            stroke: new Stroke({
                color: 'rgba(255, 0, 0, 0.8)',
                width: 2,
            }),
        }),
    }));

    vectorSource.clear();
    vectorSource.addFeature(marker);
    hasPoint.value = true;
};

const reverseGeolocation = (coords: number[]) => {
    fetch('https://nominatim.openstreetmap.org/reverse?format=json&lon=' + coords[0] + '&lat=' + coords[1])
    .then((response) => response.json())
    .then((json) => {
        if (!json.address) {
            return;
        }

        if (json.address.house_number == undefined) {
            if (json.address.building == undefined) {
                address.value = json.address.road + ", " + json.address.city;
            } else {
                address.value = json.address.road + ", " + json.address.building + ", " + json.address.city;
            }
        } else {
            address.value = json.address.road + " " + json.address.house_number + ", " + json.address.city;
        }

        address.value = removeLeadingAndTrailingCommas(address.value.replace(/undefined/g, ""));
    });
};

const removeLeadingAndTrailingCommas = (str: string) => {
    str = str.trim();
    str = str.replace(/^,*/, '');
    str = str.replace(/,*$/, '');
    return str.trim();
};

const getCoordsFromAddress = (searchAddress: string) => {
    fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchAddress)}&format=json&polygon=1&addressdetails=1`)
    .then((response) => response.json())
    .then((data) => {
        const result = data[0];
        if (result) {
            const geopoint = {
                lat: parseFloat(result.lat),
                lon: parseFloat(result.lon),
            };
            currentPosition.value = geopoint;
            setMarker([geopoint.lon, geopoint.lat]);
            view.setCenter(fromLonLat([geopoint.lon, geopoint.lat]));
            view.setZoom(15);
        }
    });
};

const onPointClick = (event: any) => {
    const position = toLonLat(event.coordinate);
    currentPosition.value.lat = parseFloat(position.toString().split(",")[1]);
    currentPosition.value.lon = parseFloat(position.toString().split(",")[0]);
    setMarker(position);
    reverseGeolocation(position);
};

const onAddressChange = lodash.debounce(() => {
    if (!props.readOnly) {
        getCoordsFromAddress(address.value);
    }
}, 1000);

const clearInput = () => {
    address.value = "";
    hasPoint.value = false;
    vectorSource.clear();
    view.setCenter(fromLonLat([19.8335, 45.2671]));
    view.setZoom(4);
};

defineExpose({ address, currentPosition, clearInput });
</script>

<style scoped>

.openlayers-map {
    width: 100%;
    height: 400px;
    border-radius: 0.75rem;
    overflow: hidden;
}

</style>
