import { useI18n } from 'vue-i18n';
import { computed, type Ref } from 'vue';
import { crisContextInformationState } from '@/composables/useCrisContextInformation';
import { ID_PLACEHOLDER } from '@/utils/StringUtil';
import { type FlexibleDate } from '@/models/Common';
import { isFlexibleDateRangeOrdered } from '@/utils/DateUtil';

export const useValidationUtils = () => {
    const i18n = useI18n();
    const requiredFieldMessage = computed(() => i18n.t("mandatoryFieldError"));
    const invalidDOIMessage = computed(() => i18n.t("invalidDOIError"));
    const invalidURIMessage = computed(() => i18n.t("invalidUriError"));
    const invalidISBNMessage = computed(() => i18n.t("eisbnFormatError"));
    const invalidEISSNMessage = computed(() => i18n.t("eissnFormatError"));
    const invalidPrintISSNMessage = computed(() => i18n.t("printIssnFormatError"));
    const invalidOrcidIdMessage = computed(() => i18n.t("orcidIdFormatError"));
    const invalidScopusAuthorIdMessage = computed(() => i18n.t("scopusAuthorIdFormatError"));
    const invalidNationalIdMessage = computed(() => i18n.t("nationalIdFormatError"));
    const invalidScopusAfidMessage = computed(() => i18n.t("scopusAfidFormatError"));
    const invalidOpenAlexIdMessage = computed(() => i18n.t("openAlexIdFormatError"));
    const invalidWebOfScienceIdMessage = computed(() => i18n.t("webOfScienceIdFormatError"));
    const invalidWebOfScienceResearcherIdMessage = computed(() => i18n.t("webOfScienceResearcherIdFormatError"));
    const invalidRorMessage = computed(() => i18n.t("invalidRorMessage"));
    const invalidRinggoldMessage = computed(() => i18n.t("invalidRinggoldMessage"));
    const invalidFundrefMessage = computed(() => i18n.t("invalidFundrefMessage"));
    const invalidIsniMessage = computed(() => i18n.t("invalidIsniMessage"));
    const invalidFctIdMessage = computed(() => i18n.t("invalidFctIdMessage"));
    const invalidTaxNumberMessage = computed(() => i18n.t("invalidTaxNumberMessage"));
    const invalidGridMessage = computed(() => i18n.t("invalidGridMessage"));
    const invalidWikidataMessage = computed(() => i18n.t("invalidWikidataMessage"));
    const invalidScopusIdMessage = computed(() => i18n.t("scopusIdFormatError"));
    const invalidHandleIdMessage = computed(() => i18n.t("handleIdFormatError"));
    const invalidArxivIdMessage = computed(() => i18n.t("handleIdFormatError"));
    const invalidPubmedIdMessage = computed(() => i18n.t("handleIdFormatError"));
    const invalidSsrnIdMessage = computed(() => i18n.t("handleIdFormatError"));
    const invalidConfIdMessage = computed(() => i18n.t("confIdFormatError"));
    const emailFormatMessage = computed(() => i18n.t("emailFormatError"));
    const requiredFutureDateMessage = computed(() => i18n.t("requiredFutureDateMessage"));
    const requiredFutureTimeMessage = computed(() => i18n.t("requiredFutureTimeMessage"));
    const atLeastOneRequiredMessage = computed(() => i18n.t("atLeastOneRequiredMessage"));
    const invalidUDCMessage = computed(() => i18n.t("udcFormatError"));
    const positiveFieldMessage = computed(() => i18n.t("positiveFieldMessage"));
    const dateRangeOrderMessage = computed(() => i18n.t("dateRangeFormatError"));
    const positiveYearMessage = computed(() => i18n.t("positiveYearMessage"));
    const invalidScholarIdMessage = computed(() => i18n.t("scholarIdFormatError"));
    const invalidAuthenticusIdMessage = computed(() => i18n.t("authenticusIdFormatError"));
    const invalidLattesIdMessage = computed(() => i18n.t("lattesIdFormatError"));
    const invalidRegexMessage = computed(() => i18n.t("invalidRegexMessage"));
    const invalidNationalIdUrlMessage = computed(() => i18n.t("invalidNationalIdUrlMessage"));
    const invalidUrlTemplateMessage = computed(() => i18n.t("invalidUrlTemplateMessage"));

    
    const requiredFieldRules = [
        (value: string) => {
            if (!value || value.trim() === "") return requiredFieldMessage.value;
            return true;
        }
    ];

    const requiredNumericFieldRules = [
        (value: string) => {
            if (!value) return requiredFieldMessage.value;
            return true;
        }
    ];

    const requiredNumericGreaterThanZeroFieldRules = [
        (value: number) => {
            if (!value || value <= 0) return requiredFieldMessage.value;
            return true;
        }
    ];

    const optionalNumericZeroOrGreaterFieldRules = [
        (value: number) => {
            if (!value) return true;
            if (value <= 0) return positiveFieldMessage.value;
            return true;
        }
    ];

    const requiredSelectionRules = [
        (value: { title: string, value: number }) => {
            if (!value || value.value === null || value.value === -1) return requiredFieldMessage.value;
            return true;
        }
    ];

    const requiredStringSelectionRules = [
        (value: { title: string, value: string }) => {
            if (!value || value.value === null || value.value === "") return requiredFieldMessage.value;
            return true;
        }
    ];

    const requiredMultiSelectionRules = [
        (values: { title: string, value: number | string }[]) => {
            if (!values || values.length === 0) {
                return requiredFieldMessage.value;
            }
            return true;
        }
    ];

    const doiPattern = /^10\.\d{4,9}\/[-,._;()/:a-zA-Z0-9]+$/i;
    const doiValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (doiPattern.test(value)) return true;
            return invalidDOIMessage.value;
        }
    ];

    const scopusIdPattern = /^\d{6,12}$/i;
    const scopusIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (scopusIdPattern.test(value)) return true;
            return invalidScopusIdMessage.value;
        }
    ];

    const handleIdPattern = /^(?:\d{2}\.\d{3,}\.\d+\/\S+)$/i;
    const handleIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (handleIdPattern.test(value)) return true;
            return invalidHandleIdMessage.value;
        }
    ];

    const arxivIdPattern = /^(?:\d{4}\.\d{4,5}|[a-z-]+\/\d{7})$/i;
    const arxivIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (arxivIdPattern.test(value)) return true;
            return invalidArxivIdMessage.value;
        }
    ];

    const pubmedIdPattern = /^(?:\d{1,8})$/i;
    const pubmedIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (pubmedIdPattern.test(value)) return true;
            return invalidPubmedIdMessage.value;
        }
    ];

    const ssrnIdPattern = /^(?:\d+)$/i;
    const ssrnIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (ssrnIdPattern.test(value)) return true;
            return invalidSsrnIdMessage.value;
        }
    ];

    const uriPattern = /^(?:(?:http|https):\/\/)(?:\S+(?::\S*)?@)?(?:(?:(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[0-9]\d?|1\d\d|2[0-4]\d|25[0-4]))|(?:(?:[a-z\u00a1-\uffff0-9]+-?)*[a-z\u00a1-\uffff0-9]+)(?:\.(?:[a-z\u00a1-\uffff0-9]+-?)*[a-z\u00a1-\uffff0-9]+)*(?:\.(?:[a-z\u00a1-\uffff]{2,})))|localhost)(?::\d{2,5})?(?:(\/|\?|#)[^\s]*)?$/i;
    const uriValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (uriPattern.test(value)) return true;
            return invalidURIMessage.value;
        }
    ];

    const isbnPattern = /^(?:(?:\d[ |-]?){9}[\dX]|(?:\d[ |-]?){13})$/i;
    const isbnValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (isbnPattern.test(value)) return true;
            return invalidISBNMessage.value;
        }
    ];

    const eIssnPattern = /^(\d{4}-\d{4}|\d{4}-\d{3}[\dX]?)$/i;
    const eIssnValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (eIssnPattern.test(value)) return true;
            return invalidEISSNMessage.value;
        }
    ];

    const printIssnPattern = /^(\d{4}-\d{4}|\d{4}-\d{3}[\dX]?)$/i;
    const printIssnValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (printIssnPattern.test(value)) return true;
            return invalidPrintISSNMessage.value;
        }
    ];

    const scopusAfidPattern = /^\d+$/i;
    const scopusAfidValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (scopusAfidPattern.test(value)) return true;
            return invalidScopusAfidMessage.value;
        }
    ];

    const orcidPattern = /^\d{4}-\d{4}-\d{4}-[\dX]{4}$/i;
    const orcidValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (orcidPattern.test(value)) return true;
            return invalidOrcidIdMessage.value;
        }
    ];

    const scopusAuthorIdPattern = /^\d+$/i;
    const scopusAuthorIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (scopusAuthorIdPattern.test(value)) return true;
            return invalidScopusAuthorIdMessage.value;
        }
    ];

    // The pattern is configured per deployment in the CRIS context information, so it is read
    // at validation time rather than captured once. Wrapped in ^(?:...)$ so it behaves like a
    // full match, matching the backend's String.matches() semantics.
    const matchesConfiguredPattern = (value: string, pattern: string) => {
        try {
            return new RegExp(`^(?:${pattern})$`).test(value);
        } catch (_e) {
            // A misconfigured pattern must not block data entry.
            return true;
        }
    };

    const personNationalIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (matchesConfiguredPattern(
                value,
                crisContextInformationState.value.personNationalIdRegularExpression
            )) return true;
            return invalidNationalIdMessage.value;
        }
    ];

    const organisationUnitNationalIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (matchesConfiguredPattern(
                value,
                crisContextInformationState.value.organisationUnitNationalIdRegularExpression
            )) return true;
            return invalidNationalIdMessage.value;
        }
    ];

    const documentNationalIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (matchesConfiguredPattern(
                value,
                crisContextInformationState.value.documentNationalIdRegularExpression
            )) return true;
            return invalidNationalIdMessage.value;
        }
    ];

    const projectNationalIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (matchesConfiguredPattern(
                value,
                crisContextInformationState.value.projectNationalIdRegularExpression
            )) return true;
            return invalidNationalIdMessage.value;
        }
    ];

    const personOpenAlexIdPattern = /^A\d{4,10}$/i;
    const personOpenAlexIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (personOpenAlexIdPattern.test(value)) return true;
            return invalidOpenAlexIdMessage.value;
        }
    ];

    const personWebOfScienceIdPattern = /^[A-Z]{1,3}-\d{4}-\d{4}$/i;
    const personWebOfScienceIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (personWebOfScienceIdPattern.test(value)) return true;
            return invalidWebOfScienceResearcherIdMessage.value;
        }
    ];

    const documentWebOfScienceIdPattern = /^\d{15}$/i;
    const documentWebOfScienceIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (documentWebOfScienceIdPattern.test(value)) return true;
            return invalidWebOfScienceIdMessage.value;
        }
    ];

    const institutionOpenAlexIdPattern = /^I\d{4,10}$/i;
    const institutionOpenAlexIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (institutionOpenAlexIdPattern.test(value)) return true;
            return invalidOpenAlexIdMessage.value;
        }
    ];

    const sourceOpenAlexIdPattern = /^[SV]\d{4,10}$/i;
    const sourceOpenAlexIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (sourceOpenAlexIdPattern.test(value)) return true;
            return invalidOpenAlexIdMessage.value;
        }
    ];

    const workOpenAlexIdPattern = /^W\d{4,10}$/i;
    const workOpenAlexIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (workOpenAlexIdPattern.test(value)) return true;
            return invalidOpenAlexIdMessage.value;
        }
    ];

    const rorPattern = /^0[0-9a-hj-km-np-z]{8}$/i;
    const rorValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (rorPattern.test(value)) return true;
            return invalidRorMessage.value;
        }
    ];

    const ringgoldPattern = /^[0-9]+$/i;
    const ringgoldValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (ringgoldPattern.test(value)) return true;
            return invalidRinggoldMessage.value;
        }
    ];

    const fundrefPattern = /^[0-9]+$/i;
    const fundrefValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (fundrefPattern.test(value)) return true;
            return invalidFundrefMessage.value;
        }
    ];

    const isniPattern = /^[0-9X]{16}$/i;
    const isniValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (isniPattern.test(value)) return true;
            return invalidIsniMessage.value;
        }
    ];

    const fctIdPattern = /^[0-9A-Za-z-]+$/i;
    const fctIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (fctIdPattern.test(value)) return true;
            return invalidFctIdMessage.value;
        }
    ];

    const taxNumberPattern = /^[A-Z]{0,2}[0-9]+$/i;
    const taxNumberValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (taxNumberPattern.test(value)) return true;
            return invalidTaxNumberMessage.value;
        }
    ];

    const gridPattern = /^grid\.\d{4,6}\.[0-9a-f]{1,2}$/i;
    const gridValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (gridPattern.test(value)) return true;
            return invalidGridMessage.value;
        }
    ];

    const wikidataPattern = /^Q[1-9]\d*$/i;
    const wikidataValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (wikidataPattern.test(value)) return true;
            return invalidWikidataMessage.value;
        }
    ];

    // The placeholder can sit anywhere in the template, so it is substituted before the URL
    // itself is validated.
    const isValidUrlTemplate = (value: string) =>
        value.includes(ID_PLACEHOLDER) &&
        uriPattern.test(value.split(ID_PLACEHOLDER).join("1"));

    const nationalIdUrlValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            return isValidUrlTemplate(value) ? true : invalidNationalIdUrlMessage.value;
        }
    ];

    const urlTemplateValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            return isValidUrlTemplate(value) ? true : invalidUrlTemplateMessage.value;
        }
    ];

    const regexValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            try {
                new RegExp(value);
                return true;
            } catch (_e) {
                return invalidRegexMessage.value;
            }
        }
    ];

    const confIdPattern = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/i;
    const confIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (confIdPattern.test(value)) return true;
            return invalidConfIdMessage.value;
        }
    ];

    const udcPattern = /^\d{1,3}([.:/]\d{1,5})*(\(\d{1,5}(\.\d{1,5})?\))?$/;
    const udcValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (udcPattern.test(value)) return true;
            return invalidUDCMessage.value;
        }
    ];

    const emailPattern = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    const emailFieldRules = [
        (value: string) => {
            if (!value) return requiredFieldMessage.value;
            if (!emailPattern.test(value)) return emailFormatMessage.value;
            return true;
        }
    ];

    const scholarIdPattern = /^[a-zA-Z0-9_-]{12,}$/i;
    const scholarIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (scholarIdPattern.test(value)) return true;
            return invalidScholarIdMessage.value;
        }
    ];

    const personAuthenticusIdPattern = /^A-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/i;
    const personAuthenticusIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (personAuthenticusIdPattern.test(value)) return true;
            return invalidAuthenticusIdMessage.value;
        }
    ];

    const lattesIdPattern = /^\d{16}$/i;
    const lattesIdValidationRules = [
        (value: string) => {
            if (!value || value.trim() === "") return true;
            if (lattesIdPattern.test(value)) return true;
            return invalidLattesIdMessage.value;
        }
    ];

    const nonMandatoryEmailFieldRules = [
        (value: string) => {
            if (!value) return true;
            if (!emailPattern.test(value)) return emailFormatMessage.value;
            return true;
        }
    ];

    const dateTodayOrFutureRules = [
        (value: string) => {
            const dateTokens = value.split(".");
            if (dateTokens.length !== 4) return requiredFieldMessage.value;

            const inputDate = new Date(parseInt(dateTokens[2].trim()), parseInt(dateTokens[1].trim()) - 1, parseInt(dateTokens[0].trim()));
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (isNaN(inputDate.getTime())) return requiredFieldMessage.value;

            if (inputDate < today) return requiredFutureDateMessage.value;
            return true;
        }
    ];
    
    const timeTodayOrFutureRules = [
        (value: string) => {
            const now = new Date();
            const [hours, minutes] = value.split(":").map(Number);
    
            if (isNaN(hours) || isNaN(minutes)) return requiredFieldMessage.value;

            const inputTime = new Date();
            inputTime.setHours(hours, minutes, 0, 0);
    
            if (inputTime < now) return requiredFutureTimeMessage.value;
            return true;
        }
    ];

    const atLeastOneRequiredRule = <T extends Record<string, any>>(formRef: Ref<T>, fields: (keyof T)[]) => {
        return [
            (value: any) => {
                const isAnyFilled = fields.some((field) => {
                    const fieldValue = formRef.value[field]
                    return fieldValue !== null && fieldValue !== undefined && fieldValue !== "";
                });
        
                if (isAnyFilled || (value !== null && value !== undefined && value !== "")) {
                    return true;
                }
        
                return atLeastOneRequiredMessage.value;
            },
        ];
    };

    const optionalPositiveYearRules = [
        (value: string | number | undefined | null) => {
            if (value === undefined || value === null || value === "") return true;

            const year = Number(value);
            return (Number.isInteger(year) && year > 0) || positiveYearMessage.value;
        }
    ];

    const flexibleDateRangeRules = (
        getFrom: () => FlexibleDate | undefined | null,
        getTo: () => FlexibleDate | undefined | null
    ) => {
        return [
            () => isFlexibleDateRangeOrdered(getFrom(), getTo()) || dateRangeOrderMessage.value
        ];
    };

    const atLeastOneTrueRule = <T extends Record<string, any>>(formRef: Ref<T>, fields: (keyof T)[]) => {
        return [
            (value: any) => {
                const isAnyTrue = fields.some((field) => {
                    const fieldValue = formRef.value[field]
                    return fieldValue !== null && fieldValue !== undefined && fieldValue !== "" && fieldValue === true;
                });
        
                if (isAnyTrue || (value !== null && value !== undefined && value !== "" && value === true)) {
                    return true;
                }
        
                return atLeastOneRequiredMessage.value;
            },
        ];
    };

    return { requiredFieldRules, requiredSelectionRules, doiValidationRules, 
        uriValidationRules, isbnValidationRules, eIssnValidationRules, 
        printIssnValidationRules, scopusAfidValidationRules, confIdValidationRules,
        orcidValidationRules, scopusAuthorIdValidationRules, scopusIdValidationRules,
        emailFieldRules, nonMandatoryEmailFieldRules, requiredNumericFieldRules,
        dateTodayOrFutureRules, timeTodayOrFutureRules, requiredMultiSelectionRules,
        requiredStringSelectionRules, requiredNumericGreaterThanZeroFieldRules,
        atLeastOneRequiredRule, atLeastOneTrueRule, flexibleDateRangeRules, optionalPositiveYearRules, personOpenAlexIdValidationRules,
        institutionOpenAlexIdValidationRules, sourceOpenAlexIdValidationRules,
        rorValidationRules, workOpenAlexIdValidationRules, udcValidationRules,
        personWebOfScienceIdValidationRules, documentWebOfScienceIdValidationRules,
        optionalNumericZeroOrGreaterFieldRules, scholarIdValidationRules,
        personAuthenticusIdValidationRules, lattesIdValidationRules,
        ringgoldValidationRules, fundrefValidationRules, isniValidationRules,
        taxNumberValidationRules, fctIdValidationRules, regexValidationRules,
        handleIdValidationRules, arxivIdValidationRules, pubmedIdValidationRules,
        ssrnIdValidationRules, gridValidationRules, wikidataValidationRules,
        personNationalIdValidationRules, organisationUnitNationalIdValidationRules,
        documentNationalIdValidationRules, projectNationalIdValidationRules,
        nationalIdUrlValidationRules, urlTemplateValidationRules
    };
};