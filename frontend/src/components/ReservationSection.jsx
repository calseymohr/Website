import React, { useState } from 'react';
import { Calendar, Clock, Users, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const timeSlots = [
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
  '2:00 PM', '2:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM',
  '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM', '10:00 PM', '10:30 PM',
  '11:00 PM', '11:30 PM', '12:00 AM', '12:30 AM', '1:00 AM', '1:30 AM',
  '2:00 AM', '2:30 AM'
];

const partySizes = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'];

const ReservationSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    party_size: '',
    special_requests: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        party_size: parseInt(formData.party_size.replace('+', '')) || 1,
      };
      await axios.post(`${API}/reservations`, payload);
      setIsSuccess(true);
      toast.success('Reservation submitted successfully!');
      setFormData({
        name: '',
        email: '',
        phone: '',
        date: '',
        time: '',
        party_size: '',
        special_requests: '',
      });
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
      console.error('Error submitting reservation:', error);
      toast.error('Failed to submit reservation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="reservation"
      data-testid="reservation-section"
      className="section-padding bg-[#F9F9F8]"
    >
      <div className="container-custom">
        <div className="max-w-2xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12">
            <span className="text-sm uppercase tracking-[0.2em] text-[#666666] mb-4 block">
              Reservations
            </span>
            <h2
              data-testid="reservation-headline"
              className="font-heading text-3xl sm:text-4xl font-medium text-[#0F0F0F] mb-4"
            >
              Reserve Your Table
            </h2>
            <p className="text-[#666666]">
              Book ahead to secure your spot. Walk-ins are welcome based on availability.
            </p>
          </div>

          {/* Reservation Form */}
          {isSuccess ? (
            <div className="text-center p-12 bg-white border border-[#E5E5E5]" data-testid="reservation-success">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="font-heading text-2xl font-medium text-[#0F0F0F] mb-2">
                Reservation Confirmed!
              </h3>
              <p className="text-[#666666]">
                Thank you for your reservation. We'll send a confirmation to your email shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white p-8 border border-[#E5E5E5]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-[#0F0F0F]">Full Name</Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                    data-testid="reservation-name"
                    className="border-[#E5E5E5] focus:border-[#E63946] focus:ring-[#E63946]"
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[#0F0F0F]">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    required
                    data-testid="reservation-email"
                    className="border-[#E5E5E5] focus:border-[#E63946] focus:ring-[#E63946]"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-[#0F0F0F]">Phone Number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+63 XXX XXX XXXX"
                    required
                    data-testid="reservation-phone"
                    className="border-[#E5E5E5] focus:border-[#E63946] focus:ring-[#E63946]"
                  />
                </div>

                {/* Date */}
                <div className="space-y-2">
                  <Label htmlFor="date" className="text-[#0F0F0F]">Date</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666666]" />
                    <Input
                      id="date"
                      name="date"
                      type="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      data-testid="reservation-date"
                      className="pl-10 border-[#E5E5E5] focus:border-[#E63946] focus:ring-[#E63946]"
                    />
                  </div>
                </div>

                {/* Time */}
                <div className="space-y-2">
                  <Label htmlFor="time" className="text-[#0F0F0F]">Time</Label>
                  <Select value={formData.time} onValueChange={(value) => handleSelectChange('time', value)}>
                    <SelectTrigger data-testid="reservation-time" className="border-[#E5E5E5] focus:border-[#E63946] focus:ring-[#E63946]">
                      <Clock className="w-4 h-4 text-[#666666] mr-2" />
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Party Size */}
                <div className="space-y-2">
                  <Label htmlFor="party_size" className="text-[#0F0F0F]">Party Size</Label>
                  <Select value={formData.party_size} onValueChange={(value) => handleSelectChange('party_size', value)}>
                    <SelectTrigger data-testid="reservation-party-size" className="border-[#E5E5E5] focus:border-[#E63946] focus:ring-[#E63946]">
                      <Users className="w-4 h-4 text-[#666666] mr-2" />
                      <SelectValue placeholder="Number of guests" />
                    </SelectTrigger>
                    <SelectContent>
                      {partySizes.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size} {size === '1' ? 'guest' : 'guests'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Special Requests */}
                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="special_requests" className="text-[#0F0F0F]">Special Requests (Optional)</Label>
                  <Textarea
                    id="special_requests"
                    name="special_requests"
                    value={formData.special_requests}
                    onChange={handleChange}
                    placeholder="Any dietary restrictions, celebrations, or special requests..."
                    rows={3}
                    data-testid="reservation-special-requests"
                    className="border-[#E5E5E5] focus:border-[#E63946] focus:ring-[#E63946]"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                data-testid="reservation-submit-btn"
                className="w-full mt-8 bg-[#E63946] hover:bg-[#D62828] text-white py-6 text-base"
              >
                {isSubmitting ? 'Submitting...' : 'Reserve Now'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ReservationSection;
