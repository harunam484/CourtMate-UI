// src/types/template.types.ts

export enum PracticeArea {
  CIVIL_LITIGATION = 'CIVIL_LITIGATION',
  CRIMINAL_LITIGATION = 'CRIMINAL_LITIGATION',
  CORPORATE_COMMERCIAL = 'CORPORATE_COMMERCIAL',
  FAMILY_LAW = 'FAMILY_LAW',
  PROPERTY_LAW = 'PROPERTY_LAW',
  LABOUR_EMPLOYMENT = 'LABOUR_EMPLOYMENT',
  INTELLECTUAL_PROPERTY = 'INTELLECTUAL_PROPERTY',
  CONSTITUTIONAL = 'CONSTITUTIONAL',
  TAX = 'TAX',
  GENERAL = 'GENERAL',
}

export enum CourtType {
  SUPREME_COURT = 'SUPREME_COURT',
  COURT_OF_APPEAL = 'COURT_OF_APPEAL',
  FEDERAL_HIGH_COURT = 'FEDERAL_HIGH_COURT',
  HIGH_COURT = 'HIGH_COURT',
  MAGISTRATE_COURT = 'MAGISTRATE_COURT',
  CUSTOMARY_COURT = 'CUSTOMARY_COURT',
  SHARIA_COURT = 'SHARIA_COURT',
  INDUSTRIAL_COURT = 'INDUSTRIAL_COURT',
  ELECTION_TRIBUNAL = 'ELECTION_TRIBUNAL',
  TAX_APPEAL_TRIBUNAL = 'TAX_APPEAL_TRIBUNAL',
  NOT_APPLICABLE = 'NOT_APPLICABLE',
}

export enum DocumentType {
  MOTION_EX_PARTE = 'MOTION_EX_PARTE',
  MOTION_ON_NOTICE = 'MOTION_ON_NOTICE',
  AFFIDAVIT = 'AFFIDAVIT',
  ORIGINATING_SUMMONS = 'ORIGINATING_SUMMONS',
  WRIT_OF_SUMMONS = 'WRIT_OF_SUMMONS',
  STATEMENT_OF_CLAIM = 'STATEMENT_OF_CLAIM',
  STATEMENT_OF_DEFENCE = 'STATEMENT_OF_DEFENCE',
  REPLY_TO_DEFENCE = 'REPLY_TO_DEFENCE',
  COUNTER_CLAIM = 'COUNTER_CLAIM',
  BAIL_APPLICATION = 'BAIL_APPLICATION',
  NOTICE_OF_APPEAL = 'NOTICE_OF_APPEAL',
  WRITTEN_ADDRESS = 'WRITTEN_ADDRESS',
  PETITION = 'PETITION',
  LEGAL_NOTICE = 'LEGAL_NOTICE',
  DEMAND_LETTER = 'DEMAND_LETTER',
  TENANCY_AGREEMENT = 'TENANCY_AGREEMENT',
  SALE_AGREEMENT = 'SALE_AGREEMENT',
  EMPLOYMENT_CONTRACT = 'EMPLOYMENT_CONTRACT',
  SERVICE_AGREEMENT = 'SERVICE_AGREEMENT',
  LOAN_AGREEMENT = 'LOAN_AGREEMENT',
  PARTNERSHIP_AGREEMENT = 'PARTNERSHIP_AGREEMENT',
  NDA = 'NDA',
  MOU = 'MOU',
  MEMORANDUM_OF_ASSOCIATION = 'MEMORANDUM_OF_ASSOCIATION',
  ARTICLES_OF_ASSOCIATION = 'ARTICLES_OF_ASSOCIATION',
  SHAREHOLDERS_AGREEMENT = 'SHAREHOLDERS_AGREEMENT',
  POWER_OF_ATTORNEY = 'POWER_OF_ATTORNEY',
  WILL = 'WILL',
  DEED_OF_ASSIGNMENT = 'DEED_OF_ASSIGNMENT',
}

export enum TemplateStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum AccessTier {
  FREE = 'FREE',
  PREMIUM = 'PREMIUM',
  PRO = 'PRO',
}

export enum FieldType {
  TEXT = 'TEXT',
  TEXTAREA = 'TEXTAREA',
  NUMBER = 'NUMBER',
  DATE = 'DATE',
  SELECT = 'SELECT',
  MULTI_SELECT = 'MULTI_SELECT',
  CHECKBOX = 'CHECKBOX',
  RADIO = 'RADIO',
  EMAIL = 'EMAIL',
  PHONE = 'PHONE',
  CURRENCY = 'CURRENCY',
  PARTY = 'PARTY',
  RELIEF = 'RELIEF',
  FACT = 'FACT',
}

export enum DocumentStatus {
  DRAFT = 'DRAFT',
  COMPLETED = 'COMPLETED',
  ARCHIVED = 'ARCHIVED',
}

export interface FieldOption {
  label: string;
  value: string;
}

export interface ConditionalLogic {
  fieldKey: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: any;
}

export interface TemplateField {
  id: string;
  fieldKey: string;
  label: string;
  placeholder?: string;
  helpText?: string;
  fieldType: FieldType;
  options?: FieldOption[];
  required: boolean;
  minLength?: number;
  maxLength?: number;
  validationRegex?: string;
  validationMessage?: string;
  defaultValue?: string;
  order: number;
  section?: string;
  conditionalLogic?: ConditionalLogic;
}

export interface Template {
  id: string;
  title: string;
  description?: string;
  documentType: DocumentType;
  practiceArea: PracticeArea;
  courtType: CourtType;
  status: TemplateStatus;
  accessTier: AccessTier;
  templateContent: string;
  version: number;
  tags: string[];
  usageCount: number;
  averageRating: number;
  ratingCount: number;
  previewText?: string;
  isSystemTemplate: boolean;
  fields: TemplateField[];
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedDocument {
  id: string;
  title: string;
  templateId: string;
  template: Template;
  userId: string;
  matterId?: string;
  matter?: Matter;
  formData: Record<string, any>;
  documentContent: string;
  docxUrl?: string;
  pdfUrl?: string;
  status: DocumentStatus;
  isEdited: boolean;
  lastEditedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateRating {
  id: string;
  userId: string;
  templateId: string;
  rating: number;
  review?: string;
  createdAt: string;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
  };
}

export interface Matter {
  id: string;
  title: string;
  matterNumber: string;
  description?: string;
  courtName?: string;
  suitNumber?: string;
  parties: string[];
  status: MatterStatus;
  commencementDate?: string;
  nextCourtDate?: string;
  userId: string;
  documents?: GeneratedDocument[];
  createdAt: string;
  updatedAt: string;
}

export enum MatterStatus {
  ACTIVE = 'ACTIVE',
  PENDING = 'PENDING',
  CLOSED = 'CLOSED',
  ARCHIVED = 'ARCHIVED',
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface QueryTemplateParams {
  search?: string;
  documentType?: DocumentType;
  practiceArea?: PracticeArea;
  courtType?: CourtType;
  status?: TemplateStatus;
  accessTier?: AccessTier;
  isSystemTemplate?: boolean;
  tags?: string[];
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'usageCount' | 'averageRating' | 'title';
  sortOrder?: 'ASC' | 'DESC';
}

export interface CreateTemplateDto {
  title: string;
  description?: string;
  documentType: DocumentType;
  practiceArea: PracticeArea;
  courtType: CourtType;
  status?: TemplateStatus;
  accessTier?: AccessTier;
  templateContent: string;
  tags?: string[];
  previewText?: string;
  isSystemTemplate?: boolean;
  fields: Omit<TemplateField, 'id'>[];
}

export interface UpdateTemplateDto extends Partial<CreateTemplateDto> {}

export interface GenerateDocumentDto {
  templateId: string;
  formData: Record<string, any>;
  documentTitle?: string;
  matterId?: string;
}

export interface RateTemplateDto {
  rating: number;
  review?: string;
}

export interface CreateMatterDto {
  title: string;
  description?: string;
  courtName?: string;
  suitNumber?: string;
  parties?: string[];
  status?: MatterStatus;
  commencementDate?: string;
  nextCourtDate?: string;
}

export interface UpdateMatterDto extends Partial<CreateMatterDto> {}

export interface MatterStats {
  total: number;
  active: number;
  pending: number;
  closed: number;
}