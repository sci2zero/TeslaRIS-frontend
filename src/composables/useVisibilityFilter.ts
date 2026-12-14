import { computed, ref } from "vue";
import { useLoginStore } from "@/stores/loginStore";


export function useVisibilityFilter() {
    const loginStore = useLoginStore();
    const isUserLoggedIn = computed(() => Boolean(loginStore.userLoggedIn));

    const showPublic = ref(true);
    const showHidden = ref(true);

    const visibilityParams = computed(() => {
        if (!isUserLoggedIn.value) {
            return "";
        }

        return `${showPublic.value ? "" : "&showPublic=false"}${showHidden.value ? "" : "&showHidden=false"}`;
    });

    return { showPublic, showHidden, visibilityParams, showVisibilityOptions: isUserLoggedIn };
}
