'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createListingSchema, ListingType } from '@housing-listings/shared';
import { CreateListingForm } from '@/components/landlord/CreateListingForm';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

  type CreateListingFormData = {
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
  featureTags: string[]; // UI-only tags; not sent to API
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
};

export default function CreateListingPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    control,
  } = useForm<CreateListingFormData>({
    resolver: zodResolver(createListingSchema),
    defaultValues: {
      listingType: ListingType.FLAT,
      bedrooms: 1,
      bathrooms: 1,
      leaseDuration: 12,
      featureTags: [],
      images: [],
      utilities: [],
      amenities: [],
      rules: [],
      availableFrom: new Date(),
    },
  });

  const onSubmit = async (data: CreateListingFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch('/api/v1/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        // Only send fields expected by the API schema
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          listingType: data.listingType,
          rentAmount: data.rentAmount,
          deposit: data.deposit,
          address: data.address,
          city: data.city,
          province: data.province,
          postalCode: data.postalCode,
          latitude: data.latitude,
          longitude: data.longitude,
          availableFrom: data.availableFrom,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/auth/login');
          return;
        }
        throw new Error(result.message || 'Failed to create listing');
      }

      // Redirect to the created listing or dashboard
      router.push(`/landlord/listings/${result.data.id}`);
    } catch (err: any) {
      setError(err.message || 'An error occurred while creating the listing');
    } finally {
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-neutral-200">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/landlord/dashboard"
                className="flex items-center space-x-2 text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5" />
                <span>Back to Dashboard</span>
              </Link>
              <div className="h-6 w-px bg-neutral-300" />
              <h1 className="text-2xl font-bold text-neutral-900">Create New Listing</h1>
            </div>
            
            {/* Progress Indicator */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-neutral-600">
                Step {currentStep} of {totalSteps}
              </span>
              <div className="flex space-x-1">
                {Array.from({ length: totalSteps }, (_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${
                      i + 1 <= currentStep ? 'bg-primary-600' : 'bg-neutral-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-custom py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-neutral-200">
            <div className="p-6">
              {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  <p className="text-sm">{error}</p>
                </div>
              )}

              <CreateListingForm
                onSubmit={handleSubmit(onSubmit)}
                register={register}
                errors={errors}
                watch={watch}
                setValue={setValue}
                control={control}
                isLoading={isLoading}
                currentStep={currentStep}
                totalSteps={totalSteps}
                nextStep={nextStep}
                prevStep={prevStep}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
