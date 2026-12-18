<template>
    <v-app class="bg-slate-100">
        <public-configuration-overlay />

        <template v-if="showApplication">
            <SideBar v-if="!hideLayout" class="h-full" :theme="chromeTheme" />
            <v-main class="bg-slate-100" :class="['flex flex-col h-full transition-all duration-300', sidebarStore.mainMargin]">
                <navbar v-if="!hideLayout && !isHome" variant="general" :show-breadcrumbs="!isHome" />

                <v-overlay
                    :model-value="globalLoading"
                    persistent
                    scrim="rgba(0,0,0,0.6)"
                    class="fixed inset-0 flex items-center justify-center z-50">
                    <div class="flex items-center gap-4">
                        <span class="text-white text-xl">
                            {{ globalLoadingMessage }}
                        </span>

                        <v-progress-circular
                            indeterminate
                            size="120"
                            width="12"
                            color="white"
                        />
                    </div>
                </v-overlay>

                <router-view
                    :key="$route.path"
                    class="flex-1"
                />

                <footerbar v-if="!hideLayout" :theme="chromeTheme" />
                
                <cookie-consent
                    v-if="!hideLayout"
                />
            </v-main>
        </template>

        <download-progress
            ref="downloadProgressRef"
        />

        <upload-progress
            ref="uploadProgressRef"
        />

        <tutorial-overlay />
    </v-app>
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, ref, watch } from "vue";
import axios from "axios";
import AuthenticationService from "./services/AuthenticationService";
import { useRoute, useRouter } from "vue-router";
import { useLoginStore } from '@/stores/loginStore';
import { jwtDecode } from "jwt-decode";
import i18n, {fallbackLocale, supportedLocales} from './i18n';
import { useRouteStore } from "./stores/routeStore";
import CookieConsent from "./components/core/CookieConsent.vue";
import { useScriptLoader } from "./composables/useScriptLoader";
import DownloadProgress from "./components/core/DownloadProgress.vue";
import { useDownloadStore } from "./stores/downloadStore";
import { useUploadStore } from "./stores/uploadStore";
import UploadProgress from "./components/core/UploadProgress.vue";
import Navbar from "@/components/core/MainNavbar.vue";
import Footerbar from "@/components/core/FooterBar.vue";
import SideBar from "@/components/core/SideBar.vue";
import TutorialOverlay from "@/components/core/TutorialOverlay.vue";
import { useSidebarStore } from "@/stores/sidebarStore";
import { useTutorialStore } from "@/stores/tutorialStore";
import { useGlobalLoading } from "./composables/useGlobalLoading";
import { usePublicConfigurationStore } from "./stores/publicConfigurationStore";
import PublicConfigurationOverlay from "./components/core/PublicConfigurationOverlay.vue";
import CrisContextInformationService from "@/services/CrisContextInformationService";
import type { CrisContextInformation } from "@/models/Common";
import { providePluginAuth } from "@/plugin-system/auth";
import { useHomeTheme } from "@/composables/useHomeTheme";
import { cleanupFairSignposting } from '@/utils/FairSignpostingHeadUtil';

const moduleEnabled: Record<string, (toggles: CrisContextInformation) => boolean> = {
    ASSESSMENT: toggles => toggles.toggleAssessmentModule,
    DIGITAL_LIBRARY: toggles => toggles.toggleDigitalLibrary,
    DIGITAL_REPOSITORY: toggles => toggles.toggleDigitalRepository,
    REGISTRATION: toggles => toggles.toggleRegistration
};


export default defineComponent({
    name: "App",
    components: {
        CookieConsent,
        DownloadProgress,
        UploadProgress,
        Navbar,
        Footerbar,
        SideBar,
        PublicConfigurationOverlay,
        TutorialOverlay
    },
    setup() {
        const route = useRoute();

        const { globalLoading, globalLoadingMessage } = useGlobalLoading()
        const publicConfigurationStore = usePublicConfigurationStore();
        const showApplication = computed(() =>
            !publicConfigurationStore.loading && !publicConfigurationStore.backendUnavailable
        );
        const DEFAULT_FAVICON = "/favicon.ico";

        watch(
            () => publicConfigurationStore.hasCustomLogo
                ? publicConfigurationStore.logoDisplayUrl
                : DEFAULT_FAVICON,
            (href) => {
                const current = document.getElementById("favicon") as HTMLLinkElement | null;
                if (current?.getAttribute("href") === href) {
                    return;
                }

                const link = document.createElement("link");
                link.id = "favicon";
                link.rel = "icon";
                link.href = href;
                if (current) {
                    current.replaceWith(link);
                } else {
                    document.head.appendChild(link);
                }
            },
            { immediate: true }
        );

        const downloadProgressRef = ref<typeof DownloadProgress>();
        const uploadProgressRef = ref<typeof UploadProgress>();
        const downloadStore = useDownloadStore();
        const uploadStore = useUploadStore();

        const hideLayout = computed(() => {
            return (
                route.name === "publicDissertationsReport" &&
                route.query.embed === "true"
            );
        });

        const isHome = computed(() => {
            return route.name === "home";
        });
        const { chromeTheme } = useHomeTheme();
        const sidebarStore = useSidebarStore();
        const tutorialStore = useTutorialStore();
        const loginStore = useLoginStore();
        loginStore.initialize();
        providePluginAuth();

        watch(
            () => [route.name, loginStore.userLoggedIn],
            () => {
                tutorialStore.maybeStartForRoute(route.name)
            },
            { immediate: true },
        )

        onMounted(async () => {
            try {
                await useScriptLoader("//d1bxh8uas1mnw7.cloudfront.net/assets/embed.js");
                await useScriptLoader("//badge.dimensions.ai/badge.js");
                await useScriptLoader("//cdn.plu.mx/widget-all.js");
            } catch (e) {
                console.error('Failed to load static script:', e)
            }

            downloadStore.setGlobalDownloadProgressRef(downloadProgressRef.value as typeof DownloadProgress);
            uploadStore.setGlobalUploadProgressRef(uploadProgressRef.value as typeof UploadProgress);
        });

        return {
            hideLayout,
            downloadProgressRef,
            uploadProgressRef,
            isHome,
            chromeTheme,
            sidebarStore,
            globalLoading,
            globalLoadingMessage,
            showApplication
        };
    },
    beforeMount() {
        const route = useRoute();
        const router = useRouter();
        const loginStore = useLoginStore();
        loginStore.initialize();
        const routeStore = useRouteStore();

        router.beforeEach((to: any, from: any, next: any) => {
            const newLocale: string = to.params.locale;
            const prevLocale: string = from.params.locale;
            if (newLocale === undefined) {
                next();
                return;
            }

            if (!supportedLocales.includes(newLocale)) {
                next({ name: to.name, params: { ...to.params, locale: fallbackLocale } });
                return;
            }

            if (newLocale !== prevLocale) {
                i18n.setLocale(newLocale);
            }

            const { authenticated, authorities } = to.meta;
        
            if (authenticated) {
                const jwt = localStorage.getItem("jwt");
                if (jwt) {
                    const decodedToken: any = jwtDecode(jwt);
                    if (
                        authorities.some((authority: string) =>
                            decodedToken.role === authority
                        )
                    ) {
                        if (to.name === "login") {
                            routeStore.setRouteAndParams(from.name, from.params);
                        }
                        next();
                    } else {
                        next({ name: "login", params: { locale: newLocale } });
                        routeStore.setRouteAndParams(to.name, to.params);
                    }
                } else {
                    next({ name: "login", params: { locale: newLocale } });
                    if (from.name !== to.name) {
                        routeStore.setRouteAndParams(to.name, to.params);
                    }
                }
            } else {
                if (to.name === "login") {
                    if (loginStore.explicitlyLoggedOut) {
                        loginStore.reachedLoginPage();
                    } else {
                        const excludedRoutes = ["notFound", "resetPassword", "register", "oauth2", "activateAccount"];
                        if (!excludedRoutes.includes(from.name)) {
                            routeStore.setRouteAndParams(from.name, from.params);
                        }
                    }
                }

                if (to.name === "notFound") {
                    routeStore.setRouteAndParams(from.name, from.params);
                }
                
                next();
            }
        });

        router.beforeEach(async (to: any) => {
            const requiredModule = to.matched
                .map((record: any) => record.meta.requiredModule as string | undefined)
                .find((module: string | undefined) => module !== undefined);

            if (!requiredModule) {
                return true;
            }

            try {
                const response = await CrisContextInformationService.fetchConfigurationForSystem();
                if (!moduleEnabled[requiredModule](response.data)) {
                    return { name: "notFound", params: { locale: to.params.locale } };
                }
            } catch (error) {
                console.error("Failed to fetch feature module toggles, allowing navigation:", error);
            }

            return true;
        });

        router.afterEach((to, from, failure) => {
            if (!failure && to.path !== from.path) {
                cleanupFairSignposting();
            }
        });

        // Configure axios to always include JWT and JWT-fingerprint when sending a request
        axios.defaults.withCredentials = true;
        axios.interceptors.request.use(
            (config) => {
                const jwt: string | null = localStorage.getItem("jwt");
                if (jwt) {
                    if (config.headers) {
                        config.headers.Authorization = `Bearer ${jwt}`;
                    }
                }
                return config;
            },
            (error) => {
                return Promise.reject(error);
            }
        );

        axios.interceptors.response.use(
            (response) => {
                // Pass the response
                return response;
            },
            async (error) => {
                const originalRequest = error.config;
                if (!originalRequest.url.endsWith("/user/authenticate") 
                    && !originalRequest.url.endsWith("/user/takeRole") 
                    && !originalRequest.url.endsWith("/user/refresh-token") 
                    && error.response) {
                    if (error.response.status === 401 && !originalRequest._retry) {
                        originalRequest._retry = true;
                
                        const refreshToken: string | null = localStorage.getItem("refreshToken");
                        if (refreshToken) {
                            try {
                                const response = await AuthenticationService.refreshToken({refreshTokenValue: refreshToken});
                                
                                localStorage.setItem("jwt", response.data.token);
                                localStorage.setItem("refreshToken", response.data.refreshToken);
                    
                                return axios(originalRequest);
                            } catch (refreshError: any) {
                                if (refreshError.response.status === 400 || refreshError.response.status === 409) {
                                    await new Promise(resolve => setTimeout(resolve, 300));
                                    return axios(originalRequest);
                                } 
                                AuthenticationService.logoutUser();
                                loginStore.userLoggedOut();
                                routeStore.setRouteAndParams(route.name?.toString() as string, route.params);
                                router.push({ name: "login" });
                                return Promise.reject(refreshError);
                            }
                        }
                    }
                }
                return Promise.reject(error);
            }
        );
    }
});
</script>

<style scoped>
.app-layout {
    display: flex;
    flex-direction: column;
    height: 100vh;
}

@media (max-width: 1023px) {
    .v-main {
        --v-layout-left: 0px;
        margin-left: 0 !important;
        padding-left: 0 !important;
    }
}
</style>