import React, { useState } from 'react';
import { Car, User, Building, Clock, Save, X } from 'lucide-react';

const VehicleEntryForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    visitorName: '',
    visitorCompany: '',
    visitorContact: '',
    purpose: '',
    expectedDuration: '',
    licensePlate: '',
    vehicleType: '',
    vehicleColor: '',
    parkingSpot: '',
    hasVehicle: true
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const vehicleTypes = ['Sedan', 'SUV', 'Van', 'Truck', 'Motorcycle', 'Other'];
  const parkingSpots = ['A-01', 'A-02', 'A-03', 'A-04', 'A-05', 'B-01', 'B-02', 'B-03', 'B-04', 'B-05', 'C-01', 'C-02', 'C-03', 'C-04', 'C-05'];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.visitorName.trim()) {
      newErrors.visitorName = 'Visitor name is required';
    }

    if (!formData.visitorCompany.trim()) {
      newErrors.visitorCompany = 'Company is required';
    }

    if (!formData.visitorContact.trim()) {
      newErrors.visitorContact = 'Contact number is required';
    } else if (!/^[+]?[0-9\s\-\(\)]+$/.test(formData.visitorContact)) {
      newErrors.visitorContact = 'Please enter a valid contact number';
    }

    if (!formData.purpose.trim()) {
      newErrors.purpose = 'Purpose of visit is required';
    }

    if (!formData.expectedDuration) {
      newErrors.expectedDuration = 'Expected duration is required';
    }

    if (formData.hasVehicle) {
      if (!formData.licensePlate.trim()) {
        newErrors.licensePlate = 'License plate is required';
      }

      if (!formData.vehicleType) {
        newErrors.vehicleType = 'Vehicle type is required';
      }

      if (!formData.parkingSpot) {
        newErrors.parkingSpot = 'Parking spot is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setLoading(true);
      
      try {
        // TODO: Submit to backend API
        await new Promise(resolve => setTimeout(resolve, 1500));
        onSubmit(formData);
        setSuccess(true);
        
        setTimeout(() => {
          setFormData({
            visitorName: '',
            visitorCompany: '',
            visitorContact: '',
            purpose: '',
            expectedDuration: '',
            licensePlate: '',
            vehicleType: '',
            vehicleColor: '',
            parkingSpot: '',
            hasVehicle: true
          });
          setSuccess(false);
        }, 2000);
      } catch (error) {
        console.error('Error submitting form:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const resetForm = () => {
    setFormData({
      visitorName: '',
      visitorCompany: '',
      visitorContact: '',
      purpose: '',
      expectedDuration: '',
      licensePlate: '',
      vehicleType: '',
      vehicleColor: '',
      parkingSpot: '',
      hasVehicle: true
    });
    setErrors({});
  };

  if (success) {
    return (
      <div className="bg-white/70 backdrop-blur-sm rounded-xl p-8 border border-white/20 shadow-lg text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Save className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Entry Recorded Successfully!</h3>
        <p className="text-gray-600">Visitor and vehicle information has been logged.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/20 shadow-lg">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">New Visitor & Vehicle Entry</h2>
        <p className="text-gray-600 text-sm">Register new visitor and vehicle information</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Visitor Information */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center space-x-2 mb-4">
            <User className="h-5 w-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Visitor Information</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="visitorName" className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                id="visitorName"
                name="visitorName"
                value={formData.visitorName}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.visitorName ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter visitor's full name"
              />
              {errors.visitorName && <p className="mt-1 text-sm text-red-600">{errors.visitorName}</p>}
            </div>
            
            <div>
              <label htmlFor="visitorCompany" className="block text-sm font-medium text-gray-700 mb-2">
                Company *
              </label>
              <input
                type="text"
                id="visitorCompany"
                name="visitorCompany"
                value={formData.visitorCompany}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.visitorCompany ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Company or organization"
              />
              {errors.visitorCompany && <p className="mt-1 text-sm text-red-600">{errors.visitorCompany}</p>}
            </div>
            
            <div>
              <label htmlFor="visitorContact" className="block text-sm font-medium text-gray-700 mb-2">
                Contact Number *
              </label>
              <input
                type="tel"
                id="visitorContact"
                name="visitorContact"
                value={formData.visitorContact}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.visitorContact ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Phone number"
              />
              {errors.visitorContact && <p className="mt-1 text-sm text-red-600">{errors.visitorContact}</p>}
            </div>
            
            <div>
              <label htmlFor="expectedDuration" className="block text-sm font-medium text-gray-700 mb-2">
                Expected Duration *
              </label>
              <select
                id="expectedDuration"
                name="expectedDuration"
                value={formData.expectedDuration}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.expectedDuration ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select duration</option>
                <option value="30 minutes">30 minutes</option>
                <option value="1 hour">1 hour</option>
                <option value="2 hours">2 hours</option>
                <option value="Half day">Half day</option>
                <option value="Full day">Full day</option>
              </select>
              {errors.expectedDuration && <p className="mt-1 text-sm text-red-600">{errors.expectedDuration}</p>}
            </div>
          </div>
          
          <div className="mt-4">
            <label htmlFor="purpose" className="block text-sm font-medium text-gray-700 mb-2">
              Purpose of Visit *
            </label>
            <textarea
              id="purpose"
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.purpose ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Describe the purpose of the visit"
            />
            {errors.purpose && <p className="mt-1 text-sm text-red-600">{errors.purpose}</p>}
          </div>
        </div>

        {/* Vehicle Information */}
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Car className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Vehicle Information</h3>
            </div>
            <label className="flex items-center">
              <input
                type="checkbox"
                name="hasVehicle"
                checked={formData.hasVehicle}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Visitor has vehicle</span>
            </label>
          </div>
          
          {formData.hasVehicle && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="licensePlate" className="block text-sm font-medium text-gray-700 mb-2">
                  License Plate *
                </label>
                <input
                  type="text"
                  id="licensePlate"
                  name="licensePlate"
                  value={formData.licensePlate}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.licensePlate ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="ABC-123"
                />
                {errors.licensePlate && <p className="mt-1 text-sm text-red-600">{errors.licensePlate}</p>}
              </div>
              
              <div>
                <label htmlFor="vehicleType" className="block text-sm font-medium text-gray-700 mb-2">
                  Vehicle Type *
                </label>
                <select
                  id="vehicleType"
                  name="vehicleType"
                  value={formData.vehicleType}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.vehicleType ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select vehicle type</option>
                  {vehicleTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.vehicleType && <p className="mt-1 text-sm text-red-600">{errors.vehicleType}</p>}
              </div>
              
              <div>
                <label htmlFor="vehicleColor" className="block text-sm font-medium text-gray-700 mb-2">
                  Vehicle Color
                </label>
                <input
                  type="text"
                  id="vehicleColor"
                  name="vehicleColor"
                  value={formData.vehicleColor}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., White, Black, Blue"
                />
              </div>
              
              <div>
                <label htmlFor="parkingSpot" className="block text-sm font-medium text-gray-700 mb-2">
                  Parking Spot *
                </label>
                <select
                  id="parkingSpot"
                  name="parkingSpot"
                  value={formData.parkingSpot}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.parkingSpot ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select parking spot</option>
                  {parkingSpots.map((spot) => (
                    <option key={spot} value={spot}>{spot}</option>
                  ))}
                </select>
                {errors.parkingSpot && <p className="mt-1 text-sm text-red-600">{errors.parkingSpot}</p>}
              </div>
            </div>
          )}
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Registering...</span>
              </>
            ) : (
              <>
                <Save className="h-5 w-5" />
                <span>Register Entry</span>
              </>
            )}
          </button>
          
          <button
            type="button"
            onClick={resetForm}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors duration-200 flex items-center space-x-2"
          >
            <X className="h-5 w-5" />
            <span>Reset</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default VehicleEntryForm;