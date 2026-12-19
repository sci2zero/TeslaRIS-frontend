<template>
    <v-form v-model="isFormValid" @submit.prevent>
        <v-row>
            <v-col cols="12">
                <v-row>
                    <v-col cols="12">
                        <multilingual-text-input
                            ref="nameRef"
                            v-model="name"
                            :rules="requiredFieldRules"
                            :label="$t('nameLabel') + '*'"
                            :initial-value="toMultilingualTextInput(presetOU?.name, languageTags)"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <multilingual-text-input
                            ref="nameAbbreviationRef"
                            v-model="nameAbbreviation"
                            :label="$t('nameAbbreviationLabel')"
                            :initial-value="toMultilingualTextInput(presetOU?.nameAbbreviation, languageTags)"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <ui-input
                            v-model="email"
                            :label="$t('emailLabel')"
                            :rules="nonMandatoryEmailFieldRules"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <ui-input
                            v-model="phoneNumber"
                            :label="$t('phoneNumberLabel')"
                           
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <ui-input
                            v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'scopusAfid')"
                            v-model="scopusAfid"
                            label="Scopus AFID"
                            :rules="scopusAfidValidationRules"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <ui-input
                            v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'openAlexId')"
                            v-model="openAlexId"
                            label="Open Alex ID"
                            :rules="institutionOpenAlexIdValidationRules"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <ui-input
                            v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'ror')"
                            v-model="ror"
                            label="ROR ID"
                            placeholder="Research Organisation Registry ID"
                            :rules="rorValidationRules"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12" md="6">
                        <ui-input v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'ringgold')" v-model="ringgold" label="Ringgold ID" :rules="ringgoldValidationRules" />
                    </v-col>
                    <v-col cols="12" md="6">
                        <ui-input v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'fundref')" v-model="fundref" label="FundRef" :rules="fundrefValidationRules" />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12" md="6">
                        <ui-input v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'isni')" v-model="isni" label="ISNI" :rules="isniValidationRules" />
                    </v-col>
                    <v-col cols="12" md="6">
                        <ui-input v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'fctId')" v-model="fctId" label="FCT ID" :rules="fctIdValidationRules" />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12" md="6">
                        <ui-input v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'grid')" v-model="grid" label="GRID" :rules="gridValidationRules" />
                    </v-col>
                    <v-col cols="12" md="6">
                        <ui-input v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'wikidata')" v-model="wikidata" label="Wikidata ID" :rules="wikidataValidationRules" />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <ui-input
                            v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'nationalId')"
                            v-model="nationalId"
                            :label="configuredNationalIdentifierLabel || $t('nationalIdLabel')"
                            :rules="organisationUnitNationalIdValidationRules"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <ui-input v-model="numberOfEmployees" :label="$t('numberOfEmployeesLabel')" />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col cols="12">
                        <ui-input
                            v-if="canBeUpdated(ApplicableEntityType.ORGANISATION_UNIT, 'taxNumber')"
                            v-model="taxNumber"
                            :label="$t('taxNumberLabel')"
                            :rules="taxNumberValidationRules"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <ui-input
                            v-model="selectedOuSector"
                            control="select"
                            :label="$t('organisationUnitSectorLabel')"
                            :items="ouSectors"
                            return-object
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <ui-checkbox
                            v-model="startup"
                            :label="$t('startupLabel')"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <flexible-date-picker
                            v-model="dateEstablished"
                            :label="$t('dateEstablishedLabel')"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <flexible-date-picker
                            v-model="dateDissolved"
                            :label="$t('dateDissolvedLabel')"
                            :additional-rules="dissolvedAfterEstablishedRules"
                        />
                    </v-col>
                </v-row>
                <v-row v-if="isAdmin">
                    <ui-checkbox
                        v-model="legalEntity"
                        :label="$t('legalEntityLabel')"
                    />
                </v-row>
                <v-container class="section-box">
                    <v-row v-if="isAdmin">
                        <ui-checkbox
                            v-model="clientInstitutionCris"
                            :label="$t('clientInstitutionCrisLabel')"
                        />
                    </v-row>
                    <v-row v-if="clientInstitutionCris">
                        <ui-checkbox
                            v-model="validatingEmailDomainCris"
                            :label="$t('validatingEmailDomainLabel')"
                        />
                        <ui-checkbox
                            v-if="validatingEmailDomainCris"
                            v-model="allowingSubdomainsCris"
                            :label="$t('allowingSubdomainsLabel')"
                        />
                    </v-row>
                    <v-row v-if="clientInstitutionCris && validatingEmailDomainCris">
                        <v-col cols="12">
                            <ui-input
                                v-model="institutionEmailDomainCris"
                                :label="$t('institutionEmailDomainLabel') + '*'"
                                :rules="requiredFieldRules" />
                        </v-col>
                    </v-row>
                </v-container>
                <v-container class="section-box mt-2 mb-2">
                    <v-row>
                        <v-col>
                            <ui-checkbox
                                v-model="clientInstitutionDl"
                                :label="$t('clientInstitutionDlLabel')"
                            />
                        </v-col>
                    </v-row>
                    <v-row v-if="isAdmin && clientInstitutionDl">
                        <v-col>
                            <ui-checkbox
                                v-model="validatingEmailDomainDl"
                                :label="$t('validatingEmailDomainLabel')"
                            />
                        </v-col>
                        <v-col>
                            <ui-checkbox
                                v-if="validatingEmailDomainDl"
                                v-model="allowingSubdomainsDl"
                                :label="$t('allowingSubdomainsLabel')"
                            />
                        </v-col>
                    </v-row>
                    <v-row v-if="isAdmin && clientInstitutionDl && validatingEmailDomainDl">
                        <v-col cols="12">
                            <ui-input
                                v-model="institutionEmailDomainDl"
                                :label="$t('institutionEmailDomainLabel') + '*'"
                                :rules="requiredFieldRules" />
                        </v-col>
                    </v-row>
                </v-container>
                <v-row>
                    <v-col>
                        <uri-input ref="urisRef" v-model="uris" is-website />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <ui-input
                            v-model="selectedThesisType"
                            control="select"
                            :label="$t('thesisTypeLabel')"
                            :items="thesisTypes"
                            :rules="requiredSelectionRules"
                            multiple
                            return-object
                        />
                    </v-col>
                </v-row>
                
                <h3>{{ $t('addressLabel') }}</h3>
                <v-row>
                    <v-col>
                        <ui-input
                            v-model="selectedCountry"
                            control="select"
                            hide-details="auto"
                            :items="countries"
                            :label="$t('countryLabel')"
                            return-object
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <multilingual-text-input
                            ref="cityRef"
                            v-model="city"
                            :label="$t('cityLabel')"
                            :initial-value="toMultilingualTextInput(presetOU?.postalAddress?.city, languageTags)"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <multilingual-text-input
                            ref="streetAndNumberRef"
                            v-model="streetAndNumber"
                            :label="$t('streetAndNumberLabel')"
                            :initial-value="toMultilingualTextInput(presetOU?.postalAddress?.streetAndNumber, languageTags)"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <multilingual-text-input
                            ref="stateRef"
                            v-model="state"
                            :label="$t('stateLabel')"
                            :initial-value="toMultilingualTextInput(presetOU?.postalAddress?.state, languageTags)"
                        />
                    </v-col>
                </v-row>
                <v-row>
                    <v-col>
                        <ui-input
                            v-model="postalNumber"
                            :label="$t('postalNumberLabel')"
                           
                        />
                    </v-col>
                </v-row>
                
                <v-row>
                    <v-col cols="12">
                        <open-layers-map
                            ref="mapRef"
                            :read-only="false"
                            :init-address="presetOU?.location?.address"
                            :init-coordinates="[presetOU?.location?.longitude as number, presetOU?.location?.latitude as number]" />
                    </v-col>
                </v-row>
            </v-col>
        </v-row>

        <v-row>
            <p class="required-fields-message">
                {{ $t("requiredFieldsMessage") }}
            </p>
        </v-row>
    </v-form>

    <toast v-model="snackbar" :message="message" />
</template>

<script lang="ts">
import { useIdentifierConfiguration } from '@/composables/useCrisContextInformation';
import { ApplicableEntityType } from '@/models/Common';
import { defineComponent, onMounted, watch, type PropType } from 'vue';
import MultilingualTextInput from '@/components/core/MultilingualTextInput.vue';
import { ref } from 'vue';
import type { Country, MultilingualContent } from '@/models/Common';
import { useValidationUtils } from '@/utils/ValidationUtils';
import { returnCurrentLocaleContent, toMultilingualTextInput } from '@/i18n/MultilingualContentUtil';
import { type OrganisationUnitRequest, type OrganisationUnitResponse, OrganisationUnitSector } from '@/models/OrganisationUnitModel';
import OpenLayersMap from '@/components/core/OpenLayersMap.vue';
import UriInput from '@/components/core/UriInput.vue';
import { useLanguageTags } from '@/composables/useLanguageTags';
import OrganisationUnitService from '@/services/OrganisationUnitService';
import Toast from '@/components/core/Toast.vue';
import { useI18n } from 'vue-i18n';
import { getThesisTitleFromValueAutoLocale, getThesisTypesForGivenLocale } from '@/i18n/thesisType';
import { ThesisType } from '@/models/PublicationModel';
import { useUserRole } from '@/composables/useUserRole';
import { getOUSectorFromValueAutoLocale, getOUSectorsForGivenLocale } from '@/i18n/ouSector';
import CountryService from '@/services/CountryService';
import FlexibleDatePicker from '@/components/core/FlexibleDatePicker.vue';
import { type AxiosResponse } from 'axios';
import UiInput from '@/components/ui/input/Input.vue';
import UiCheckbox from '@/components/ui/checkbox/Checkbox.vue';


import { useNationalIdentifierLabel } from '@/composables/useCrisContextInformation';
export default defineComponent({
    name: "OrganisationUnitUpdateForm",
    components: { MultilingualTextInput, OpenLayersMap, UriInput, Toast, FlexibleDatePicker, UiInput, UiCheckbox },
    props: {
        presetOU: {
            type: Object as PropType<OrganisationUnitResponse | undefined>,
            required: true
        },
        inModal: {
            type: Boolean,
            default: true
        }
    },
    emits: ["update"],
    setup(props, { emit }) {
        const { canBeUpdated } = useIdentifierConfiguration();
        const { configuredNationalIdentifierLabel } = useNationalIdentifierLabel(ApplicableEntityType.ORGANISATION_UNIT);
        const isFormValid = ref(false);

        const { languageTags } = useLanguageTags();
        const { isAdmin } = useUserRole();

        const snackbar = ref(false);
        const message = ref("");
        const i18n = useI18n();

        onMounted(() => {
            fetchCountries();
        });

        watch(() => props.presetOU, () => {
            if (props.presetOU) {
                refreshForm();
            }
        });

        const nameRef = ref<typeof MultilingualTextInput>();
        const nameAbbreviationRef = ref<typeof MultilingualTextInput>();
        const mapRef = ref<typeof OpenLayersMap>();
        const urisRef = ref<typeof UriInput>();

        const name = ref<any>([]);
        const nameAbbreviation = ref<any>([]);
        const email = ref(props.presetOU?.contact?.contactEmail);
        const phoneNumber = ref(props.presetOU?.contact?.phoneNumber);
        const scopusAfid = ref(props.presetOU?.scopusAfid);
        const openAlexId = ref(props.presetOU?.openAlexId);
        const ror = ref(props.presetOU?.ror);
        const ringgold = ref(props.presetOU?.ringgold);
        const fundref = ref(props.presetOU?.fundref);
        const isni = ref(props.presetOU?.isni);
        const fctId = ref(props.presetOU?.fctId);
        const taxNumber = ref(props.presetOU?.taxNumber);
        const grid = ref(props.presetOU?.grid);
        const wikidata = ref(props.presetOU?.wikidata);
        const nationalId = ref(props.presetOU?.nationalId);
        const numberOfEmployees = ref(props.presetOU?.numberOfEmployees);
        const uris = ref<string[]>(props.presetOU?.uris as string[]);

        const startup = ref(props.presetOU?.startup);
        const dateEstablished = ref(props.presetOU?.dateEstablished);
        const dateDissolved = ref(props.presetOU?.dateDissolved);
        const active = ref(props.presetOU?.active);

        const clientInstitutionCris = ref(props.presetOU?.clientInstitutionCris);
        const validatingEmailDomainCris = ref(props.presetOU?.validatingEmailDomainCris);
        const allowingSubdomainsCris = ref(props.presetOU?.allowingSubdomainsCris);
        const institutionEmailDomainCris = ref(props.presetOU?.institutionEmailDomainCris);

        const clientInstitutionDl = ref(props.presetOU?.clientInstitutionDl);
        const validatingEmailDomainDl = ref(props.presetOU?.validatingEmailDomainDl);
        const allowingSubdomainsDl = ref(props.presetOU?.allowingSubdomainsDl);
        const institutionEmailDomainDl = ref(props.presetOU?.institutionEmailDomainDl);

        const legalEntity = ref(props.presetOU?.legalEntity);

        const thesisTypes = getThesisTypesForGivenLocale();
        const selectedThesisType = ref<{title: string, value: ThesisType | null}[]>(
            props.presetOU ?props.presetOU?.allowedThesisTypes.map(type => {
                return {title: getThesisTitleFromValueAutoLocale(type) as string, value: type};
            })
            : [{ title: "", value: null }]
        );

        const ouSectors = getOUSectorsForGivenLocale();
        const selectedOuSector = ref<{title: string, value: OrganisationUnitSector | null}>(
            { 
                title: getOUSectorFromValueAutoLocale(props.presetOU?.sector ? props.presetOU?.sector : OrganisationUnitSector.ACADEMIC) as string, 
                value: props.presetOU?.sector ? props.presetOU?.sector : OrganisationUnitSector.ACADEMIC 
            }
        );

        const cityRef = ref<typeof MultilingualTextInput>();
        const streetAndNumberRef = ref<typeof MultilingualTextInput>();
        const stateRef = ref<typeof MultilingualTextInput>();
        const city = ref<any>([]);
        const streetAndNumber = ref<any>([]);
        const state = ref<any>([]);
        const postalNumber = ref(props.presetOU?.postalAddress?.postalNumber);

        const countries = ref<{title: string, value: number}[]>([]);
        const selectedCountry = ref<{title: string, value: number}>({ title: "", value: -1 });

        const {
            requiredFieldRules, scopusAfidValidationRules, rorValidationRules,
            nonMandatoryEmailFieldRules, institutionOpenAlexIdValidationRules,
            requiredSelectionRules, ringgoldValidationRules, fundrefValidationRules,
            isniValidationRules, fctIdValidationRules, taxNumberValidationRules,
            gridValidationRules, wikidataValidationRules,
            organisationUnitNationalIdValidationRules, flexibleDateRangeRules
        } = useValidationUtils();

        const dissolvedAfterEstablishedRules = flexibleDateRangeRules(
            () => dateEstablished.value, () => dateDissolved.value);

        const fetchCountries = () => {
            CountryService.readAllCountries().then((response: AxiosResponse<Country[]>) => {
                countries.value = [{ title: "", value: -1}];
                response.data.forEach(country => {
                    countries.value.push({title: returnCurrentLocaleContent(country.name) as string, value: country.id as number});
                });

                setAdditionalInfo();
            });
        };

        const submit = async () => {
            if (props.inModal) {
                const organisationUnitId = props.presetOU?.id as number;
                const identifiers = [
                    { value: scopusAfid.value, error: "scopusAfidExistsError" }
                ].filter(id => id.value);

                const results = await Promise.all(
                    identifiers.map(id => OrganisationUnitService.checkIdentifierUsage(id.value as string, organisationUnitId))
                );

                const firstDuplicate = identifiers.find((_, index) => results[index].data);
                if (firstDuplicate) {
                    message.value = i18n.t(firstDuplicate.error);
                    snackbar.value = true;
                    return;
                }
            }

            const updatedOU: OrganisationUnitRequest = {
                name: name.value,
                nameAbbreviation: nameAbbreviation.value,
                keyword: props.presetOU?.keyword as MultilingualContent[],
                description: props.presetOU?.description as MultilingualContent[],
                researchAreasId: [],
                location: {latitude: mapRef.value?.currentPosition.lat, longitude: mapRef.value?.currentPosition.lon, address: mapRef.value?.address},
                contact: {contactEmail: email.value as string, phoneNumber: phoneNumber.value as string},
                scopusAfid: scopusAfid.value,
                openAlexId: openAlexId.value,
                ror: ror.value,
                ringgold: ringgold.value,
                fundref: fundref.value,
                isni: isni.value,
                fctId: fctId.value,
                grid: grid.value,
                wikidata: wikidata.value,
                nationalId: nationalId.value,
                numberOfEmployees: numberOfEmployees.value,
                taxNumber: taxNumber.value,
                uris: uris.value,
                allowedThesisTypes: selectedThesisType.value.filter(type => type.value !== null).map(type => type.value) as ThesisType[],
                clientInstitutionCris: clientInstitutionCris.value as boolean,
                validatingEmailDomainCris: validatingEmailDomainCris.value as boolean,
                allowingSubdomainsCris: allowingSubdomainsCris.value as boolean,
                institutionEmailDomainCris: institutionEmailDomainCris.value as string,
                legalEntity: legalEntity.value as boolean,
                clientInstitutionDl: clientInstitutionDl.value as boolean,
                validatingEmailDomainDl: validatingEmailDomainDl.value as boolean,
                allowingSubdomainsDl: allowingSubdomainsDl.value as boolean,
                institutionEmailDomainDl: institutionEmailDomainDl.value as string,
                sector: selectedOuSector.value.value as OrganisationUnitSector,
                startup: startup.value !== null ? startup.value : false,
                dateEstablished: dateEstablished.value,
                dateDissolved: dateDissolved.value,
                active: active.value,
                postalAddress: {
                    city: city.value,
                    countryId: (selectedCountry.value?.value as number > 0)? selectedCountry.value?.value as number : undefined,
                    streetAndNumber: streetAndNumber.value,
                    state: state.value,
                    postalNumber: postalNumber.value as string
                }
            };

            emit("update", updatedOU);
        };

        const setAdditionalInfo = () => {
            if (props.presetOU?.postalAddress && 
                props.presetOU?.postalAddress?.countryId
            ) {
                const country = countries.value.find(country => 
                    country.value === props.presetOU?.postalAddress?.countryId
                );
                if (country) {
                    selectedCountry.value = country;
                }
            }
        };

        const refreshForm = () => {
            nameRef.value?.clearInput();
            name.value = props.presetOU?.name as MultilingualContent[];
            nameAbbreviationRef.value?.clearInput();
            nameAbbreviation.value = props.presetOU?.nameAbbreviation as MultilingualContent[];
            cityRef.value?.clearInput();
            city.value = props.presetOU?.postalAddress?.city as MultilingualContent[];
            streetAndNumberRef.value?.clearInput();
            streetAndNumber.value = props.presetOU?.postalAddress?.streetAndNumber as MultilingualContent[];
            stateRef.value?.clearInput();
            state.value = props.presetOU?.postalAddress?.state as MultilingualContent[];
            postalNumber.value = props.presetOU?.postalAddress?.postalNumber;

            setAdditionalInfo();

            uris.value = props.presetOU?.uris as string[];
            email.value = props.presetOU?.contact?.contactEmail;
            phoneNumber.value = props.presetOU?.contact?.phoneNumber;
            scopusAfid.value = props.presetOU?.scopusAfid;
            openAlexId.value = props.presetOU?.openAlexId;
            ror.value = props.presetOU?.ror;
            ringgold.value = props.presetOU?.ringgold;
            fundref.value = props.presetOU?.fundref;
            isni.value = props.presetOU?.isni;
            taxNumber.value = props.presetOU?.taxNumber;
            fctId.value = props.presetOU?.fctId;
            grid.value = props.presetOU?.grid;
            wikidata.value = props.presetOU?.wikidata;
            nationalId.value = props.presetOU?.nationalId;
            selectedOuSector.value = {
                title: getOUSectorFromValueAutoLocale(props.presetOU?.sector as  OrganisationUnitSector) as string,
                value: props.presetOU?.sector as OrganisationUnitSector
            };
            startup.value = props.presetOU?.startup;
            dateEstablished.value = props.presetOU?.dateEstablished;
            dateDissolved.value = props.presetOU?.dateDissolved;
            active.value = props.presetOU?.active;
            urisRef.value?.refreshModelValue(uris.value);

            clientInstitutionCris.value = props.presetOU?.clientInstitutionCris;
            validatingEmailDomainCris.value = props.presetOU?.validatingEmailDomainCris;
            allowingSubdomainsCris.value = props.presetOU?.allowingSubdomainsCris;
            institutionEmailDomainCris.value = props.presetOU?.institutionEmailDomainCris;
            clientInstitutionDl.value = props.presetOU?.clientInstitutionDl;
            validatingEmailDomainDl.value = props.presetOU?.validatingEmailDomainDl;
            allowingSubdomainsDl.value = props.presetOU?.allowingSubdomainsDl;
            institutionEmailDomainDl.value = props.presetOU?.institutionEmailDomainDl;
            legalEntity.value = props.presetOU?.legalEntity;
            
            selectedThesisType.value.splice(0);
            props.presetOU?.allowedThesisTypes.forEach(type => {
                selectedThesisType.value.push({title: getThesisTitleFromValueAutoLocale(type) as string, value: type});
            });

            nameRef.value?.forceRefreshModelValue(toMultilingualTextInput(name.value, languageTags.value));
            nameAbbreviationRef.value?.forceRefreshModelValue(toMultilingualTextInput(nameAbbreviation.value, languageTags.value));
            cityRef.value?.forceRefreshModelValue(toMultilingualTextInput(city.value, languageTags.value));
            streetAndNumberRef.value?.forceRefreshModelValue(toMultilingualTextInput(streetAndNumber.value, languageTags.value));
            stateRef.value?.forceRefreshModelValue(toMultilingualTextInput(state.value, languageTags.value));
        };

        return {
            canBeUpdated, ApplicableEntityType,
            configuredNationalIdentifierLabel,
            isFormValid, name, mapRef,
            nameAbbreviation, refreshForm,
            email, phoneNumber, scopusAfid,
            requiredFieldRules, submit, message,
            toMultilingualTextInput, languageTags,
            scopusAfidValidationRules, nameRef, uris,
            nonMandatoryEmailFieldRules, snackbar, ror,
            openAlexId, institutionOpenAlexIdValidationRules,
            rorValidationRules, thesisTypes, selectedThesisType,
            requiredSelectionRules, clientInstitutionCris,
            validatingEmailDomainCris, allowingSubdomainsCris,
            institutionEmailDomainCris, isAdmin, legalEntity,
            clientInstitutionDl, validatingEmailDomainDl,
            allowingSubdomainsDl, institutionEmailDomainDl,
            nameAbbreviationRef, ringgold, fundref, isni,
            fctId, taxNumber, ouSectors, taxNumberValidationRules,
            selectedOuSector, startup, dateEstablished,
            ringgoldValidationRules, fundrefValidationRules,
            isniValidationRules, fctIdValidationRules,
            city, cityRef, streetAndNumber, streetAndNumberRef,
            state, stateRef, countries, selectedCountry, grid,
            postalNumber, gridValidationRules, wikidataValidationRules,
            wikidata, nationalId, numberOfEmployees, dateDissolved,
            active, organisationUnitNationalIdValidationRules,
            dissolvedAfterEstablishedRules
        };
    }
});
</script>
