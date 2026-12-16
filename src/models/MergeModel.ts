import type { BookSeries } from "./BookSeriesModel";
import type { Conference, Course, Exhibition, OtherEvent } from "./EventModel";
import type { Journal } from "./JournalModel";
import type { OrganisationUnitRequest } from "./OrganisationUnitModel";
import type { PersonalInfo } from "./PersonModel";
import type { Proceedings } from "./ProceedingsModel";
import type { GeneticMaterial, JournalPublication, MaterialProduct, Monograph, MonographPublication, IntellectualProperty, ProceedingsPublication, IntangibleProduct, Thesis, PerformanceRelatedOutput } from "./PublicationModel";
import type { Publisher } from "./PublisherModel";


export interface MergedDocuments {

    leftProofs: number[];

    rightProofs: number[];

    leftFileItems: number[];

    rightFileItems: number[];
}

export interface MergedPersons {
    leftPerson: PersonalInfo;
    rightPerson: PersonalInfo;
}

export interface MergedOrganisationUnits {
    leftOrganisationUnit: OrganisationUnitRequest;
    rightOrganisationUnit: OrganisationUnitRequest;
}

export interface MergedConferences {
    leftConference: Conference;
    rightConference: Conference;
}

export interface MergedExhibitions {
    leftExhibition: Exhibition;
    rightExhibition: Exhibition;
}

export interface MergedCourses {
    leftCourse: Course;
    rightCourse: Course;
}

export interface MergedOtherEvents {
    leftOtherEvent: OtherEvent;
    rightOtherEvent: OtherEvent;
}

export interface MergedJournals {
    leftJournal: Journal;
    rightJournal: Journal;
}

export interface MergedBookSeries {
    leftBookSeries: BookSeries;
    rightBookSeries: BookSeries;
}

export interface MergedProceedings extends MergedDocuments {
    leftProceedings: Proceedings;
    rightProceedings: Proceedings;
}

export interface MergedIntangibleProduct extends MergedDocuments {
    leftIntangibleProduct: IntangibleProduct;
    rightIntangibleProduct: IntangibleProduct;
}

export interface MergedMaterialProduct extends MergedDocuments {
    leftMaterialProduct: MaterialProduct;
    rightMaterialProduct: MaterialProduct;
}

export interface MergedGeneticMaterial extends MergedDocuments {
    leftGeneticMaterial: GeneticMaterial;
    rightGeneticMaterial: GeneticMaterial;
}

export interface MergedIntellectualProperties extends MergedDocuments {
    leftIntellectualProperty: IntellectualProperty;
    rightIntellectualProperty: IntellectualProperty;
}

export interface MergedProceedingsPublications extends MergedDocuments {
    leftProceedingsPublication: ProceedingsPublication;
    rightProceedingsPublication: ProceedingsPublication;
}

export interface MergedTheses extends MergedDocuments {
    leftThesis: Thesis;
    rightThesis: Thesis;
}

export interface MergedJournalPublications extends MergedDocuments {
    leftJournalPublication: JournalPublication;
    rightJournalPublication: JournalPublication;
}

export interface MergedMonographs extends MergedDocuments {
    leftMonograph: Monograph;
    rightMonograph: Monograph;
}

export interface MergedMonographPublications extends MergedDocuments {
    leftMonographPublication: MonographPublication;
    rightMonographPublication: MonographPublication;
}

export interface MergedPerformanceRelatedOutputs extends MergedDocuments {
    leftPerformanceRelatedOutput: PerformanceRelatedOutput;
    rightPerformanceRelatedOutput: PerformanceRelatedOutput;
}

export interface MergedPublishers {
    leftPublisher: Publisher;
    rightPublisher: Publisher;
}

export enum ComparisonSide {
    LEFT = "LEFT",
    RIGHT = "RIGHT"
}

export enum EntityType {
    PUBLICATION = "PUBLICATION",
    JOURNAL = "JOURNAL",
    EVENT = "EVENT",
    PERSON = "PERSON",
    BOOK_SERIES = "BOOK_SERIES",
    ORGANISATION_UNIT = "ORGANISATION_UNIT",
    PUBLISHER = "PUBLISHER",
    USER_ACCOUNT = "USER_ACCOUNT",
    CONFERENCE = "CONFERENCE",
    EXHIBITION = "EXHIBITION",
    COURSE = "COURSE",
    OTHER_EVENT = "OTHER_EVENT",
    ASSESSMENT_POINTS = "ASSESSMENT_POINTS",
    FUNDING_PROGRAM = "FUNDING_PROGRAM",
    FUNDING_CALL = "FUNDING_CALL",
    PROJECT = "PROJECT",
    FUNDING_APPLICATION = "FUNDING_APPLICATION",
    FUNDING = "FUNDING",
    QUALITY_ASSESSMENT = "QUALITY_ASSESSMENT",
    RESEARCH_INFRASTRUCTURE = "RESEARCH_INFRASTRUCTURE"
}
