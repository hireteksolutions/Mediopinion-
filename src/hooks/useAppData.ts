import { useState, useCallback } from 'react';
import { toast } from 'sonner';

// Mock data store
export interface PatientData {
  id: string;
  name: string;
  email: string;
  phone: string;
  registeredAt: string;
  status: 'active' | 'pending' | 'suspended';
  bloodGroup: string;
  lastVisit: string;
  totalAppointments: number;
}

export interface DoctorData {
  id: string;
  name: string;
  email: string;
  specialty: string;
  phone: string;
  licenseNumber: string;
  registeredAt: string;
  status: 'active' | 'pending' | 'suspended';
  rating: number;
  totalPatients: number;
  consultationFee: number;
}

export interface AppointmentData {
  id: string;
  patientName: string;
  patientId: string;
  doctorName: string;
  doctorId: string;
  specialty: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  reason: string;
  createdAt: string;
}

export interface MessageData {
  id: string;
  from: string;
  fromId: string;
  to: string;
  toId: string;
  subject: string;
  preview: string;
  fullMessage: string;
  time: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'read' | 'responded';
  hasAttachments: boolean;
  response?: string;
}

const initialPatients: PatientData[] = [
  { id: 'p1', name: 'John Smith', email: 'john@example.com', phone: '+1 234 567 8901', registeredAt: 'Dec 9, 2024', status: 'active', bloodGroup: 'O+', lastVisit: 'Dec 8, 2024', totalAppointments: 12 },
  { id: 'p2', name: 'Emily Brown', email: 'emily@example.com', phone: '+1 234 567 8902', registeredAt: 'Dec 8, 2024', status: 'active', bloodGroup: 'A+', lastVisit: 'Dec 5, 2024', totalAppointments: 8 },
  { id: 'p3', name: 'David Wilson', email: 'david@example.com', phone: '+1 234 567 8903', registeredAt: 'Dec 7, 2024', status: 'pending', bloodGroup: 'B+', lastVisit: 'Nov 28, 2024', totalAppointments: 3 },
  { id: 'p4', name: 'Sarah Davis', email: 'sarah@example.com', phone: '+1 234 567 8904', registeredAt: 'Dec 6, 2024', status: 'active', bloodGroup: 'AB+', lastVisit: 'Dec 1, 2024', totalAppointments: 15 },
  { id: 'p5', name: 'Michael Lee', email: 'michael@example.com', phone: '+1 234 567 8905', registeredAt: 'Dec 5, 2024', status: 'suspended', bloodGroup: 'O-', lastVisit: 'Nov 20, 2024', totalAppointments: 5 },
  { id: 'p6', name: 'Jennifer Taylor', email: 'jennifer@example.com', phone: '+1 234 567 8906', registeredAt: 'Dec 4, 2024', status: 'active', bloodGroup: 'A-', lastVisit: 'Dec 3, 2024', totalAppointments: 9 },
  { id: 'p7', name: 'Robert Johnson', email: 'robert@example.com', phone: '+1 234 567 8907', registeredAt: 'Dec 3, 2024', status: 'active', bloodGroup: 'B-', lastVisit: 'Dec 2, 2024', totalAppointments: 6 },
  { id: 'p8', name: 'Lisa Anderson', email: 'lisa@example.com', phone: '+1 234 567 8908', registeredAt: 'Dec 2, 2024', status: 'pending', bloodGroup: 'AB-', lastVisit: 'Nov 25, 2024', totalAppointments: 2 },
];

const initialDoctors: DoctorData[] = [
  { id: 'd1', name: 'Dr. Sarah Johnson', email: 'sarah.j@medicare.com', specialty: 'Cardiologist', phone: '+1 234 567 1001', licenseNumber: 'MD-12345', registeredAt: 'Jan 15, 2024', status: 'active', rating: 4.9, totalPatients: 248, consultationFee: 150 },
  { id: 'd2', name: 'Dr. Michael Chen', email: 'michael.c@medicare.com', specialty: 'General Practitioner', phone: '+1 234 567 1002', licenseNumber: 'MD-12346', registeredAt: 'Feb 20, 2024', status: 'active', rating: 4.8, totalPatients: 312, consultationFee: 100 },
  { id: 'd3', name: 'Dr. Emily Davis', email: 'emily.d@medicare.com', specialty: 'Dermatologist', phone: '+1 234 567 1003', licenseNumber: 'MD-12347', registeredAt: 'Mar 10, 2024', status: 'active', rating: 4.7, totalPatients: 186, consultationFee: 120 },
  { id: 'd4', name: 'Dr. James Wilson', email: 'james.w@medicare.com', specialty: 'Orthopedist', phone: '+1 234 567 1004', licenseNumber: 'MD-12348', registeredAt: 'Apr 5, 2024', status: 'active', rating: 4.9, totalPatients: 154, consultationFee: 175 },
  { id: 'd5', name: 'Dr. Amanda White', email: 'amanda.w@medicare.com', specialty: 'Pediatrician', phone: '+1 234 567 1005', licenseNumber: 'MD-12349', registeredAt: 'May 12, 2024', status: 'pending', rating: 0, totalPatients: 0, consultationFee: 90 },
  { id: 'd6', name: 'Dr. Robert Brown', email: 'robert.b@medicare.com', specialty: 'Neurologist', phone: '+1 234 567 1006', licenseNumber: 'MD-12350', registeredAt: 'Jun 8, 2024', status: 'active', rating: 4.6, totalPatients: 98, consultationFee: 200 },
  { id: 'd7', name: 'Dr. Jessica Miller', email: 'jessica.m@medicare.com', specialty: 'Psychiatrist', phone: '+1 234 567 1007', licenseNumber: 'MD-12351', registeredAt: 'Jul 22, 2024', status: 'pending', rating: 0, totalPatients: 0, consultationFee: 180 },
];

const initialAppointments: AppointmentData[] = [
  { id: 'a1', patientName: 'John Smith', patientId: 'p1', doctorName: 'Dr. Sarah Johnson', doctorId: 'd1', specialty: 'Cardiologist', date: 'Dec 15, 2024', time: '10:00 AM', status: 'confirmed', reason: 'Regular checkup', createdAt: 'Dec 9, 2024' },
  { id: 'a2', patientName: 'Emily Brown', patientId: 'p2', doctorName: 'Dr. Michael Chen', doctorId: 'd2', specialty: 'General Practitioner', date: 'Dec 15, 2024', time: '11:30 AM', status: 'confirmed', reason: 'Flu symptoms', createdAt: 'Dec 8, 2024' },
  { id: 'a3', patientName: 'David Wilson', patientId: 'p3', doctorName: 'Dr. Emily Davis', doctorId: 'd3', specialty: 'Dermatologist', date: 'Dec 16, 2024', time: '2:00 PM', status: 'pending', reason: 'Skin rash consultation', createdAt: 'Dec 7, 2024' },
  { id: 'a4', patientName: 'Sarah Davis', patientId: 'p4', doctorName: 'Dr. James Wilson', doctorId: 'd4', specialty: 'Orthopedist', date: 'Dec 17, 2024', time: '9:00 AM', status: 'confirmed', reason: 'Back pain follow-up', createdAt: 'Dec 6, 2024' },
  { id: 'a5', patientName: 'Jennifer Taylor', patientId: 'p6', doctorName: 'Dr. Sarah Johnson', doctorId: 'd1', specialty: 'Cardiologist', date: 'Dec 18, 2024', time: '3:00 PM', status: 'pending', reason: 'Heart palpitations', createdAt: 'Dec 5, 2024' },
  { id: 'a6', patientName: 'Robert Johnson', patientId: 'p7', doctorName: 'Dr. Robert Brown', doctorId: 'd6', specialty: 'Neurologist', date: 'Dec 19, 2024', time: '10:30 AM', status: 'confirmed', reason: 'Migraine consultation', createdAt: 'Dec 4, 2024' },
  { id: 'a7', patientName: 'John Smith', patientId: 'p1', doctorName: 'Dr. Michael Chen', doctorId: 'd2', specialty: 'General Practitioner', date: 'Dec 8, 2024', time: '2:00 PM', status: 'completed', reason: 'Annual physical', createdAt: 'Dec 1, 2024' },
  { id: 'a8', patientName: 'Emily Brown', patientId: 'p2', doctorName: 'Dr. Sarah Johnson', doctorId: 'd1', specialty: 'Cardiologist', date: 'Dec 5, 2024', time: '11:00 AM', status: 'completed', reason: 'Blood pressure check', createdAt: 'Nov 28, 2024' },
];

const initialMessages: MessageData[] = [
  { id: 'm1', from: 'John Smith', fromId: 'p1', to: 'Dr. Sarah Johnson', toId: 'd1', subject: 'Question about medication', preview: 'Hi Dr. Johnson, I have a question about the dosage of my new medication...', fullMessage: 'Hi Dr. Johnson, I have a question about the dosage of my new medication. Should I take it with food or on an empty stomach? Also, are there any side effects I should watch out for? Thank you.', time: '30m ago', priority: 'high', status: 'pending', hasAttachments: false },
  { id: 'm2', from: 'Emily Brown', fromId: 'p2', to: 'Dr. Michael Chen', toId: 'd2', subject: 'Test results inquiry', preview: 'I was wondering when my blood test results would be available...', fullMessage: 'I was wondering when my blood test results would be available. I had the test done last week and haven\'t received any updates. Could you please let me know?', time: '2h ago', priority: 'medium', status: 'pending', hasAttachments: true },
  { id: 'm3', from: 'Sarah Davis', fromId: 'p4', to: 'Dr. James Wilson', toId: 'd4', subject: 'Follow-up appointment', preview: 'Thank you for the treatment last week. I wanted to schedule a follow-up...', fullMessage: 'Thank you for the treatment last week. I wanted to schedule a follow-up appointment to discuss my progress. When would be a good time?', time: '1d ago', priority: 'low', status: 'read', hasAttachments: false },
  { id: 'm4', from: 'David Wilson', fromId: 'p3', to: 'Dr. Emily Davis', toId: 'd3', subject: 'Urgent: Allergic reaction', preview: 'I think I\'m having an allergic reaction to the cream you prescribed...', fullMessage: 'I think I\'m having an allergic reaction to the cream you prescribed. My skin is red and itchy. Should I stop using it immediately?', time: '3h ago', priority: 'urgent', status: 'pending', hasAttachments: true },
  { id: 'm5', from: 'Dr. Sarah Johnson', fromId: 'd1', to: 'John Smith', toId: 'p1', subject: 'Follow-up on your recent visit', preview: 'Thank you for coming in last week. I wanted to follow up on your test results...', fullMessage: 'Thank you for coming in last week. I wanted to follow up on your test results and discuss the next steps in your treatment plan. Please review the attached documents.', time: '5h ago', priority: 'medium', status: 'responded', hasAttachments: true, response: 'Thank you for the update, Dr. Johnson. I will review the documents and get back to you.' },
];

// Singleton-like state management
let patients = [...initialPatients];
let doctors = [...initialDoctors];
let appointments = [...initialAppointments];
let messages = [...initialMessages];

export function useAppData() {
  const [patientsState, setPatientsState] = useState<PatientData[]>(patients);
  const [doctorsState, setDoctorsState] = useState<DoctorData[]>(doctors);
  const [appointmentsState, setAppointmentsState] = useState<AppointmentData[]>(appointments);
  const [messagesState, setMessagesState] = useState<MessageData[]>(messages);

  // Patient operations
  const updatePatientStatus = useCallback((id: string, status: PatientData['status']) => {
    patients = patients.map(p => p.id === id ? { ...p, status } : p);
    setPatientsState([...patients]);
    toast.success(`Patient status updated to ${status}`);
  }, []);

  const deletePatient = useCallback((id: string) => {
    patients = patients.filter(p => p.id !== id);
    setPatientsState([...patients]);
    toast.success('Patient deleted successfully');
  }, []);

  // Doctor operations
  const updateDoctorStatus = useCallback((id: string, status: DoctorData['status']) => {
    doctors = doctors.map(d => d.id === id ? { ...d, status } : d);
    setDoctorsState([...doctors]);
    toast.success(`Doctor status updated to ${status}`);
  }, []);

  const approveDoctor = useCallback((id: string) => {
    doctors = doctors.map(d => d.id === id ? { ...d, status: 'active' as const } : d);
    setDoctorsState([...doctors]);
    toast.success('Doctor approved successfully');
  }, []);

  const deleteDoctor = useCallback((id: string) => {
    doctors = doctors.filter(d => d.id !== id);
    setDoctorsState([...doctors]);
    toast.success('Doctor deleted successfully');
  }, []);

  // Appointment operations
  const updateAppointmentStatus = useCallback((id: string, status: AppointmentData['status']) => {
    appointments = appointments.map(a => a.id === id ? { ...a, status } : a);
    setAppointmentsState([...appointments]);
    toast.success(`Appointment ${status}`);
  }, []);

  const cancelAppointment = useCallback((id: string) => {
    appointments = appointments.map(a => a.id === id ? { ...a, status: 'cancelled' as const } : a);
    setAppointmentsState([...appointments]);
    toast.success('Appointment cancelled');
  }, []);

  const createAppointment = useCallback((data: Omit<AppointmentData, 'id' | 'createdAt'>) => {
    const newAppointment: AppointmentData = {
      ...data,
      id: `a${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
    appointments = [newAppointment, ...appointments];
    setAppointmentsState([...appointments]);
    toast.success('Appointment booked successfully');
    return newAppointment;
  }, []);

  // Message operations
  const updateMessageStatus = useCallback((id: string, status: MessageData['status']) => {
    messages = messages.map(m => m.id === id ? { ...m, status } : m);
    setMessagesState([...messages]);
  }, []);

  const respondToMessage = useCallback((id: string, response: string) => {
    messages = messages.map(m => m.id === id ? { ...m, status: 'responded' as const, response } : m);
    setMessagesState([...messages]);
    toast.success('Response sent successfully');
  }, []);

  const createMessage = useCallback((data: Omit<MessageData, 'id' | 'time' | 'status'>) => {
    const newMessage: MessageData = {
      ...data,
      id: `m${Date.now()}`,
      time: 'Just now',
      status: 'pending',
    };
    messages = [newMessage, ...messages];
    setMessagesState([...messages]);
    toast.success('Message sent successfully');
    return newMessage;
  }, []);

  return {
    patients: patientsState,
    doctors: doctorsState,
    appointments: appointmentsState,
    messages: messagesState,
    updatePatientStatus,
    deletePatient,
    updateDoctorStatus,
    approveDoctor,
    deleteDoctor,
    updateAppointmentStatus,
    cancelAppointment,
    createAppointment,
    updateMessageStatus,
    respondToMessage,
    createMessage,
  };
}
