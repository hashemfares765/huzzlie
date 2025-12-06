
export type Language = 'en' | 'ar';

export interface Category {
  id: string;
  nameEn: string;
  nameAr: string;
  icon: string;
}

export interface Listing {
  userId?: string; // Supabase auth user id who created the listing

  id: string;
  title: string;
  price: number;
  currency: string;
  location: string;
  category: string;
  imageUrl: string;
  images?: string[]; // Support for multiple images
  description: string;
  postedAt: string;
  createdAt?: number; // Timestamp for expiration logic
  featured?: boolean;
  phoneNumber?: string;
  isMine?: boolean; // Ownership flag
  // Motors specific fields
  make?: string;
  model?: string; // This functions as Trim/Model
  year?: number;
  kilometers?: number;
  regionalSpec?: string;
  sellerType?: 'Dealer' | 'Owner';
  trim?: string;
  insurance?: boolean;
  fuelType?: 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric';
  transmission?: 'Manual' | 'Automatic';
  // Property specific fields
  bedrooms?: number;
  bathrooms?: number;
  propertyType?: string;
  area?: number;
  saleType?: 'Sale' | 'Rent' | 'Off-Plan';
  // Mobile specific fields
  mobileBrand?: string;
  mobileModel?: string;
  // Job specific fields
  jobCategory?: string;
  jobSubCategory?: string;
  // Classified specific fields
  classifiedCategory?: string;
}

export interface City {
  id: string;
  nameEn: string;
  nameAr: string;
}

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    ar: string;
  };
}
