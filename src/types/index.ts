export type UserRole = 'patient' | 'doctor' | 'admin';

export type UserStatus = 'active' | 'suspended' | 'pending';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type MessagePriority = 'low' | 'medium' | 'high' | 'urgent';

export type MessageStatus = 'pending' | 'read' | 'responded';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  lastLogin?: Date;
  emailVerified: boolean;
}

export interface Patient {
  id: string;
  userId: string;
  fullName: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  emergencyContact: {
    name: string;
    phone: string;
  };
  bloodGroup: string;
  medicalHistory?: string;
  allergies?: string[];
  currentMedications?: string[];
  insuranceInfo?: string;
  profilePhotoUrl?: string;
}

export interface Doctor {
  id: string;
  userId: string;
  fullName: string;
  licenseNumber: string;
  specialization: string;
  qualifications: string[];
  experienceYears: number;
  phone: string;
  bio?: string;
  consultationFee: number;
  profilePhotoUrl?: string;
  rating: number;
  totalPatientsTreated: number;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentDate: Date;
  appointmentTime: string;
  status: AppointmentStatus;
  reason: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  patientId: string;
  doctorId?: string;
  subject: string;
  description: string;
  priority: MessagePriority;
  status: MessageStatus;
  attachments?: string[];
  createdAt: Date;
  responseText?: string;
  respondedAt?: Date;
}

export interface DashboardStats {
  totalAppointments: number;
  completedAppointments: number;
  pendingMessages: number;
  rating?: number;
  revenue?: number;
  totalPatients?: number;
}
