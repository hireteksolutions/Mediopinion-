import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Phone, Mail, Star, Award, Users, TrendingUp, MessageSquare, Video, CheckCircle } from 'lucide-react';

const DoctorProfilePage = () => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [appointmentType, setAppointmentType] = useState('in-person');
  const [reason, setReason] = useState('');

  // Sample doctor data
  const doctor = {
    name: "Dr. Sarah Johnson",
    specialization: "Cardiologist",
    qualification: "MBBS, MD (Cardiology)",
    experience: 12,
    rating: 4.5,
    totalReviews: 234,
    totalPatients: 1250,
    successRate: 95,
    responseTime: "2 hours",
    consultationFee: 50,
    languages: ["English", "Spanish", "Hindi"],
    profilePhoto: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop",
    about: "Dr. Sarah Johnson is a board-certified cardiologist with over 12 years of experience in treating cardiovascular diseases. She specializes in preventive cardiology, heart failure management, and interventional procedures. Dr. Johnson is known for her compassionate care and patient-centered approach.",
    education: [
      { degree: "MBBS", institution: "Harvard Medical School", year: "2008-2012" },
      { degree: "MD (Cardiology)", institution: "Johns Hopkins University", year: "2012-2015" },
      { degree: "Fellowship in Interventional Cardiology", institution: "Mayo Clinic", year: "2015-2017" }
    ],
    services: [
      { name: "General Consultation", price: 50 },
      { name: "ECG Test", price: 30 },
      { name: "Cardiac Stress Test", price: 100 },
      { name: "Follow-up Visit", price: 35 }
    ],
    workingHours: [
      { day: "Monday", hours: "9:00 AM - 5:00 PM", available: true },
      { day: "Tuesday", hours: "9:00 AM - 5:00 PM", available: true },
      { day: "Wednesday", hours: "9:00 AM - 1:00 PM", available: true },
      { day: "Thursday", hours: "9:00 AM - 5:00 PM", available: true },
      { day: "Friday", hours: "9:00 AM - 5:00 PM", available: true },
      { day: "Saturday", hours: "10:00 AM - 2:00 PM", available: true },
      { day: "Sunday", hours: "Closed", available: false }
    ],
    location: {
      clinic: "City Heart Hospital",
      address: "123 Medical Plaza, New York, NY 10001"
    }
  };

  // Available dates (next 7 days)
  const availableDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date;
  });

  // Time slots
  const timeSlots = {
    morning: ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM"],
    afternoon: ["2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM"],
    evening: ["5:00 PM", "5:30 PM"]
  };

  // Sample reviews
  const reviews = [
    {
      name: "John Doe",
      rating: 5,
      date: "2 days ago",
      comment: "Excellent doctor! Very patient and thorough with explanations. Highly recommend for heart issues."
    },
    {
      name: "Jane Smith",
      rating: 5,
      date: "1 week ago",
      comment: "Dr. Johnson saved my life. Professional, caring, and extremely knowledgeable."
    },
    {
      name: "Mike Wilson",
      rating: 4,
      date: "2 weeks ago",
      comment: "Great experience overall. Wait time was a bit long but worth it."
    }
  ];

  const handleBooking = () => {
    if (!selectedDate || !selectedTime) {
      alert('Please select both date and time');
      return;
    }
    alert(`Appointment booked!\nDoctor: ${doctor.name}\nDate: ${selectedDate.toLocaleDateString()}\nTime: ${selectedTime}\nType: ${appointmentType}`);
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={18}
        className={i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">Doctor Profile</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section - Doctor Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Doctor Header */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex flex-col md:flex-row gap-6">
                <img
                  src={doctor.profilePhoto}
                  alt={doctor.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-blue-100"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900">{doctor.name}</h1>
                      <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                        {doctor.specialization}
                      </span>
                    </div>
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                      ✓ Verified
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3">
                    {renderStars(doctor.rating)}
                    <span className="text-gray-700 font-semibold">{doctor.rating}</span>
                    <span className="text-gray-500">({doctor.totalReviews} reviews)</span>
                  </div>

                  <p className="text-gray-600 mt-2">{doctor.qualification}</p>
                  <p className="text-gray-600">{doctor.experience} years experience</p>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <Users className="mx-auto text-blue-600" size={24} />
                      <p className="text-sm text-gray-600 mt-1">Patients</p>
                      <p className="font-bold text-gray-900">{doctor.totalPatients}+</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <TrendingUp className="mx-auto text-green-600" size={24} />
                      <p className="text-sm text-gray-600 mt-1">Success Rate</p>
                      <p className="font-bold text-gray-900">{doctor.successRate}%</p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <Clock className="mx-auto text-purple-600" size={24} />
                      <p className="text-sm text-gray-600 mt-1">Response</p>
                      <p className="font-bold text-gray-900">{doctor.responseTime}</p>
                    </div>
                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                      <Award className="mx-auto text-orange-600" size={24} />
                      <p className="text-sm text-gray-600 mt-1">Experience</p>
                      <p className="font-bold text-gray-900">{doctor.experience} yrs</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* About */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About Dr. {doctor.name.split(' ')[1]}</h2>
              <p className="text-gray-700 leading-relaxed">{doctor.about}</p>
              <div className="mt-4">
                <p className="text-sm text-gray-600">
                  <strong>Languages:</strong> {doctor.languages.join(', ')}
                </p>
              </div>
            </div>

            {/* Education */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Education & Qualifications</h2>
              <div className="space-y-4">
                {doctor.education.map((edu, idx) => (
                  <div key={idx} className="flex gap-4 border-l-4 border-blue-500 pl-4">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                      <p className="text-gray-600">{edu.institution}</p>
                      <p className="text-sm text-gray-500">{edu.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Services */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Services & Pricing</h2>
              <div className="space-y-3">
                {doctor.services.map((service, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <span className="text-gray-800 flex items-center gap-2">
                      <CheckCircle size={18} className="text-green-500" />
                      {service.name}
                    </span>
                    <span className="font-bold text-blue-600">${service.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Working Hours */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Working Hours</h2>
              <div className="space-y-2">
                {doctor.workingHours.map((schedule, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-800">{schedule.day}</span>
                    <span className={`flex items-center gap-2 ${schedule.available ? 'text-green-600' : 'text-red-600'}`}>
                      {schedule.hours}
                      {schedule.available ? <CheckCircle size={18} /> : <span>✗</span>}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Location</h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="text-blue-600 mt-1" size={20} />
                  <div>
                    <p className="font-semibold text-gray-900">{doctor.location.clinic}</p>
                    <p className="text-gray-600">{doctor.location.address}</p>
                  </div>
                </div>
                <div className="h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500">Map View</p>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Patient Reviews</h2>
              
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      {renderStars(doctor.rating)}
                      <span className="text-2xl font-bold">{doctor.rating}</span>
                    </div>
                    <p className="text-gray-600 text-sm">Based on {doctor.totalReviews} reviews</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {reviews.map((review, idx) => (
                  <div key={idx} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">{review.name}</p>
                        <p className="text-sm text-gray-500">{review.date}</p>
                      </div>
                      <div className="flex">
                        {renderStars(review.rating)}
                      </div>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Section - Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 bg-white rounded-lg shadow-lg p-6 space-y-4">
              {/* Consultation Fee */}
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-gray-600">Consultation Fee</p>
                <p className="text-3xl font-bold text-blue-600">${doctor.consultationFee}</p>
                <p className="text-sm text-gray-500">30 minutes</p>
              </div>

              {/* Select Date */}
              <div>
                <label className="flex items-center gap-2 text-gray-800 font-semibold mb-3">
                  <Calendar size={20} />
                  Select Date
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {availableDates.map((date, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedDate(date)}
                      className={`p-3 rounded-lg border-2 text-sm transition ${
                        selectedDate?.toDateString() === date.toDateString()
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="font-semibold">{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                      <div className="text-xs">{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Time */}
              {selectedDate && (
                <div>
                  <label className="flex items-center gap-2 text-gray-800 font-semibold mb-3">
                    <Clock size={20} />
                    Select Time
                  </label>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-600 mb-2">Morning</p>
                      <div className="grid grid-cols-3 gap-2">
                        {timeSlots.morning.map((time, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedTime(time)}
                            className={`p-2 text-xs rounded border transition ${
                              selectedTime === time
                                ? 'border-blue-500 bg-blue-500 text-white'
                                : 'border-gray-200 hover:border-blue-300'
                            }`}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600 mb-2">Afternoon</p>
                      <div className="grid grid-cols-3 gap-2">
                        {timeSlots.afternoon.map((time, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedTime(time)}
                            className={`p-2 text-xs rounded border transition ${
                              selectedTime === time
                                ? 'border-blue-500 bg-blue-500 text-white'
                                : 'border-gray-200 hover:border-blue-300'
                            }`}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600 mb-2">Evening</p>
                      <div className="grid grid-cols-3 gap-2">
                        {timeSlots.evening.map((time, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedTime(time)}
                            className={`p-2 text-xs rounded border transition ${
                              selectedTime === time
                                ? 'border-blue-500 bg-blue-500 text-white'
                                : 'border-gray-200 hover:border-blue-300'
                            }`}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Appointment Type */}
              <div>
                <label className="text-gray-800 font-semibold mb-3 block">Appointment Type</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="type"
                      value="in-person"
                      checked={appointmentType === 'in-person'}
                      onChange={(e) => setAppointmentType(e.target.value)}
                      className="text-blue-600"
                    />
                    <MapPin size={18} />
                    <span>In-Person Visit</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="type"
                      value="video"
                      checked={appointmentType === 'video'}
                      onChange={(e) => setAppointmentType(e.target.value)}
                      className="text-blue-600"
                    />
                    <Video size={18} />
                    <span>Video Consultation</span>
                  </label>
                  <label className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="type"
                      value="phone"
                      checked={appointmentType === 'phone'}
                      onChange={(e) => setAppointmentType(e.target.value)}
                      className="text-blue-600"
                    />
                    <Phone size={18} />
                    <span>Phone Consultation</span>
                  </label>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="text-gray-800 font-semibold mb-2 block">Reason for Visit (Optional)</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Brief description..."
                  className="w-full p-3 border rounded-lg resize-none"
                  rows="3"
                  maxLength="500"
                />
                <p className="text-xs text-gray-500 mt-1">{reason.length}/500</p>
              </div>

              {/* Summary */}
              {selectedDate && selectedTime && (
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <h3 className="font-semibold text-gray-900">Booking Summary</h3>
                  <div className="text-sm space-y-1">
                    <p className="text-gray-600">Doctor: <span className="text-gray-900 font-medium">{doctor.name}</span></p>
                    <p className="text-gray-600">Date: <span className="text-gray-900 font-medium">{selectedDate.toLocaleDateString()}</span></p>
                    <p className="text-gray-600">Time: <span className="text-gray-900 font-medium">{selectedTime}</span></p>
                    <p className="text-gray-600">Type: <span className="text-gray-900 font-medium capitalize">{appointmentType.replace('-', ' ')}</span></p>
                    <p className="text-gray-600">Fee: <span className="text-blue-600 font-bold">${doctor.consultationFee}</span></p>
                  </div>
                </div>
              )}

              {/* Book Button */}
              <button
                onClick={handleBooking}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                BOOK APPOINTMENT
              </button>

              {/* Additional Actions */}
              <div className="space-y-2">
                <button className="w-full flex items-center justify-center gap-2 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                  <Phone size={18} />
                  Call Now
                </button>
                <button className="w-full flex items-center justify-center gap-2 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                  <MessageSquare size={18} />
                  Send Message
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="text-xs text-gray-600 space-y-1 pt-4 border-t">
                <p className="flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> Instant Confirmation</p>
                <p className="flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> Secure Payment</p>
                <p className="flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> Easy Rescheduling</p>
                <p className="flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> 100% Verified Doctor</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfilePage;