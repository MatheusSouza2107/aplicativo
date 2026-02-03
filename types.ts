
export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
}

export interface Package {
  id: string;
  name: string;
  serviceIds: string[];
  price: number;
}

export enum GoalType {
  VALUE = 'VALUE',
  QUANTITY = 'QUANTITY'
}

export interface Goal {
  type: GoalType;
  target: number;
}

export interface BarberGoals {
  weekly: Goal;
  monthly: Goal;
}

export type AppointmentStatus = 'confirmed' | 'completed' | 'missed' | 'canceled';

export type PaymentMethod = 'pix' | 'money' | 'card';
export type TransactionCategory = 'service' | 'expense' | 'purchase' | 'other';

export type PixKeyType = 'cpf' | 'phone' | 'email' | 'random';

export interface PixConfig {
  keyType: PixKeyType;
  key: string;
  holderName: string;
  bank: string;
}

export interface WorkingDay {
  active: boolean;
  open: string;
  close: string;
}

export interface MessageTemplate {
  id: string;
  title: string;
  content: string;
}

export interface BarberSettings {
  workingHours: {
    [key: string]: WorkingDay;
  };
  acceptedPaymentMethods: PaymentMethod[];
  messageTemplates: MessageTemplate[];
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  observations?: string;
}

export interface Appointment {
  id: string;
  clientId: string;
  serviceId: string;
  dateTime: string; // ISO string
  duration: number;
  price: number;
  status: AppointmentStatus;
  notes?: string;
  paymentMethod?: PaymentMethod;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  method: PaymentMethod;
  category: TransactionCategory;
  date: string;
  appointmentId?: string;
  quantity?: number;
  notes?: string;
}

export interface BarberProfile {
  name: string;
  shopName?: string;
  specialty?: string;
  whatsapp: string;
  city: string;
  photoUrl?: string;
  instagram: string;
  services: Service[];
  packages?: Package[];
  goals: BarberGoals;
  pixConfig?: PixConfig;
  settings?: BarberSettings;
  onboardingCompleted: boolean;
}

export interface User {
  email: string;
  profile?: BarberProfile;
  clients: Client[];
  appointments: Appointment[];
  transactions: Transaction[];
}
