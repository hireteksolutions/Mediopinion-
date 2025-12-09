import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { AppointmentCard } from '@/components/dashboard/AppointmentCard';
import { MessageCard } from '@/components/dashboard/MessageCard';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { usePatientDashboard } from '@/hooks/usePatientDashboard';
import { Calendar, MessageSquare, Clock, FileText, Plus, ArrowRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PatientDashboard() {
  const { user } = useAuth();
  const { appointments, messages, stats, isLoading } = usePatientDashboard();

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold">
              Welcome back, {user?.email?.split('@')[0]}
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's an overview of your health journey
            </p>
          </div>
          <Button variant="hero" asChild>
            <Link to="/patient/appointments/new">
              <Plus className="h-4 w-4 mr-2" />
              Book Appointment
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Upcoming Appointments"
            value={stats.upcomingAppointments}
            subtitle={stats.nextAppointmentDate ? `Next: ${stats.nextAppointmentDate}` : 'No upcoming'}
            icon={<Calendar className="h-6 w-6" />}
          />
          <StatCard
            title="Unread Messages"
            value={stats.unreadMessages}
            subtitle="From your doctors"
            icon={<MessageSquare className="h-6 w-6" />}
          />
          <StatCard
            title="Medical Records"
            value={stats.medicalRecords}
            subtitle="Documents stored"
            icon={<FileText className="h-6 w-6" />}
          />
          <StatCard
            title="Last Visit"
            value={stats.lastVisitDate || 'N/A'}
            subtitle={stats.lastVisitDoctor || 'No visits yet'}
            icon={<Clock className="h-6 w-6" />}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upcoming Appointments */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold">Upcoming Appointments</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/patient/appointments" className="text-primary">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : appointments.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No upcoming appointments</p>
                  <Button variant="link" asChild className="mt-2">
                    <Link to="/patient/appointments/new">Book your first appointment</Link>
                  </Button>
                </div>
              ) : (
                appointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    doctorName={appointment.doctorName}
                    specialty={appointment.specialty}
                    date={appointment.date}
                    time={appointment.time}
                    status={appointment.status}
                    type="patient"
                  />
                ))
              )}
            </div>
          </div>

          {/* Recent Messages */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold">Recent Messages</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/patient/messages" className="text-primary">
                  View all
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Link>
              </Button>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No messages yet</p>
                </div>
              ) : (
                messages.map((message) => (
                  <MessageCard key={message.id} {...message} />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card rounded-2xl border border-border p-6">
          <h2 className="text-lg font-display font-semibold mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/patient/doctors">
                <Calendar className="h-5 w-5 text-primary" />
                <span>Find a Doctor</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/patient/messages/new">
                <MessageSquare className="h-5 w-5 text-primary" />
                <span>Send Message</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/patient/records">
                <FileText className="h-5 w-5 text-primary" />
                <span>Medical Records</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
              <Link to="/patient/profile">
                <Clock className="h-5 w-5 text-primary" />
                <span>Update Profile</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
