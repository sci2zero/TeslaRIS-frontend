<template>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ui-input
            ref="fieldRef"
            v-model="yearString"
            :label="label"
            placeholder="YYYY"
            :rules="applyRules()"
            type="number"
        />
        <ui-input
            v-model="month"
            control="select"
            :items="months"
            item-title="title"
            item-value="value"
            :label="$t('monthLabel')"
            :placeholder="$t('monthLabel')"
            clearable
        />
        <ui-input
            v-model="day"
            control="select"
            :items="dayItems"
            :label="$t('dayLabel')"
            :placeholder="$t('dayLabel')"
            clearable
            :disabled="!month"
        />
    </div>
</template>

<script lang="ts">
import {computed, defineComponent, type PropType, ref, watch} from "vue";
import {VTextField} from "vuetify/lib/components/index.mjs";
import {useValidationUtils} from "@/utils/ValidationUtils";
import { type FlexibleDate } from "@/models/Common";
import { useI18n } from "vue-i18n";
import UiInput from "@/components/ui/input/Input.vue";


export default defineComponent({
    name: "FlexibleDatePicker",
    components: { UiInput },
    props: {
        label: {
            type: String,
            required: true
        },
        required: {
            type: Boolean,
            default: false
        },
        additionalRules: {
            type: Array as PropType<Array<(value: any)=>string|true>>,
            default: () => []
        },
        modelValue: {
            type: Object as PropType<FlexibleDate | undefined>,
            required: true
        }
    },
    emits:["update:modelValue"],
    setup(props,{emit}){
        const i18n = useI18n();

        const { requiredFieldRules, optionalPositiveYearRules } = useValidationUtils();

        const fieldRef = ref<typeof VTextField>();
        const isMenuOpen = ref(false);

        const year = ref<number|undefined>(props.modelValue?.year);
        const month = ref<number|undefined>(props.modelValue?.month);
        const day = ref<number|undefined>(props.modelValue?.day);

        const yearString = computed({
            get:() => year.value?.toString() ?? "",
            set:(v:string) => {
                year.value=v?Number(v):undefined;
            }
        });

        const months = computed(() => [
            { title: i18n.t("januaryLabel"), value: 1 },
            { title: i18n.t("februaryLabel"), value: 2 },
            { title: i18n.t("marchLabel"), value: 3 },
            { title: i18n.t("aprilLabel"), value: 4 },
            { title: i18n.t("mayLabel"), value: 5 },
            { title: i18n.t("juneLabel"), value: 6 },
            { title: i18n.t("julyLabel"), value: 7 },
            { title: i18n.t("augustLabel"), value: 8 },
            { title: i18n.t("septemberLabel"), value: 9 },
            { title: i18n.t("octoberLabel"), value: 10 },
            { title: i18n.t("novemberLabel"), value: 11 },
            { title: i18n.t("decemberLabel"), value: 12 }
        ]);

        const maxDay = computed(() => {
            if(!month.value) {
                return 0;
            }

            if([4,6,9,11].includes(month.value)) {
                return 30;
            }

            if(month.value===2){
                const y = year.value ?? 2000;
                return ((y%4 === 0 && y%100 !== 0) || y%400 === 0) ? 29 : 28;
            }

            return 31;
        });

        const days = computed(() => Array.from({length:maxDay.value},(_,i)=>i+1));

        const dayItems = computed(() => days.value);

        watch(maxDay, (max) => {
            if (day.value && day.value > max) {
                day.value = undefined;
            }
        });

        let lastEmitted: FlexibleDate | undefined | null = null;

        const emitValue=()=>{
            lastEmitted = year.value ? {
                year:year.value,
                month:month.value,
                day:day.value
            } : undefined;
            emit("update:modelValue", lastEmitted);
        };
        
        const pickerDate = computed<Date | undefined>({
            get: () => {
                if (year.value && year.value >= 1000 && month.value && day.value) {
                    const date = new Date(year.value, month.value - 1, day.value);
                    return isNaN(date.getTime()) ? undefined : date;
                }
                return undefined;
            },
            set: (newDate) => {
                if (newDate && !isNaN(newDate.getTime())) {
                    year.value = newDate.getFullYear();
                    month.value = newDate.getMonth() + 1;
                    day.value = newDate.getDate();
                    isMenuOpen.value = false;
                }
            }
        });

        watch(month, (m) => {
            if (!m) {
                day.value = undefined;
            }
        });

        watch(()=>props.modelValue,v=>{
            if (v === lastEmitted) {
                return;
            }
            year.value=v?.year;
            month.value=v?.month;
            day.value=v?.day;
        }, { deep:true });

        watch([year,month,day], emitValue);

        const applyRules = () => {
            const rules:any[] = [];
            
            if(props.required) {
                rules.push(requiredFieldRules[0]);
            }

            rules.push(optionalPositiveYearRules[0]);
            props.additionalRules.forEach(r => rules.push(r));
            return rules;
        };

        const validate = () => fieldRef.value?.validate?.();

        const additionalRuleResults = computed(() =>
            props.additionalRules.map(rule => String(rule(yearString.value))).join("|"));

        watch(additionalRuleResults, () => {
            if (year.value) {
                validate();
            }
        });

        const clearDate = () => {
            year.value = undefined;
            month.value = undefined;
            day.value = undefined;
            isMenuOpen.value = false;
        };

        return{
            fieldRef, validate,
            yearString, month,
            day, days, dayItems, months,
            applyRules, isMenuOpen,
            pickerDate, clearDate
        };
    }
});
</script>

