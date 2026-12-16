import { createRouter, createWebHistory } from "vue-router";
import { defaultLocale } from '@/i18n'

import HomeView from "@/views/HomeView.vue";
import LoginView from "@/views/LoginView.vue";
import RegisterView from "@/views/RegisterView.vue";
import UserListView from "@/views/UserListView.vue";
import EventListView from "@/views/EventListView.vue";
import PersonListView from "@/views/PersonListView.vue";
import AccountActivationView from "@/views/AccountActivationView.vue";
import OrganisationUnitListView from "@/views/OrganisationUnitListView.vue";
import ScientificResultsView from "@/views/ScientificResultsView.vue";
import JournalListView from "@/views/JournalListView.vue";
import BookSeriesListView from "@/views/BookSeriesListView.vue";
import PublisherListView from "@/views/PublisherListView.vue";
import AdvancedSearchView from "@/views/AdvancedSearchView.vue";
import UserProfileView from "@/views/UserProfileView.vue";
import SubmitConferenceView from "@/views/SubmitConferenceView.vue";
import SubmitPublisherView from "@/views/SubmitPublisherView.vue";
import SubmitPersonView from "@/views/SubmitPersonView.vue";
import SubmitOrganisationUnitView from "@/views/SubmitOrganisationUnitView.vue";
import SubmitJournalView from "@/views/SubmitJournalView.vue";
import SubmitBookSeriesView from "@/views/SubmitBookSeriesView.vue";
import SubmitJournalPublicationView from "@/views/SubmitJournalPublicationView.vue";
import SubmitProceedingsView from "@/views/SubmitProceedingsView.vue";
import SubmitProceedingsPublicationView from "@/views/SubmitProceedingsPublicationView.vue";
import ResetPasswordView from "@/views/ResetPasswordView.vue";
import SubmitIntellectualPropertyView from "@/views/SubmitIntellectualPropertyView.vue";
import SubmitIntangibleProductView from "@/views/SubmitIntangibleProductView.vue";
import ExternalRedirect from "@/components/core/ExternalRedirect.vue";
import ResearcherLandingView from "@/views/landingPages/ResearcherLandingView.vue";
import NewResearcherLandingView from "@/views/landingPages/NewResearcherLandingView.vue";
import OrgUnitLandingView from "@/views/landingPages/OrgUnitLandingView.vue";
import JournalLandingView from "@/views/landingPages/JournalLandingView.vue";
import ConferenceLandingView from "@/views/landingPages/ConferenceLandingView.vue";
import BookSeriesLandingView from "@/views/landingPages/BookSeriesLandingView.vue";
import PublisherLandingView from "@/views/landingPages/PublisherLandingView.vue";
import JournalPublicationLandingView from "@/views/landingPages/JournalPublicationLandingView.vue";
import IntangibleProductLandingView from "@/views/landingPages/IntangibleProductLandingView.vue";
import IntellectualPropertyLandingView from "@/views/landingPages/IntellectualPropertyLandingView.vue";
import ProceedingsPublicationsLandingView from "@/views/landingPages/ProceedingsPublicationsLandingView.vue";
import ProceedingsLandingView from "@/views/landingPages/ProceedingsLandingView.vue";
import SubmitMonographView from "@/views/SubmitMonographView.vue";
import MonographLandingView from "@/views/landingPages/MonographLandingView.vue";
import HarvesterView from "@/views/HarvesterView.vue";
import LoaderView from "@/views/LoaderView.vue";
import IgnoredImportsView from "@/views/IgnoredImportsView.vue";
import JournalPublicationsComparatorView from "@/views/comparators/journal/JournalPublicationsComparatorView.vue";
import JournalMetadataComparatorView from "@/views/comparators/journal/JournalMetadataComparatorView.vue";
import PersonPublicationsComparatorView from "@/views/comparators/person/PersonPublicationsComparatorView.vue";
import PersonMetadataComparatorView from "@/views/comparators/person/PersonMetadataComparatorView.vue";
import OrganisationUnitEmployeeComparatorView from "@/views/comparators/organisationUnit/OrganisationUnitEmployeeComparatorView.vue";
import EventProceedingsComparatorView from "@/views/comparators/event/EventProceedingsComparatorView.vue";
import ProceedingsPublicationsComparatorView from "@/views/comparators/proceedings/ProceedingsPublicationsComparatorView.vue";
import ProceedingsMetadataComparatorView from "@/views/comparators/proceedings/ProceedingsMetadataComparatorView.vue";
import EventMetadataComparatorView from "@/views/comparators/event/EventMetadataComparatorView.vue";
import SubmitMonographPublicationView from "@/views/SubmitMonographPublicationView.vue";
import MonographPublicationLandingView from "@/views/landingPages/MonographPublicationLandingView.vue";
import SubmitThesisView from "@/views/SubmitThesisView.vue";
import ThesisLandingView from "@/views/landingPages/ThesisLandingView.vue";
import FundingLandingView from "@/views/landingPages/FundingLandingView.vue";
import FundingApplicationLandingView from "@/views/landingPages/FundingApplicationLandingView.vue";
import FundingCallLandingView from "@/views/landingPages/FundingCallLandingView.vue";
import SubmitFundingCallView from "@/views/SubmitFundingCallView.vue";
import FundingProgramLandingView from "@/views/landingPages/FundingProgramLandingView.vue";
import SubmitFundingProgramView from "@/views/SubmitFundingProgramView.vue";
import FundingCallListView from "@/views/FundingCallListView.vue";
import ProjectLandingView from "@/views/landingPages/ProjectLandingView.vue";
import ResearchInfrastructureLandingView from "@/views/landingPages/ResearchInfrastructureLandingView.vue";
import ResearchInfrastructureListView from "@/views/ResearchInfrastructureListView.vue";
import ProjectListView from "@/views/ProjectListView.vue";
import NotificationsView from "@/views/NotificationsView.vue";
import DeduplicationView from "@/views/DeduplicationView.vue";
import IntangibleProductMetadataComparatorView from "@/views/comparators/documents/IntangibleProductMetadataComparatorView.vue";
import IntellectualPropertyMetadataComparatorView from "@/views/comparators/documents/IntellectualPropertyMetadataComparatorView.vue";
import ProceedingsPublicationComparatorView from "@/views/comparators/documents/ProceedingsPublicationComparatorView.vue";
import ThesisMetadataComparatorView from "@/views/comparators/documents/ThesisMetadataComparatorView.vue";
import JournalPublicationMetadataComparatorView from "@/views/comparators/documents/JournalPublicationMetadataComparatorView.vue";
import MonographPublicationsComparatorView from "@/views/comparators/documents/MonographPublicationsComparatorView.vue";
import MonographMetadataComparatorView from "@/views/comparators/documents/MonographMetadataComparatorView.vue";
import MonographPublicationMetadataComparatorView from "@/views/comparators/documents/MonographPublicationMetadataComparatorView.vue";
import BookSeriesMetadataComparatorView from "@/views/comparators/bookSeries/BookSeriesMetadataComparatorView.vue";
import BookSeriesPublicationsComparatorView from "@/views/comparators/bookSeries/BookSeriesPublicationsComparatorView.vue";
import OrganisationUnitMetadataComparatorView from "@/views/comparators/organisationUnit/OrganisationUnitMetadataComparatorView.vue";
import CountryListView from "@/views/CountryListView.vue";
import CurrencyListView from "@/views/CurrencyListView.vue";
import ResearchAreaListView from "@/views/ResearchAreaListView.vue";
import ResearchInfrastructureTypeListView from "@/views/ResearchInfrastructureTypeListView.vue";
import SubmitResearchInfrastructureView from "@/views/SubmitResearchInfrastructureView.vue";
import DocumentClaimerView from "@/views/DocumentClaimerView.vue";
import PublisherPublicationsComparator from "@/views/comparators/publisher/PublisherPublicationsComparator.vue";
import PublisherMetadataComparator from "@/views/comparators/publisher/PublisherMetadataComparator.vue";
import IndicatorsListView from "@/views/assessment/listViews/IndicatorsListView.vue";
import AssessmentRulebooksView from "@/views/assessment/listViews/AssessmentRulebooksView.vue";
import AssessmentRulebookLandingView from "@/views/assessment/landingPages/AssessmentRulebookLandingView.vue";
import CommissionsView from "@/views/assessment/listViews/CommissionsView.vue";
import CommissionLandingView from "@/views/assessment/landingPages/CommissionLandingView.vue";
import LanguageTagListView from "@/views/LanguageTagListView.vue";
import ScheduledTasksView from "@/views/ScheduledTasksView.vue";
import AssessmentClassificationsListView from "@/views/assessment/listViews/AssessmentClassificationsListView.vue";
import ReportsView from "@/views/reporting/ReportsView.vue";
import BrandingInformationView from "@/views/BrandingInformationView.vue";
import MassInstitutionAssignmentView from "@/views/MassInstitutionAssignmentView.vue";
import ApiKeysManagementView from "@/views/ApiKeysManagementView.vue";
import CrisContextInformationView from "@/views/CrisContextInformationView.vue";
import MServiceView from "@/views/MServiceView.vue";
import ThesisLibraryReportView from "@/views/thesisLibrary/ThesisLibraryReportView.vue";
import ThesisLibrarySearchView from "@/views/thesisLibrary/ThesisLibrarySearchView.vue";
import PromotionListView from "@/views/thesisLibrary/PromotionListView.vue";
import RegistryBookView from "@/views/thesisLibrary/RegistryBookView.vue";
import RegistryBookEntryLanding from "@/views/thesisLibrary/RegistryBookEntryLanding.vue";
import CancelAttendanceView from "@/views/thesisLibrary/CancelAttendanceView.vue";
import HealthStatus from "@/views/HealthStatus.vue";
import ThesisLibraryBackupView from "@/views/thesisLibrary/ThesisLibraryBackupView.vue";
import DocumentBackupView from "@/views/DocumentBackupView.vue";
import LegacyRedirectView from "@/views/LegacyRedirectView.vue";
import NotFound from "@/views/NotFound.vue";
import EmailUpdateConfirmationView from "@/views/EmailUpdateConfirmationView.vue";
import FeedbackForm from "@/components/core/FeedbackForm.vue";
import PublicReviewDissertationsView from "@/views/thesisLibrary/PublicReviewDissertationsView.vue";
import PublicationsValidationView from "@/views/PublicationsValidationView.vue";
import OAuth2Redirector from "@/components/user/oauth2/OAuth2Redirector.vue";
import AuthorReprintPublicationsView from "@/views/AuthorReprintPublicationsView.vue";
import SubmitMaterialProductView from "@/views/SubmitMaterialProductView.vue";
import MaterialProductLandingView from "@/views/landingPages/MaterialProductLandingView.vue";
import MaterialProductMetadataComparatorView from "@/views/comparators/documents/MaterialProductMetadataComparatorView.vue";
import SubmitGeneticMaterialView from "@/views/SubmitGeneticMaterialView.vue";
import GeneticMaterialLandingView from "@/views/landingPages/GeneticMaterialLandingView.vue";
import GeneticMaterialMetadataComparatorView from "@/views/comparators/documents/GeneticMaterialMetadataComparatorView.vue";
import PrizeListView from "@/views/PrizeListView.vue";
import SubmitExhibitionView from "@/views/SubmitExhibitionView.vue";
import ExhibitionLandingView from "@/views/landingPages/ExhibitionLandingView.vue";
import ExhibitionMetadataComparatorView from "@/views/comparators/event/ExhibitionMetadataComparatorView.vue";
import EmploymentPositionListView from "@/views/EmploymentPositionListView.vue";
import SubmitCourseView from "@/views/SubmitCourseView.vue";
import SubmitOtherEventView from "@/views/SubmitOtherEventView.vue";
import CourseLandingView from "@/views/CourseLandingView.vue";
import OtherEventLandingView from "@/views/OtherEventLandingView.vue";
import CourseMetadataComparatorView from "@/views/comparators/event/CourseMetadataComparatorView.vue";
import OtherEventMetadataComparatorView from "@/views/comparators/event/OtherEventMetadataComparatorView.vue";
import IdentifiersListView from "@/views/IdentifiersListView.vue";
import PerformanceRelatedOutputLandingView from "@/views/landingPages/PerformanceRelatedOutputLandingView.vue";
import SubmitPerformanceRelatedOutputView from "@/views/SubmitPerformanceRelatedOutputView.vue";
import PerformanceRelatedOutputMetadataComparatorView from "@/views/comparators/documents/PerformanceRelatedOutputMetadataComparatorView.vue";
import FundingProgramListView from "@/views/FundingProgramListView.vue";
import SubmitProjectView from "@/views/SubmitProjectView.vue";
import RepositoryAnalyticsView from "@/views/revisions/RepositoryAnalyticsView.vue";
import IssueExplorerView from "@/views/revisions/IssueExplorerView.vue";
import PolicyExplorerView from "@/views/revisions/PolicyExplorerView.vue";
import DataQualityFixatorView from "@/views/revisions/DataQualityFixatorView.vue";
import PolicyManagementView from "@/views/revisions/PolicyManagementView.vue";
import MigrationControlPanelView from "@/views/migration/MigrationControlPanelView.vue";


const roles = {
    researcher: "RESEARCHER",
    admin: "ADMIN",
    institutionalEditor: "INSTITUTIONAL_EDITOR",
    commission: "COMMISSION",
    viceDeanForScience: "VICE_DEAN_FOR_SCIENCE",
    institutionalLibrarian: "INSTITUTIONAL_LIBRARIAN",
    headOfLibrary: "HEAD_OF_LIBRARY",
    promotionRegistryAdministrator: "PROMOTION_REGISTRY_ADMINISTRATOR"
};


const router = createRouter({
    scrollBehavior(_to, _from, _savedPosition) {
        return { top: 0 };
    },
    history: createWebHistory(),
    routes: [
        {
            path: "/",
            name: "base",
            redirect: () => ({ name: 'home', params: { locale: defaultLocale } }),
        },
        {
            path: "/record.jsf",
            name: "legacyEntityRedirect",
            component: LegacyRedirectView,
            meta: {
                authenticated: false,
                authorities: [],
            },
        },
        {
            path: "/DownloadFileServlet/:fileName",
            name: "legacyFileRedirect",
            component: LegacyRedirectView,
            meta: {
                authenticated: false,
                authorities: [],
            },
        },
        {
            path: "/:locale",
            name: "baseLocale",
            children: [
                {
                    path: "",
                    name: "home",
                    component: HomeView,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "contact",
                    name: "contact",
                    component: FeedbackForm,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "not-found",
                    name: "notFound",
                    component: NotFound,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "login",
                    name: "login",
                    component: LoginView,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                    props: true,
                },
                {
                    path: "oauth2",
                    name: "oauth2",
                    component: OAuth2Redirector,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                    props: true,
                },
                {
                    path: "register",
                    name: "register",
                    component: RegisterView,
                    meta: {
                        authenticated: false,
                        authorities: [],
                        requiredModule: "REGISTRATION",
                    },
                },
                {
                    path: "user-profile",
                    name: "userProfile",
                    component: UserProfileView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher, roles.commission, roles.viceDeanForScience, roles.institutionalLibrarian, roles.headOfLibrary, roles.promotionRegistryAdministrator],
                    },
                },
                {
                    path: "users",
                    name: "users",
                    component: UserListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "funding",
                    children: [
                        {
                            path: ":id",
                            name: "fundingLandingPage",
                            component: FundingLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                    ]
                },
                {
                    path: "funding-call",
                    name: "fundingCallsParent",
                    children: [
                        {
                            path: "",
                            name: "fundingCalls",
                            component: FundingCallListView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: ":id",
                            name: "fundingCallLandingPage",
                            component: FundingCallLandingView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: "submit-funding-call",
                            name: "submitFundingCall",
                            component: SubmitFundingCallView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                    ]
                },
                {
                    path: "funding-application",
                    children: [
                        {
                            path: ":id",
                            name: "fundingApplicationLandingPage",
                            component: FundingApplicationLandingView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                    ]
                },
                {
                    path: "funding-program",
                    name: "fundingProgramsParent",
                    children: [
                        {
                            path: "",
                            name: "fundingPrograms",
                            component: FundingProgramListView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: ":id",
                            name: "fundingProgramLandingPage",
                            component: FundingProgramLandingView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: "submit-funding-program",
                            name: "submitFundingProgram",
                            component: SubmitFundingProgramView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                    ]
                },
                {
                    path: "research-infrastructure",
                    name: "researchInfrastructuresParent",
                    children: [
                        {
                            path: "",
                            name: "researchInfrastructures",
                            component: ResearchInfrastructureListView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: ":id",
                            name: "researchInfrastructureLandingPage",
                            component: ResearchInfrastructureLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                    ]
                },
                {
                    path: "project",
                    name: "projectsParent",
                    children: [
                        {
                            path: "",
                            name: "projects",
                            component: ProjectListView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: ":id",
                            name: "projectLandingPage",
                            component: ProjectLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: "submit-project",
                            name: "submitProject",
                            component: SubmitProjectView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                            },
                        },
                    ]
                },
                {
                    path: "events",
                    name: "eventsParent",
                    children: [
                        {
                            path: "",
                            name: "events",
                            component: EventListView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.commission],
                            },
                        },
                        {
                            path: "conference/:id",
                            name: "conferenceLandingPage",
                            component: ConferenceLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: "exhibition/:id",
                            name: "exhibitionLandingPage",
                            component: ExhibitionLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: "course/:id",
                            name: "courseLandingPage",
                            component: CourseLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: "other-event/:id",
                            name: "otherEventLandingPage",
                            component: OtherEventLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: 'proceedings-comparator/:leftId/:rightId',
                            name: "eventProceedingsComparator",
                            component: EventProceedingsComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: 'conference/metadata-comparator/:leftId/:rightId',
                            name: "conferenceMetadataComparator",
                            component: EventMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: 'exhibition/metadata-comparator/:leftId/:rightId',
                            name: "exhibitionMetadataComparator",
                            component: ExhibitionMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: 'course/metadata-comparator/:leftId/:rightId',
                            name: "courseMetadataComparator",
                            component: CourseMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: 'other-event/metadata-comparator/:leftId/:rightId',
                            name: "otherEventMetadataComparator",
                            component: OtherEventMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                    ]
                },
                {
                    path: "submit-conference",
                    name: "submitConference",
                    component: SubmitConferenceView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                    },
                },
                {
                    path: "submit-exhibition",
                    name: "submitExhibition",
                    component: SubmitExhibitionView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                    },
                },
                {
                    path: "submit-course",
                    name: "submitCourse",
                    component: SubmitCourseView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                    },
                },
                {
                    path: "submit-other-event",
                    name: "submitOtherEvent",
                    component: SubmitOtherEventView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                    },
                },
                {
                    path: "submit-publisher",
                    name: "submitPublisher",
                    component: SubmitPublisherView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                    },
                },
                {
                    path: "submit-person",
                    name: "submitPerson",
                    component: SubmitPersonView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor],
                    },
                },
                {
                    path: "submit-organisation-unit",
                    name: "submitOrganisationUnit",
                    component: SubmitOrganisationUnitView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "book-series",
                    name: "bookSeriesParent",
                    children: [
                        {
                            path: "",
                            name: "bookSeries",
                            component: BookSeriesListView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: ":id",
                            name: "bookSeriesLandingPage",
                            component: BookSeriesLandingView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.researcher, roles.institutionalEditor, roles.viceDeanForScience, roles.institutionalLibrarian, roles.headOfLibrary, roles.promotionRegistryAdministrator],
                            },
                        },
                        {
                            path: 'publications-comparator/:leftId/:rightId',
                            name: "bookSeriesPublicationsComparator",
                            component: BookSeriesPublicationsComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: 'metadata-comparator/:leftId/:rightId',
                            name: "bookSeriesMetadataComparator",
                            component: BookSeriesMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                    ]
                },
                {
                    path: "submit-book-series",
                    name: "submitBookSeries",
                    component: SubmitBookSeriesView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "journals",
                    name: "journalsParent",
                    children: [
                        {
                            path: "",
                            name: "journals",
                            component: JournalListView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.commission],
                            },
                        },
                        {
                            path: ":id",
                            name: "journalLandingPage",
                            component: JournalLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: 'publications-comparator/:leftId/:rightId',
                            name: "journalPublicationsComparator",
                            component: JournalPublicationsComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: 'metadata-comparator/:leftId/:rightId',
                            name: "journalMetadataComparator",
                            component: JournalMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                    ]
                },
                {
                    path: "submit-journal",
                    name: "submitJournal",
                    component: SubmitJournalView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                    },
                },
                {
                    path: "publishers",
                    name: "publishersParent",
                    children: [
                        {
                            path: "",
                            name: "publishers",
                            component: PublisherListView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: ":id",
                            name: "publisherLandingPage",
                            component: PublisherLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: 'publications-comparator/:leftId/:rightId',
                            name: "publisherPublicationsComparator",
                            component: PublisherPublicationsComparator,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: 'metadata-comparator/:leftId/:rightId',
                            name: "publisherMetadataComparator",
                            component: PublisherMetadataComparator,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                    ]
                },
                {
                    path: "prizes",
                    name: "prizes",
                    component: PrizeListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.commission],
                    },
                },
                {
                    path: "persons",
                    name: "personsParent",                  
                    children: [
                        {
                            path: "",
                            name: "persons",
                            component: PersonListView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: "new/:id",
                            name: "researcherLandingPageOld",
                            component: NewResearcherLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: ":id",
                            name: "researcherLandingPage",
                            component: ResearcherLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: 'publications-comparator/:leftId/:rightId',
                            name: "personPublicationsComparator",
                            component: PersonPublicationsComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.institutionalEditor],
                            },
                        },
                        {
                            path: 'metadata-comparator/:leftId/:rightId',
                            name: "personMetadataComparator",
                            component: PersonMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.institutionalEditor],
                            },
                        },
                    ]
                },
                {
                    path: "organisation-units",
                    name: "organisationUnitsParent",
                    children: [
                        {
                            path: "",
                            name: "organisationUnits",
                            component: OrganisationUnitListView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: ":id",
                            name: "organisationUnitLandingPage",
                            component: OrgUnitLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: 'employments-comparator/:leftId/:rightId',
                            name: "organisationUnitEmploymentsComparator",
                            component: OrganisationUnitEmployeeComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.institutionalEditor],
                            },
                        },
                        {
                            path: 'metadata-comparator/:leftId/:rightId',
                            name: "organisationUnitMetadataComparator",
                            component: OrganisationUnitMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.institutionalEditor],
                            },
                        },
                    ]
                },
                {
                    path: "scientific-results",
                    name: "scientificResultsParent",
                    children: [
                        {
                            path: "",
                            name: "scientificResults",
                            component: ScientificResultsView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: "author-reprints",
                            name: "authorReprints",
                            component: AuthorReprintPublicationsView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: "validation",
                            name: "publicationsValidation",
                            component: PublicationsValidationView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.institutionalEditor],
                            },
                        },
                        {
                            path: "journal-publication",
                            children: [
                                {
                                    path: ":id",
                                    name: "journalPublicationLandingPage",
                                    component: JournalPublicationLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-journal-publication",
                                    name: "submitJournalPublication",
                                    component: SubmitJournalPublicationView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "journalPublicationMetadataComparator",
                                    component: JournalPublicationMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        },
                        {
                            path: "proceedings-publication",
                            children: [
                                {
                                    path: ":id",
                                    name: "proceedingsPublicationLandingPage",
                                    component: ProceedingsPublicationsLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-proceedings-publication",
                                    name: "submitProceedingsPublication",
                                    component: SubmitProceedingsPublicationView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "proceedingsPublicationMetadataComparator",
                                    component: ProceedingsPublicationComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        },
                        {
                            path: "intangible-product",
                            children: [
                                {
                                    path: ":id",
                                    name: "intangibleProductLandingPage",
                                    component: IntangibleProductLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-intangible-product",
                                    name: "submitIntangibleProduct",
                                    component: SubmitIntangibleProductView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "intangibleProductMetadataComparator",
                                    component: IntangibleProductMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        },
                        {
                            path: "material-product",
                            children: [
                                {
                                    path: ":id",
                                    name: "materialProductLandingPage",
                                    component: MaterialProductLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-material-product",
                                    name: "submitMaterialProduct",
                                    component: SubmitMaterialProductView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "materialProductMetadataComparator",
                                    component: MaterialProductMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        },
                        {
                            path: "genetic-material",
                            children: [
                                {
                                    path: ":id",
                                    name: "geneticMaterialLandingPage",
                                    component: GeneticMaterialLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-genetic-material",
                                    name: "submitGeneticMaterial",
                                    component: SubmitGeneticMaterialView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "geneticMaterialMetadataComparator",
                                    component: GeneticMaterialMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        },
                        {
                            path: "intellectual-property",
                            children: [
                                {
                                    path: ":id",
                                    name: "intellectualPropertyLandingPage",
                                    component: IntellectualPropertyLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-intellectual-property",
                                    name: "submitIntellectualProperty",
                                    component: SubmitIntellectualPropertyView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "intellectualPropertyMetadataComparator",
                                    component: IntellectualPropertyMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        },
                        {
                            path: "monograph",
                            children: [
                                {
                                    path: ":id",
                                    name: "monographLandingPage",
                                    component: MonographLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-monograph",
                                    name: "submitMonograph",
                                    component: SubmitMonographView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "monographMetadataComparator",
                                    component: MonographMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                                {
                                    path: 'publications-comparator/:leftId/:rightId',
                                    name: "monographPublicationsComparator",
                                    component: MonographPublicationsComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin],
                                    },
                                },
                            ]
                        },
                        {
                            path: "monograph-publication",
                            children: [
                                {
                                    path: ":id",
                                    name: "monographPublicationLandingPage",
                                    component: MonographPublicationLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-monograph-publication",
                                    name: "submitMonographPublication",
                                    component: SubmitMonographPublicationView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "monographPublicationMetadataComparator",
                                    component: MonographPublicationMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        },
                        {
                            path: "thesis",
                            children: [
                                {
                                    path: ":id",
                                    name: "thesisLandingPage",
                                    component: ThesisLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-thesis",
                                    name: "submitThesis",
                                    component: SubmitThesisView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [
                                            roles.admin, roles.institutionalEditor,
                                            roles.headOfLibrary, roles.researcher,
                                            roles.institutionalLibrarian
                                        ],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "thesisMetadataComparator",
                                    component: ThesisMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        },
                        {
                            path: "performance-related-output",
                            children: [
                                {
                                    path: ":id",
                                    name: "performanceRelatedOutputLandingPage",
                                    component: PerformanceRelatedOutputLandingView,
                                    meta: {
                                        authenticated: false,
                                        authorities: [],
                                    },
                                },
                                {
                                    path: "submit-performance-related-output",
                                    name: "submitPerformanceRelatedOutput",
                                    component: SubmitPerformanceRelatedOutputView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                                    },
                                },
                                {
                                    path: 'metadata-comparator/:leftId/:rightId',
                                    name: "performanceRelatedOutputMetadataComparator",
                                    component: PerformanceRelatedOutputMetadataComparatorView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.institutionalEditor],
                                    },
                                },
                            ]
                        }
                    ]
                    
                },
                {
                    path: "proceedings",         
                    children: [
                        {
                            path: ":id",
                            name: "proceedingsLandingPage",
                            component: ProceedingsLandingView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                        {
                            path: "submit-proceedings",
                            name: "submitProceedings",
                            component: SubmitProceedingsView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.institutionalEditor, roles.researcher],
                            },
                        },
                        {
                            path: 'publications-comparator/:leftId/:rightId',
                            name: "proceedingsPublicationsComparator",
                            component: ProceedingsPublicationsComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: 'metadata-comparator/:leftId/:rightId',
                            name: "proceedingsMetadataComparator",
                            component: ProceedingsMetadataComparatorView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                    ]
                },
                {
                    path: "advanced-search",
                    name: "advancedSearch",
                    component: AdvancedSearchView,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "activate-account/:activationToken",
                    name: "activateAccount",
                    component: AccountActivationView,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "update-email/:confirmationToken",
                    name: "emailChangeConfirmation",
                    component: EmailUpdateConfirmationView,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "importer",
                    name: "importer",
                    component: HarvesterView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.researcher, roles.admin, roles.institutionalEditor],
                    },
                },
                {
                    path: "loader",
                    name: "loader",
                    component: LoaderView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.researcher, roles.admin, roles.institutionalEditor],
                    },
                },
                {
                    path: "loader/ignored",
                    name: "ignoredImports",
                    component: IgnoredImportsView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "reset-password/:resetToken",
                    name: "resetPassword",
                    component: ResetPasswordView,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: 'contact',
                    component: ExternalRedirect,
                    props: {
                      url: 'http://dosird.uns.ac.rs/contact',
                    },
                },
                {
                    path: "notifications",
                    name: "notifications",
                    component: NotificationsView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.researcher, roles.institutionalEditor, roles.admin, roles.viceDeanForScience, roles.institutionalLibrarian, roles.headOfLibrary, roles.commission, roles.promotionRegistryAdministrator],
                    },
                },
                {
                    path: "deduplication",
                    name: "deduplication",
                    component: DeduplicationView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "countries",
                    name: "countries",
                    component: CountryListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "currencies",
                    name: "currencies",
                    component: CurrencyListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "language-tags",
                    name: "languageTags",
                    component: LanguageTagListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "research-areas",
                    name: "researchAreas",
                    component: ResearchAreaListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "research-infrastructure-types",
                    name: "researchInfrastructureTypes",
                    component: ResearchInfrastructureTypeListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "submit-research-infrastructure",
                    name: "submitResearchInfrastructure",
                    component: SubmitResearchInfrastructureView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "employment-positions",
                    name: "employmentPositions",
                    component: EmploymentPositionListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "identifiers",
                    name: "identifiers",
                    component: IdentifiersListView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "document-claim",
                    name: "documentClaim",
                    component: DocumentClaimerView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.researcher],
                    },
                },
                {
                    path: "scheduled-tasks",
                    name: "scheduledTasks",
                    component: ScheduledTasksView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "branding",
                    name: "branding",
                    component: BrandingInformationView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "mass-institution-assignment",
                    name: "massInstitutionAssignment",
                    component: MassInstitutionAssignmentView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.researcher],
                    },
                },
                {
                    path: "api-key-management",
                    name: "apiKeyManagement",
                    component: ApiKeysManagementView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "cris-context-information",
                    name: "crisContextInformation",
                    component: CrisContextInformationView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "assessment",
                    meta: {
                        requiredModule: "ASSESSMENT"
                    },
                    children: [
                        {
                            path: "indicators",
                            name: "indicators",
                            component: IndicatorsListView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: "classifications",
                            name: "classifications",
                            component: AssessmentClassificationsListView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin],
                            },
                        },
                        {
                            path: "assessment-rulebooks",
                            name: "assessmentRulebooksParent",
                            children: [
                                {
                                    path: "",
                                    name: "assessmentRulebooks",
                                    component: AssessmentRulebooksView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin],
                                    },
                                },
                                {
                                    path: ":id",
                                    name: "assessmentRulebookLandingPage",
                                    component: AssessmentRulebookLandingView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin],
                                    },
                                },
                            ]
                        },
                        {
                            path: "commissions",
                            name: "commissionsParent",
                            children: [
                                {
                                    path: "",
                                    name: "commissions",
                                    component: CommissionsView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin],
                                    },
                                },
                                {
                                    path: ":id",
                                    name: "commissionLandingPage",
                                    component: CommissionLandingView,
                                    meta: {
                                        authenticated: true,
                                        authorities: [roles.admin, roles.commission],
                                    },
                                },
                            ]
                        },
                        {
                            path: "reporting",
                            name: "reporting",
                            component: ReportsView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.viceDeanForScience],
                            },
                        },
                        {
                            path: "m-service",
                            name: "mService",
                            component: MServiceView,
                            meta: {
                                authenticated: false,
                                authorities: [],
                            },
                        },
                    ]
                },
                {
                    path: "thesis-library-reporting",
                    name: "thesisLibraryReporting",
                    component: ThesisLibraryReportView,
                    meta: {
                        requiredModule: "DIGITAL_LIBRARY",
                        authenticated: true,
                        authorities: [roles.headOfLibrary, roles.admin],
                    },
                },
                {
                    path: "thesis-library-search",
                    name: "thesisLibrarySearch",
                    component: ThesisLibrarySearchView,
                    meta: {
                        requiredModule: "DIGITAL_LIBRARY",
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "thesis-library-backup",
                    name: "thesisLibraryBackup",
                    component: ThesisLibraryBackupView,
                    meta: {
                        requiredModule: "DIGITAL_LIBRARY",
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalLibrarian, roles.headOfLibrary],
                    },
                },
                {
                    path: "thesis-library/public-dissertations",
                    name: "publicDissertationsReport",
                    component: PublicReviewDissertationsView,
                    meta: {
                        requiredModule: "DIGITAL_LIBRARY",
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "document-backup",
                    name: "documentBackup",
                    component: DocumentBackupView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor],
                    },
                },
                {
                    path: "promotions",
                    name: "promotions",
                    component: PromotionListView,
                    meta: {
                        requiredModule: "DIGITAL_LIBRARY",
                        authenticated: true,
                        authorities: [roles.admin, roles.promotionRegistryAdministrator, roles.institutionalLibrarian, roles.headOfLibrary],
                    },
                },
                {
                    path: "cancel-attendance/:attendanceIdentifier",
                    name: "cancelAttendance",
                    component: CancelAttendanceView,
                    meta: {
                        authenticated: false,
                        authorities: [],
                    },
                },
                {
                    path: "registry-book",
                    name: "registryBookListParent",
                    meta: {
                        requiredModule: "DIGITAL_LIBRARY"
                    },
                    children: [
                        {
                            path: "",
                            name: "registryBookList",
                            component: RegistryBookView,
                            meta: {
                                authenticated: true,
                                authorities: [roles.admin, roles.promotionRegistryAdministrator, roles.institutionalLibrarian, roles.headOfLibrary],
                            },
                        },
                        {
                            path: ":id",
                            name: "registryBookLandingPage",
                            component: RegistryBookEntryLanding,
                            meta: {
                                authenticated: false,
                                authorities: [roles.admin, roles.promotionRegistryAdministrator, roles.institutionalLibrarian],
                            },
                        },
                    ]
                },
                {
                    path: "health-check",
                    name: "healthCheck",
                    component: HealthStatus,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "repository-analytics",
                    name: "repositoryAnalytics",
                    component: RepositoryAnalyticsView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.viceDeanForScience],
                    },
                },
                {
                    path: "issue-explorer",
                    name: "issueExplorer",
                    component: IssueExplorerView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.viceDeanForScience],
                    },
                },
                {
                    path: "policy-explorer",
                    name: "policyExplorer",
                    component: PolicyExplorerView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin, roles.institutionalEditor, roles.viceDeanForScience],
                    },
                },
                {
                    path: "policy-management",
                    name: "policyManagement",
                    component: PolicyManagementView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "data-quality-fixators",
                    name: "dataQualityFixators",
                    component: DataQualityFixatorView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                },
                {
                    path: "migration-control-panel",
                    name: "migrationControlPanel",
                    component: MigrationControlPanelView,
                    meta: {
                        authenticated: true,
                        authorities: [roles.admin],
                    },
                }
            ]
        },
    ],
});

export default router;
