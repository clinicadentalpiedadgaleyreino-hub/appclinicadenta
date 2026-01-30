
export enum TreatmentStatus {
  OFERTADO = 'OFERTADO',
  ACEPTADO = 'ACEPTADO',
  REALIZADO = 'REALIZADO',
  COBRADO = 'COBRADO',
  FACTURADO = 'FACTURADO'
}

export enum PayerType {
  PATIENT = 'PATIENT',
  INSURANCE = 'INSURANCE'
}

export enum PaymentMethod {
  TARJETA = 'TARJETA',
  EFECTIVO = 'EFECTIVO',
  TRANSFERENCIA = 'TRANSFERENCIA'
}

export interface FiscalData {
  companyName: string;
  cif: string;
  address: string;
  postalCode: string;
  city: string;
  email: string;
  phone: string;
  logo?: string;
}

export interface Client {
  id: string;
  name: string;
  cif: string;
  address: string;
  postalCode: string;
  city: string;
  email: string;
}

export interface InsuranceProvider {
  id: string;
  name: string;
}

export interface Anamnesis {
  alergias: string;
  enfermedadCardiaca: boolean;
  diabetes: boolean;
  problemasCoagulacion: boolean;
  hipertension: boolean;
  medicacionActual: string;
  fumador: boolean;
  embarazada: boolean;
  cirugiasPrevias: string;
  observacionesMedicas: string;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  dni: string;
  email: string;
  phone: string;
  phoneSecondary?: string;
  insuranceId?: string;
  anamnesis: Anamnesis;
}

export interface PatientDocument {
  id: string;
  patientId: string;
  title: string;
  type: 'PRESUPUESTO' | 'CONSENTIMIENTO' | 'OTROS';
  createdAt: string;
  content: any;
}

export interface SpecialCommission {
  catalogItemId: string;
  value: number;
  isFixedPrice: boolean;
}

export interface Dentist {
  id: string;
  name: string;
  specialty: string;
  standardCommissionPct: number;
  specialCommissions: SpecialCommission[];
  workingHours: { start: string; end: string };
}

export interface InsuranceConfig {
  price: number;
  payer: PayerType;
}

export interface TreatmentCatalogItem {
  id: string;
  name: string;
  standardPrice: number;
  insuranceConfigs: Record<string, InsuranceConfig>;
  defaultPayer: PayerType;
  estimatedMinutes: number;
}

export interface PatientTreatment {
  id: string;
  patientId: string;
  dentistId: string;
  catalogItemId: string;
  description: string;
  price: number;
  payer: PayerType;
  status: TreatmentStatus;
  paymentMethod?: PaymentMethod;
  commissionAmount?: number;
  invoiceId?: string;
  invoiceNumber?: number;
  notes?: string;
  createdAt: string; // Registra la creación
  offeredAt?: string;
  acceptedAt?: string;
  performedAt?: string;
  paidAt?: string;
  invoicedAt?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  dentistId: string;
  startTime: string;
  endTime: string;
  status: string;
  notes?: string;
}

export interface ManualInvoice {
  id: string;
  invoiceNumber: number;
  clientId: string;
  date: string;
  concept: string;
  baseAmount: number;
  vatPct: number;
  irpfPct: number;
  total: number;
}
