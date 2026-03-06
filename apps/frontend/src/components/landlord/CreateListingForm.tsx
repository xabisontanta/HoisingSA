'use client';

import { UseFormRegister, FieldErrors, UseFormWatch, UseFormSetValue, Control } from 'react-hook-form';
import { ListingType } from '@housing-listings/shared';
import { ImageUpload } from './ImageUpload';
import { LocationPicker } from './LocationPicker';

interface CreateListingFormData {
  title: string;
  description: string;
  listingType: ListingType;
  rentAmount: number;
  deposit: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  featureTags: string[]; // UI-only, not sent to API
  images: string[];
  availableFrom: Date;
  leaseDuration: number;
  petPolicy: string;
  smokingPolicy: string;
  utilities: string[];
  amenities: string[];
  rules: string[];
  contactEmail: string;
  contactPhone: string;
  viewingInstructions: string;
}

interface CreateListingFormProps {
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  register: UseFormRegister<CreateListingFormData>;
  errors: FieldErrors<CreateListingFormData>;
  watch: UseFormWatch<CreateListingFormData>;
  setValue: UseFormSetValue<CreateListingFormData>;
  control: Control<CreateListingFormData>;
  isLoading: boolean;
  currentStep: number;
  totalSteps: number;
  nextStep: () => void;
  prevStep: () => void;
}

const listingTypes = [
  { value: ListingType.FLAT, label: 'Flat/Apartment', description: 'Self-contained unit in a building' },
  { value: ListingType.HOUSE, label: 'House', description: 'Standalone residential property' },
  { value: ListingType.ROOM, label: 'Room', description: 'Single room in shared accommodation' },
  { value: ListingType.BACKROOM, label: 'Backroom', description: 'Room in backyard or separate structure' },
  { value: ListingType.SHACK, label: 'Shack', description: 'Informal housing structure' },
];

const provinces = [
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'Northern Cape',
  'North West',
  'Western Cape',
];

const commonFeatures = [
  'Furnished',
  'Parking',
  'Garden',
  'Security',
  'Pool',
  'Gym',
  'Laundry',
  'Balcony',
  'Air Conditioning',
  'Heating',
  'Internet',
  'DSTV Ready',
];

const commonUtilities = [
  'Electricity',
  'Water',
  'Gas',
  'Internet',
  'Refuse Collection',
  'Security',
];

const commonAmenities = [
  'Shopping Center Nearby',
  'Public Transport',
  'Schools Nearby',
  'Hospital/Clinic',
  'Parks/Recreation',
  'Restaurants',
];

export function CreateListingForm({
  onSubmit,
  register,
  errors,
  watch,
  setValue,
  control,
  isLoading,
  currentStep,
  totalSteps,
  nextStep,
  prevStep,
}: CreateListingFormProps) {
  const watchedType = watch('listingType');
  const watchedFeatures = watch('featureTags') || [];
  const watchedUtilities = watch('utilities') || [];
  const watchedAmenities = watch('amenities') || [];

  const toggleArrayItem = (array: string[], item: string, fieldName: keyof CreateListingFormData) => {
    const newArray = array.includes(item)
      ? array.filter(i => i !== item)
      : [...array, item];
    setValue(fieldName, newArray as any);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-neutral-900 mb-4">Basic Information</h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Property Type
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {listingTypes.map((type) => (
                  <label
                    key={type.value}
                    className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none ${
                      watchedType === type.value
                        ? 'border-primary-600 ring-2 ring-primary-600'
                        : 'border-neutral-300'
                    }`}
                  >
                    <input
                      {...register('listingType')}
                      type="radio"
                      value={type.value}
                      className="sr-only"
                    />
                    <div className="flex flex-1">
                      <div className="flex flex-col">
                        <span className="block text-sm font-medium text-neutral-900">
                          {type.label}
                        </span>
                        <span className="mt-1 flex items-center text-sm text-neutral-500">
                          {type.description}
                        </span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              {errors.listingType && (
                <p className="mt-2 text-sm text-red-600">{errors.listingType.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-neutral-700">
                Property Title
              </label>
              <div className="mt-1">
                <input
                  {...register('title')}
                  type="text"
                  className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                    errors.title ? 'border-red-300' : 'border-neutral-300'
                  }`}
                  placeholder="e.g., Modern 2-bedroom flat in Sandton"
                />
                {errors.title && (
                  <p className="mt-2 text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-neutral-700">
                Description
              </label>
              <div className="mt-1">
                <textarea
                  {...register('description')}
                  rows={4}
                  className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                    errors.description ? 'border-red-300' : 'border-neutral-300'
                  }`}
                  placeholder="Describe your property, its features, and what makes it special..."
                />
                {errors.description && (
                  <p className="mt-2 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <label htmlFor="bedrooms" className="block text-sm font-medium text-neutral-700">
                  Bedrooms
                </label>
                <div className="mt-1">
                  <input
                    {...register('bedrooms', { valueAsNumber: true })}
                    type="number"
                    min="0"
                    max="10"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.bedrooms ? 'border-red-300' : 'border-neutral-300'
                    }`}
                  />
                  {errors.bedrooms && (
                    <p className="mt-2 text-sm text-red-600">{errors.bedrooms.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="bathrooms" className="block text-sm font-medium text-neutral-700">
                  Bathrooms
                </label>
                <div className="mt-1">
                  <input
                    {...register('bathrooms', { valueAsNumber: true })}
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.bathrooms ? 'border-red-300' : 'border-neutral-300'
                    }`}
                  />
                  {errors.bathrooms && (
                    <p className="mt-2 text-sm text-red-600">{errors.bathrooms.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="area" className="block text-sm font-medium text-neutral-700">
                  Area (mÂ²)
                </label>
                <div className="mt-1">
                  <input
                    {...register('area', { valueAsNumber: true })}
                    type="number"
                    min="1"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.area ? 'border-red-300' : 'border-neutral-300'
                    }`}
                  />
                  {errors.area && (
                    <p className="mt-2 text-sm text-red-600">{errors.area.message}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-neutral-900 mb-4">Location & Pricing</h3>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="rent" className="block text-sm font-medium text-neutral-700">
                  Monthly Rent (ZAR)
                </label>
                <div className="mt-1">
                  <input
                    {...register('rentAmount', { valueAsNumber: true })}
                    type="number"
                    min="100"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.rentAmount ? 'border-red-300' : 'border-neutral-300'
                    }`}
                    placeholder="5000"
                  />
                  {errors.rentAmount && (
                    <p className="mt-2 text-sm text-red-600">{errors.rentAmount.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="deposit" className="block text-sm font-medium text-neutral-700">
                  Deposit (ZAR)
                </label>
                <div className="mt-1">
                  <input
                    {...register('deposit', { valueAsNumber: true })}
                    type="number"
                    min="0"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.deposit ? 'border-red-300' : 'border-neutral-300'
                    }`}
                    placeholder="5000"
                  />
                  {errors.deposit && (
                    <p className="mt-2 text-sm text-red-600">{errors.deposit.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-neutral-700">
                Street Address
              </label>
              <div className="mt-1">
                <input
                  {...register('address')}
                  type="text"
                  className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                    errors.address ? 'border-red-300' : 'border-neutral-300'
                  }`}
                  placeholder="123 Main Street"
                />
                {errors.address && (
                  <p className="mt-2 text-sm text-red-600">{errors.address.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-neutral-700">
                  City
                </label>
                <div className="mt-1">
                  <input
                    {...register('city')}
                    type="text"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.city ? 'border-red-300' : 'border-neutral-300'
                    }`}
                    placeholder="Johannesburg"
                  />
                  {errors.city && (
                    <p className="mt-2 text-sm text-red-600">{errors.city.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="province" className="block text-sm font-medium text-neutral-700">
                  Province
                </label>
                <div className="mt-1">
                  <select
                    {...register('province')}
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.province ? 'border-red-300' : 'border-neutral-300'
                    }`}
                  >
                    <option value="">Select Province</option>
                    {provinces.map((province) => (
                      <option key={province} value={province}>
                        {province}
                      </option>
                    ))}
                  </select>
                  {errors.province && (
                    <p className="mt-2 text-sm text-red-600">{errors.province.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="postalCode" className="block text-sm font-medium text-neutral-700">
                  Postal Code
                </label>
                <div className="mt-1">
                  <input
                    {...register('postalCode')}
                    type="text"
                    pattern="[0-9]{4}"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.postalCode ? 'border-red-300' : 'border-neutral-300'
                    }`}
                    placeholder="2000"
                  />
                  {errors.postalCode && (
                    <p className="mt-2 text-sm text-red-600">{errors.postalCode.message}</p>
                  )}
                </div>
              </div>
            </div>

            <LocationPicker
              onLocationSelect={(lat: number, lng: number) => {
                setValue('latitude', lat);
                setValue('longitude', lng);
              }}
              initialLat={watch('latitude')}
              initialLng={watch('longitude')}
            />
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-neutral-900 mb-4">Features & Amenities</h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-3">
                Property Features
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {commonFeatures.map((feature) => (
                  <label key={feature} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={watchedFeatures.includes(feature)}
                      onChange={() => toggleArrayItem(watchedFeatures, feature, 'featureTags')}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
                    />
                    <span className="ml-2 text-sm text-neutral-700">{feature}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-3">
                Utilities Included
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {commonUtilities.map((utility) => (
                  <label key={utility} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={watchedUtilities.includes(utility)}
                      onChange={() => toggleArrayItem(watchedUtilities, utility, 'utilities')}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
                    />
                    <span className="ml-2 text-sm text-neutral-700">{utility}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-3">
                Nearby Amenities
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {commonAmenities.map((amenity) => (
                  <label key={amenity} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={watchedAmenities.includes(amenity)}
                      onChange={() => toggleArrayItem(watchedAmenities, amenity, 'amenities')}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
                    />
                    <span className="ml-2 text-sm text-neutral-700">{amenity}</span>
                  </label>
                ))}
              </div>
            </div>

            <ImageUpload
              onImagesChange={(images: string[]) => setValue('images', images)}
              maxImages={10}
              existingImages={watch('images') || []}
            />
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-neutral-900 mb-4">Contact & Policies</h3>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="contactEmail" className="block text-sm font-medium text-neutral-700">
                  Contact Email
                </label>
                <div className="mt-1">
                  <input
                    {...register('contactEmail')}
                    type="email"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.contactEmail ? 'border-red-300' : 'border-neutral-300'
                    }`}
                    placeholder="landlord@example.com"
                  />
                  {errors.contactEmail && (
                    <p className="mt-2 text-sm text-red-600">{errors.contactEmail.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contactPhone" className="block text-sm font-medium text-neutral-700">
                  Contact Phone
                </label>
                <div className="mt-1">
                  <input
                    {...register('contactPhone')}
                    type="tel"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.contactPhone ? 'border-red-300' : 'border-neutral-300'
                    }`}
                    placeholder="+27123456789"
                  />
                  {errors.contactPhone && (
                    <p className="mt-2 text-sm text-red-600">{errors.contactPhone.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="availableFrom" className="block text-sm font-medium text-neutral-700">
                  Available From
                </label>
                <div className="mt-1">
                  <input
                    {...register('availableFrom', { valueAsDate: true })}
                    type="date"
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.availableFrom ? 'border-red-300' : 'border-neutral-300'
                    }`}
                  />
                  {errors.availableFrom && (
                    <p className="mt-2 text-sm text-red-600">{errors.availableFrom.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="leaseDuration" className="block text-sm font-medium text-neutral-700">
                  Lease Duration (months)
                </label>
                <div className="mt-1">
                  <select
                    {...register('leaseDuration', { valueAsNumber: true })}
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.leaseDuration ? 'border-red-300' : 'border-neutral-300'
                    }`}
                  >
                    <option value={6}>6 months</option>
                    <option value={12}>12 months</option>
                    <option value={24}>24 months</option>
                    <option value={36}>36 months</option>
                  </select>
                  {errors.leaseDuration && (
                    <p className="mt-2 text-sm text-red-600">{errors.leaseDuration.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="petPolicy" className="block text-sm font-medium text-neutral-700">
                  Pet Policy
                </label>
                <div className="mt-1">
                  <select
                    {...register('petPolicy')}
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.petPolicy ? 'border-red-300' : 'border-neutral-300'
                    }`}
                  >
                    <option value="">Select Policy</option>
                    <option value="allowed">Pets Allowed</option>
                    <option value="not_allowed">No Pets</option>
                    <option value="negotiable">Negotiable</option>
                  </select>
                  {errors.petPolicy && (
                    <p className="mt-2 text-sm text-red-600">{errors.petPolicy.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="smokingPolicy" className="block text-sm font-medium text-neutral-700">
                  Smoking Policy
                </label>
                <div className="mt-1">
                  <select
                    {...register('smokingPolicy')}
                    className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                      errors.smokingPolicy ? 'border-red-300' : 'border-neutral-300'
                    }`}
                  >
                    <option value="">Select Policy</option>
                    <option value="allowed">Smoking Allowed</option>
                    <option value="not_allowed">No Smoking</option>
                    <option value="outside_only">Outside Only</option>
                  </select>
                  {errors.smokingPolicy && (
                    <p className="mt-2 text-sm text-red-600">{errors.smokingPolicy.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="viewingInstructions" className="block text-sm font-medium text-neutral-700">
                Viewing Instructions
              </label>
              <div className="mt-1">
                <textarea
                  {...register('viewingInstructions')}
                  rows={3}
                  className={`block w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
                    errors.viewingInstructions ? 'border-red-300' : 'border-neutral-300'
                  }`}
                  placeholder="How should tenants arrange viewings? Any specific instructions..."
                />
                {errors.viewingInstructions && (
                  <p className="mt-2 text-sm text-red-600">{errors.viewingInstructions.message}</p>
                )}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <form onSubmit={onSubmit}>
      {renderStep()}

      {/* Navigation Buttons */}
      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={prevStep}
          disabled={currentStep === 1}
          className="px-4 py-2 text-sm font-medium text-neutral-700 bg-white border border-neutral-300 rounded-lg hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        {currentStep < totalSteps ? (
          <button
            type="button"
            onClick={nextStep}
            className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Next
          </button>
        ) : (
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center">
                <div className="animate-spin -ml-1 mr-3 h-5 w-5 text-white">
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                Creating Listing...
              </div>
            ) : (
              'Create Listing'
            )}
          </button>
        )}
      </div>
    </form>
  );
}
