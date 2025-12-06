import { supabase } from "./supabaseClient";
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Listing, Language } from './types';
import { MOCK_LISTINGS, TEXTS, CAR_BRANDS, CAR_MODELS, CITIES, PROPERTY_TRANSACTION_TYPES, JOB_CATEGORIES, CLASSIFIED_CATEGORIES, MOBILE_BRANDS } from './constants';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CategoryRail } from './components/CategoryRail';
import { ListingCard } from './components/ListingCard';
import { PostAdPage } from './components/PostAdPage';
import { BrandSelector } from './components/BrandSelector';
import { FilterBar } from './components/FilterBar';
import { AdBanner } from './components/AdBanner';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { SplashScreen } from './components/SplashScreen';
import { Session } from "@supabase/supabase-js";
import AuthPanel from "./components/AuthPanel";



// View State Type
type ViewState = 
  | 'home' 
  | 'post-ad' 
  // Motors Flow
  | 'browse-brands' 
  | 'browse-models'
  // Property Flow
  | 'browse-property-type'
  | 'browse-property-city'
  | 'browse-property-specs'
  // Mobile Flow
  | 'browse-mobile-city'
  | 'browse-mobile-brand'
  // Job Flow
  | 'browse-jobs-category'
  | 'browse-jobs-subcategory'
  // Classifieds Flow
  | 'browse-classifieds-category';

function App() {
const [lang, setLang] = useState<Language>("ar");
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true); // splash
  const [isFetchingListings, setIsFetchingListings] = useState(false);

  // 🔐 Supabase auth session
  const [session, setSession] = useState<Session | null>(null);

  // Auth State (driven by Supabase)
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // User Profile State – WILL be filled from Supabase user
  const [userProfile, setUserProfile] = useState({
    name: "",
    email: "",
    phone: "",          // you can later sync this via user_metadata if you like
    location: "damascus",
    joinDate: new Date()
  });

  // ---------- SUPABASE AUTH SYNC ----------

  // Helper: take a Supabase session and push its data into React state
  const syncUserFromSession = (currentSession: Session | null) => {
    const user = currentSession?.user;

    if (!user) {
      // not logged in
      setIsLoggedIn(false);
      // keep phone/location, but clear name/email if you want
      setUserProfile((prev) => ({
        ...prev,
        name: "",
        email: "",
        joinDate: new Date()
      }));
      return;
    }

    // logged in
    setIsLoggedIn(true);

    const metadata = user.user_metadata || {};
    const fullName =
      (metadata.full_name as string) ||
      (metadata.name as string) ||
      // fallback: use the part before @ in email
      (user.email ? user.email.split("@")[0] : "Huzzlie User");

    setUserProfile((prev) => ({
      ...prev,
      name: fullName,
      email: user.email ?? prev.email,
      // Supabase auth user has created_at field
      joinDate: user.created_at ? new Date(user.created_at) : prev.joinDate
    }));

    // If you later store phone / location in user_metadata:
    // phone: (metadata.phone as string) || prev.phone,
    // location: (metadata.location as string) || prev.location,
  };

  // On first load + any login/logout, keep state in sync with Supabase
  useEffect(() => {
    // 1) Initial session check (e.g. after Google redirect)
    supabase.auth.getSession().then(({ data }) => {
      const currentSession = data.session ?? null;
      setSession(currentSession);
      syncUserFromSession(currentSession);
    });

    // 2) Subscribe to future auth changes
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      syncUserFromSession(newSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);


  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  
  // Specific Drill Down Selections
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedModel, setSelectedModel] = useState(''); 
  const [selectedPropertyType, setSelectedPropertyType] = useState('');
  const [selectedJobCategory, setSelectedJobCategory] = useState('');
  const [selectedJobSubCategory, setSelectedJobSubCategory] = useState('');
  const [selectedClassifiedCategory, setSelectedClassifiedCategory] = useState('');

  // Browser Search States
  const [browserSearch, setBrowserSearch] = useState('');

  // Unified Dynamic Filters
  const [dynamicFilters, setDynamicFilters] = useState({
    // General
    minPrice: '',
    maxPrice: '',
    // Motors
    minYear: '',
    maxYear: '',
    minKM: '',
    maxKM: '',
    specs: [] as string[],
    sellerType: [] as string[],
    // Properties
    bedrooms: '',
    bathrooms: '',
    propertyType: '',
    // Mobile
    brand: ''
  });

  // UI States
  const [view, setView] = useState<ViewState>('home');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeListing, setActiveListing] = useState<Listing | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showAuction, setShowAuction] = useState(false);

  // Editing State
  const [editingListing, setEditingListing] = useState<Listing | null>(null);

  // Profile sub-view state: 'dashboard' or 'settings'
  const [profileView, setProfileView] = useState<'dashboard' | 'settings'>('dashboard');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  // Full screen gallery state
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  // Settings Form State (Temporary state while editing)
  const [settingsForm, setSettingsForm] = useState(userProfile);

  // Login Pending Action
  const [pendingAction, setPendingAction] = useState<'post-ad' | null>(null);

  // Scroll Target Refs
  const adBannerRef = useRef<HTMLDivElement>(null);

  // Sync settings form when user profile changes or settings view opens
  useEffect(() => {
    setSettingsForm(userProfile);
  }, [userProfile, profileView]);

  // Reset selected image when active listing changes
  useEffect(() => {
    setSelectedImageIndex(0);
  }, [activeListing]);

  // Saved Listings Logic
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('huzzlie_saved');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Initial Load / Splash Screen Logic
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
  const fetchListings = async () => {
    try {
      setIsFetchingListings(true);

      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .order("createdAt", { ascending: false });

      if (error) {
        console.error("Error loading listings from Supabase:", error);
        // fallback to mock data if DB is empty / failing
        setListings(MOCK_LISTINGS);
        return;
      }

      if (!data || data.length === 0) {
        // no data yet – you can keep your mock listings
        setListings(MOCK_LISTINGS);
        return;
      }

      // Map DB rows -> Listing shape your app expects
    const mapped: Listing[] = data.map((row: any) => ({
  ...row,
  createdAt: row.createdAt ? new Date(row.createdAt).getTime() : undefined,

  // 🔐 map DB column -> TS field
  userId: row.user_Id ?? undefined,
}));


      setListings(mapped);
    } catch (err) {
      console.error("Unexpected error fetching listings:", err);
      setListings(MOCK_LISTINGS);
    } finally {
      setIsFetchingListings(false);
    }
  };

  fetchListings();
}, []);


  // RTL Effect
  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // SCROLL MANAGEMENT LOGIC
  useEffect(() => {
    // 1. Full Screen Views (Detail, Profile, Auction, PostAd) -> Always Top
    if (activeListing || showProfile || showAuction || view === 'post-ad') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    // 2. Drill-Down Views (Browsing brands, cities, etc) -> Always Top
    if (view !== 'home') {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    // 3. Home View Logic
    if (view === 'home') {
       if (selectedCategory && !showSavedOnly) {
          // Category Active: Scroll to Results (Ad Banner)
          setTimeout(() => {
             if (adBannerRef.current) {
                const headerHeight = 80;
                const rect = adBannerRef.current.getBoundingClientRect();
                const absoluteTop = rect.top + window.scrollY;
                window.scrollTo({
                  top: absoluteTop - headerHeight,
                  behavior: 'smooth'
                });
             }
          }, 100);
       } else {
          // Default Home / Saved View / Clear Filters: Scroll to Top
          window.scrollTo({ top: 0, behavior: 'smooth' });
       }
    }
  }, [activeListing, view, selectedCategory, showSavedOnly, showProfile, showAuction]);


  // Reset specific filters when category changes
  useEffect(() => {
      if (view === 'home') {
        if (selectedCategory !== 'motors') {
            setSelectedBrand('');
            setSelectedModel('');
        }
        setDynamicFilters({
            minPrice: '',
            maxPrice: '',
            minYear: '',
            maxYear: '',
            minKM: '',
            maxKM: '',
            specs: [],
            sellerType: [],
            bedrooms: '',
            bathrooms: '',
            propertyType: '',
            brand: ''
        });
      }
  }, [selectedCategory, view]);

  // Handle Category Selection from Rail
  const handleCategorySelect = (id: string) => {
    setSelectedCategory(id);
    setBrowserSearch('');

    if (id === 'motors') {
      setView('browse-brands');
    } else if (id === 'properties') {
      setView('browse-property-type');
    } else if (id === 'mobile') {
      setView('browse-mobile-city');
    } else if (id === 'jobs') {
      setView('browse-jobs-category');
    } else if (id === 'classifieds') {
      setView('browse-classifieds-category');
    } else {
      setView('home');
    }
  };

  const handleToggleSave = (id: string) => {
    setSavedIds(prev => {
      const newIds = prev.includes(id) 
        ? prev.filter(i => i !== id) 
        : [...prev, id];
      localStorage.setItem('huzzlie_saved', JSON.stringify(newIds));
      return newIds;
    });
  };

  const filteredListings = useMemo(() => {
    const now = Date.now();
    const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

    return listings.filter(item => {
      // 0. Expiration Filter
      if (item.createdAt && (now - item.createdAt > THIRTY_DAYS_MS)) {
        return false;
      }

      // 1. Saved Filter
      if (showSavedOnly && !savedIds.includes(item.id)) return false;

      // 2. Search Filter
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            item.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      // 3. Dropdown Filters
      const matchesCity = selectedCity ? item.location === selectedCity : true;
      const matchesCategory = selectedCategory ? item.category === selectedCategory : true;

      // 4. Dynamic Filters & Drill Down Matches
      let matchesDynamic = true;

      // Price (All Categories)
      if (dynamicFilters.minPrice && item.price < Number(dynamicFilters.minPrice)) matchesDynamic = false;
      if (dynamicFilters.maxPrice && item.price > Number(dynamicFilters.maxPrice)) matchesDynamic = false;

      // Motors Logic
      if (selectedCategory === 'motors' && item.category === 'motors') {
        if (selectedBrand && item.make !== selectedBrand) matchesDynamic = false;
        if (selectedModel && item.model !== selectedModel) matchesDynamic = false;
        if (dynamicFilters.minYear && (item.year || 0) < Number(dynamicFilters.minYear)) matchesDynamic = false;
        if (dynamicFilters.maxYear && (item.year || 0) > Number(dynamicFilters.maxYear)) matchesDynamic = false;
        if (dynamicFilters.minKM && (item.kilometers || 0) < Number(dynamicFilters.minKM)) matchesDynamic = false;
        if (dynamicFilters.maxKM && (item.kilometers || 0) > Number(dynamicFilters.maxKM)) matchesDynamic = false;
        if (dynamicFilters.specs.length > 0 && item.regionalSpec && !dynamicFilters.specs.includes(item.regionalSpec)) matchesDynamic = false;
        if (dynamicFilters.sellerType.length > 0 && item.sellerType && !dynamicFilters.sellerType.includes(item.sellerType)) matchesDynamic = false;
      }

      // Property Logic
      if (selectedCategory === 'properties' && item.category === 'properties') {
         if (selectedPropertyType && item.saleType !== selectedPropertyType) matchesDynamic = false;
         if (dynamicFilters.bedrooms && (item.bedrooms || 0) < Number(dynamicFilters.bedrooms)) matchesDynamic = false;
         if (dynamicFilters.bathrooms && (item.bathrooms || 0) < Number(dynamicFilters.bathrooms)) matchesDynamic = false;
         if (dynamicFilters.propertyType && item.propertyType !== dynamicFilters.propertyType) matchesDynamic = false;
      }

      // Mobile Logic
      if (selectedCategory === 'mobile' && item.category === 'mobile') {
         if (dynamicFilters.brand && item.mobileBrand !== dynamicFilters.brand) matchesDynamic = false;
         if (selectedBrand && item.mobileBrand !== selectedBrand) matchesDynamic = false;
      }

      // Job Logic
      if (selectedCategory === 'jobs' && item.category === 'jobs') {
        if (selectedJobCategory && item.jobCategory !== selectedJobCategory) matchesDynamic = false;
        if (selectedJobSubCategory && item.jobSubCategory !== selectedJobSubCategory) matchesDynamic = false;
      }

      // Classifieds Logic
      if (selectedCategory === 'classifieds' && item.category === 'classifieds') {
        if (selectedClassifiedCategory && item.classifiedCategory !== selectedClassifiedCategory) matchesDynamic = false;
      }

      return matchesSearch && matchesCity && matchesCategory && matchesDynamic;
    });
  }, [listings, searchTerm, selectedCity, selectedCategory, showSavedOnly, savedIds, selectedBrand, selectedModel, selectedPropertyType, selectedJobCategory, selectedJobSubCategory, selectedClassifiedCategory, dynamicFilters]);

 const handlePostAd = async (newListing: Listing) => {
  try {
    // Is this an update (listing already exists in state)?
    const isUpdate = listings.some((l) => l.id === newListing.id && newListing.id !== "");

const userId = session?.user?.id || null;


    // Common payload for DB (matches your listings table)
    const payload: any = {
  title: newListing.title,
  price: newListing.price,
  currency: newListing.currency,
  location: newListing.location,
  category: newListing.category,
  imageUrl: newListing.imageUrl,
  images: newListing.images ?? [],
  description: newListing.description,
  postedAt: newListing.postedAt,
  featured: newListing.featured ?? false,
  phoneNumber: newListing.phoneNumber,

  // 🔐 NEW – owner of this ad
  user_Id: userId,


  // Motors
  make: newListing.make,
  model: newListing.model,
  year: newListing.year,
  kilometers: newListing.kilometers,
  regionalSpec: newListing.regionalSpec,
  sellerType: newListing.sellerType,
  trim: newListing.trim,
  insurance: newListing.insurance,
  fuelType: newListing.fuelType,
  transmission: newListing.transmission,
  // Properties
  bedrooms: newListing.bedrooms,
  bathrooms: newListing.bathrooms,
  propertyType: newListing.propertyType,
  area: newListing.area,
  saleType: newListing.saleType,
  // Mobile
  mobileBrand: newListing.mobileBrand,
  mobileModel: newListing.mobileModel,
  // Jobs
  jobCategory: newListing.jobCategory,
  jobSubCategory: newListing.jobSubCategory,
  // Classifieds
  classifiedCategory: newListing.classifiedCategory,
};


    let savedRow: any;

    if (isUpdate) {
      // 🔁 UPDATE existing row
      const { data, error } = await supabase
  .from("listings")
  .update(payload)
  .eq("id", newListing.id)   // 👈 update the specific row by its UUID
  .select()
  .single();


      if (error) throw error;
      savedRow = data;
    } else {
      // ➕ INSERT new row (let DB generate UUID id + createdAt)
      const { data, error } = await supabase
        .from("listings")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      savedRow = data;
    }

    // Convert DB row back into your Listing shape
    const listingFromDb: Listing = {
      ...newListing,
      ...savedRow,
      id: savedRow.id, // use UUID from DB
      createdAt: savedRow.createdAt
        ? new Date(savedRow.createdAt).getTime()
        : newListing.createdAt,
        userId: savedRow.user_Id ?? userId ?? undefined,  // 👈 add this line
    };

    setListings((prev) => {
      const idx = prev.findIndex((l) => l.id === listingFromDb.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = listingFromDb;
        return copy;
      }
      return [listingFromDb, ...prev];
    });
  } catch (err) {
    console.error("Error saving listing to Supabase:", err);
    alert("Failed to save your ad. Please try again.");
  } finally {
    setEditingListing(null);
    setView("home");
  }
};


  const handleDeleteListing = async (id: string) => {
  if (
    !window.confirm(
      lang === "en"
        ? "Are you sure you want to delete this ad?"
        : "هل أنت متأكد من حذف هذا الإعلان؟"
    )
  ) {
    return;
  }

  try {
    const { error } = await supabase
      .from("listings")
      .delete()
      .eq("id", id)
      .eq("user_Id", session?.user?.id);  // only delete your own

    if (error) {
      console.error("Error deleting listing from Supabase:", error);
      alert(
        lang === "en"
          ? "Failed to delete the ad. Please try again."
          : "فشل حذف الإعلان، حاول مرة أخرى."
      );
      return;
    }

    // ✅ if Supabase delete successful, update local state
    setListings((prev) => prev.filter((l) => l.id !== id));
  } catch (err) {
    console.error("Unexpected error deleting listing:", err);
    alert(
      lang === "en"
        ? "Something went wrong. Please try again."
        : "حدث خطأ ما. حاول مرة أخرى."
    );
  }
};

  const handleEditListing = (listing: Listing) => {
    setEditingListing(listing);
    setView('post-ad');
    setShowProfile(false);
  };

  const goHome = () => {
    setView('home');
    setActiveListing(null);
    setShowProfile(false);
    setShowAuction(false);
    setProfileView('dashboard');
    setSelectedCategory('');
    setSearchTerm('');
    setShowSavedOnly(false);
    
    // Reset specific drill downs
    setSelectedBrand('');
    setSelectedModel('');
    setSelectedPropertyType('');
    setSelectedJobCategory('');
    setSelectedJobSubCategory('');
    setSelectedClassifiedCategory('');
    setSelectedCity('');
  };

  const handleToggleSavedView = () => {
    setShowSavedOnly(!showSavedOnly);
    setActiveListing(null);
    setShowProfile(false);
    setShowAuction(false);
    setView('home');
    if (!showSavedOnly) {
       setSearchTerm('');
       setSelectedCity('');
       setSelectedCategory('');
    }
  };

  const handleAccountClick = () => {
    if (isLoggedIn) {
      setShowProfile(true);
      setShowAuction(false);
      setProfileView('dashboard');
      setActiveListing(null);
      setShowSavedOnly(false);
      setView('home');
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const handleAuctionClick = () => {
    setShowAuction(true);
    setShowProfile(false);
    setActiveListing(null);
    setShowSavedOnly(false);
    setView('home');
  };

  const handleLoginSuccess = (name?: string) => {
    setIsLoggedIn(true);
    if (name) {
       setUserProfile(prev => ({ ...prev, name }));
    }
    
    if (pendingAction === 'post-ad') {
       setView('post-ad');
       setPendingAction(null);
    } else {
       setShowProfile(true);
       setShowAuction(false);
       setProfileView('dashboard');
    }
  };

  const handleLogout = async () => {
  await supabase.auth.signOut();   // 🔹 actually log out from backend
  setIsLoggedIn(false);
  setShowProfile(false);
  goHome();
};

  const handleSaveSettings = () => {
    setUserProfile(settingsForm);
    setProfileView('dashboard');
  };

  const handleFilterChange = (key: string, value: any) => {
    setDynamicFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setDynamicFilters({
        minPrice: '',
        maxPrice: '',
        minYear: '',
        maxYear: '',
        minKM: '',
        maxKM: '',
        specs: [],
        sellerType: [],
        bedrooms: '',
        bathrooms: '',
        propertyType: '',
        brand: ''
    });
    setSelectedModel('');
  };

  const handlePlaceAdClick = () => {
    setEditingListing(null); // Clear edit state
    if (isLoggedIn) {
      setView('post-ad');
    } else {
      setPendingAction('post-ad');
      setIsAuthModalOpen(true);
    }
  };

  const getActiveImages = () => {
    if (!activeListing) return [];
    if (activeListing.images && activeListing.images.length > 0) return activeListing.images;
    return [activeListing.imageUrl];
  };

  // --- Gallery Handlers ---
  const handleGalleryNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const images = getActiveImages();
    setSelectedImageIndex((prev) => (prev + 1) % images.length);
  };

  const handleGalleryPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    const images = getActiveImages();
    setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isGalleryOpen) return;
      if (e.key === 'Escape') setIsGalleryOpen(false);
      if (e.key === 'ArrowRight') {
         const images = getActiveImages();
         setSelectedImageIndex((prev) => (prev + 1) % images.length);
      }
      if (e.key === 'ArrowLeft') {
         const images = getActiveImages();
         setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGalleryOpen, activeListing]);


  // --- VIEWS ---

  // Post Ad Page View
  if (view === 'post-ad') {
    return (
      <PostAdPage 
        lang={lang} 
        onSubmit={handlePostAd} 
        onCancel={() => {
            setEditingListing(null);
            setView('home');
        }} 
        initialData={editingListing}
      />
    );
  }

  // --- BROWSING DRILL DOWN VIEWS ---
  
  // 1. GENERIC SELECTION RENDERER
  const renderSelectionView = (
    title: string, 
    items: { label: string, value: string, icon?: string }[], 
    onSelect: (value: string) => void, 
    onBack: () => void,
    searchEnabled = false
  ) => {
      const filteredItems = searchEnabled 
        ? items.filter(i => i.label.toLowerCase().includes(browserSearch.toLowerCase()))
        : items;

      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
             <div className="sticky top-0 bg-white border-b border-gray-200 px-4 h-16 flex items-center justify-between shadow-sm z-40">
                <button onClick={onBack} className="p-2 -ml-2 rtl:-mr-2 rtl:ml-0 text-gray-600 hover:bg-gray-50 rounded-full">
                    <svg className="w-6 h-6 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <h1 className="text-lg font-bold text-gray-900">{title}</h1>
                <div className="w-8"></div>
             </div>

             {searchEnabled && (
                <div className="p-4 bg-white sticky top-16 z-30 shadow-sm">
                    <input 
                        type="text"
                        placeholder={TEXTS.search[lang]}
                        value={browserSearch}
                        onChange={(e) => setBrowserSearch(e.target.value)}
                        className="w-full p-3 bg-gray-100 rounded-xl border-none focus:ring-2 focus:ring-primary-500 outline-none text-gray-900"
                        autoFocus
                    />
                </div>
             )}

             <div className="p-4 grid grid-cols-1 gap-3 pb-24">
                {filteredItems.map(item => (
                    <button
                        key={item.value}
                        onClick={() => onSelect(item.value)}
                        className={`bg-white p-4 rounded-xl shadow-sm border transition-all flex items-center justify-between group ${item.value.startsWith('VIEW_ALL') ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-100' : 'border-gray-200 hover:border-primary-500 hover:bg-primary-50'}`}
                    >
                        <div className="flex items-center">
                           {item.icon && <span className="text-2xl mr-3 rtl:ml-3">{item.icon}</span>}
                           <span className={`font-bold text-lg ${item.value.startsWith('VIEW_ALL') ? 'text-primary-700' : 'text-gray-800 group-hover:text-primary-700'}`}>{item.label}</span>
                        </div>
                        <span className={`text-gray-300 ${item.value.startsWith('VIEW_ALL') ? 'text-primary-500' : 'group-hover:text-primary-500'}`}>→</span>
                    </button>
                ))}
             </div>
        </div>
      );
  };
  
  if (view === 'browse-brands') {
    const viewAllItem = { label: TEXTS.viewAllMotors[lang], value: 'VIEW_ALL_MOTORS', icon: '🏎️' };
    const brands = CAR_BRANDS.sort().map(b => ({ label: b, value: b }));
    return renderSelectionView(TEXTS.selectBrand[lang], [viewAllItem, ...brands], (val) => {
        if (val === 'VIEW_ALL_MOTORS') {
             setSelectedBrand('');
             setSelectedModel('');
             setView('home');
        } else {
            setSelectedBrand(val);
            setBrowserSearch('');
            setView('browse-models');
        }
    }, () => setView('home'), true);
  }

  if (view === 'browse-models') {
     const viewAllItem = { 
        label: `${TEXTS.viewAll[lang]} ${selectedBrand}`, 
        value: 'VIEW_ALL_MODELS', 
        icon: '🚙'
     };
     const models = (CAR_MODELS[selectedBrand] || []).map(m => ({ label: m, value: m }));
     
     return renderSelectionView(
        `${selectedBrand} ${lang === 'en' ? 'Models' : 'موديلات'}`, 
        [viewAllItem, ...models], 
        (val) => {
            if (val === 'VIEW_ALL_MODELS') {
                setSelectedModel('');
                setView('home');
            } else {
                setSelectedModel(val);
                setView('home');
            }
        }, 
        () => setView('browse-brands'), 
        true
     );
  }

  if (view === 'browse-property-type') {
      const viewAllItem = { label: TEXTS.viewAllProperties[lang], value: 'VIEW_ALL_PROPERTIES', icon: '🏢' };
      const types = PROPERTY_TRANSACTION_TYPES.map(t => ({ label: lang === 'en' ? t.en : t.ar, value: t.id }));
      return renderSelectionView(TEXTS.selectTransactionType[lang], [viewAllItem, ...types], (val) => {
          if (val === 'VIEW_ALL_PROPERTIES') {
             setSelectedPropertyType('');
             setSelectedCity('');
             setView('home');
          } else {
             setSelectedPropertyType(val);
             setView('browse-property-city');
          }
      }, () => setView('home'));
  }

  if (view === 'browse-property-city') {
      const cities = CITIES.map(c => ({ label: lang === 'en' ? c.nameEn : c.nameAr, value: c.id }));
      return renderSelectionView(TEXTS.selectCity[lang], cities, (val) => {
          setSelectedCity(val);
          setView('browse-property-specs');
      }, () => setView('browse-property-type'));
  }

  if (view === 'browse-property-specs') {
      return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
             <div className="sticky top-0 bg-white border-b border-gray-200 px-4 h-16 flex items-center justify-between shadow-sm z-40">
                <button onClick={() => setView('browse-property-city')} className="p-2 -ml-2 rtl:-mr-2 rtl:ml-0 text-gray-600 hover:bg-gray-50 rounded-full">
                    <svg className="w-6 h-6 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <h1 className="text-lg font-bold text-gray-900">{TEXTS.selectBedrooms[lang]}</h1>
                <div className="w-8"></div>
             </div>

             <div className="p-6 max-w-md mx-auto w-full space-y-8 mt-10">
                <div>
                    <h3 className="font-bold text-gray-900 mb-4 text-lg">{TEXTS.bedrooms[lang]}</h3>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {[1,2,3,4,5].map(num => (
                            <button 
                                key={num}
                                onClick={() => setDynamicFilters(prev => ({...prev, bedrooms: num.toString()}))}
                                className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 text-lg font-bold transition-all ${dynamicFilters.bedrooms === num.toString() ? 'border-primary-600 bg-primary-600 text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-primary-400'}`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="font-bold text-gray-900 mb-4 text-lg">{TEXTS.bathrooms[lang]}</h3>
                     <div className="flex gap-3 overflow-x-auto pb-2">
                        {[1,2,3,4].map(num => (
                            <button 
                                key={num}
                                onClick={() => setDynamicFilters(prev => ({...prev, bathrooms: num.toString()}))}
                                className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 text-lg font-bold transition-all ${dynamicFilters.bathrooms === num.toString() ? 'border-primary-600 bg-primary-600 text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-primary-400'}`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                </div>

                <button 
                    onClick={() => setView('home')}
                    className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-primary-700 transition-all mt-8"
                >
                    {lang === 'en' ? 'Show Results' : 'عرض النتائج'}
                </button>
                 <button 
                    onClick={() => setView('home')}
                    className="w-full bg-transparent text-gray-500 font-medium py-2"
                >
                    {lang === 'en' ? 'Skip' : 'تخطي'}
                </button>
             </div>
        </div>
      );
  }

  if (view === 'browse-mobile-city') {
      const viewAllItem = { label: TEXTS.viewAllMobiles[lang], value: 'VIEW_ALL_MOBILES', icon: '📱' };
      const cities = CITIES.map(c => ({ label: lang === 'en' ? c.nameEn : c.nameAr, value: c.id }));
      return renderSelectionView(TEXTS.selectCity[lang], [viewAllItem, ...cities], (val) => {
          if (val === 'VIEW_ALL_MOBILES') {
             setSelectedCity('');
             setSelectedBrand('');
             setView('home');
          } else {
             setSelectedCity(val);
             setView('browse-mobile-brand');
          }
      }, () => setView('home'));
  }

  if (view === 'browse-mobile-brand') {
      const brands = MOBILE_BRANDS.map(b => ({ label: b, value: b }));
      return renderSelectionView(TEXTS.selectBrand[lang], brands, (val) => {
          setSelectedBrand(val); // Reusing generic brand state
          setBrowserSearch('');
          setView('home');
      }, () => setView('browse-mobile-city'), true);
  }

  if (view === 'browse-jobs-category') {
      const viewAllItem = { label: TEXTS.viewAllJobs[lang], value: 'VIEW_ALL_JOBS', icon: '💼' };
      const jobs = Object.keys(JOB_CATEGORIES).map(c => ({ label: c, value: c }));
      return renderSelectionView(TEXTS.selectJobCategory[lang], [viewAllItem, ...jobs], (val) => {
          if (val === 'VIEW_ALL_JOBS') {
             setSelectedJobCategory('');
             setSelectedJobSubCategory('');
             setView('home');
          } else {
             setSelectedJobCategory(val);
             setView('browse-jobs-subcategory');
          }
      }, () => setView('home'), true);
  }

  if (view === 'browse-jobs-subcategory') {
      const subs = (JOB_CATEGORIES[selectedJobCategory] || []).map(s => ({ label: s, value: s }));
      return renderSelectionView(TEXTS.selectJobSubCategory[lang], subs, (val) => {
          setSelectedJobSubCategory(val);
          setView('home');
      }, () => setView('browse-jobs-category'), true);
  }

  if (view === 'browse-classifieds-category') {
      const viewAllItem = { label: TEXTS.viewAllClassifieds[lang], value: 'VIEW_ALL_CLASSIFIEDS', icon: '📰' };
      const cats = CLASSIFIED_CATEGORIES.map(c => ({ label: c, value: c }));
      return renderSelectionView(TEXTS.selectClassifiedCategory[lang], [viewAllItem, ...cats], (val) => {
          if (val === 'VIEW_ALL_CLASSIFIEDS') {
             setSelectedClassifiedCategory('');
             setView('home');
          } else {
             setSelectedClassifiedCategory(val);
             setView('home');
          }
      }, () => setView('home'), true);
  }


  // --- SUB-VIEWS ---

  const renderAuctionView = () => (
     <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-32 h-32 bg-gradient-to-tr from-primary-100 to-primary-50 rounded-full flex items-center justify-center mb-8 shadow-inner">
           <svg className="w-16 h-16 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <g strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}>
                   <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h3l2.5 3h5L17 12h3a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                   <path d="M12 15v6" />
                   <path d="M9 21h6" />
                </g>
           </svg>
        </div>
        <h2 className="text-4xl font-extrabold text-gray-900 mb-3">{TEXTS.auction[lang]}</h2>
        <span className="inline-block px-4 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-bold tracking-wide mb-4">
            {TEXTS.comingSoon[lang]}
        </span>
        <p className="text-gray-500 text-lg max-w-md mx-auto leading-relaxed">
            {TEXTS.auctionMsg[lang]}
        </p>
        
        <button 
            onClick={goHome}
            className="mt-10 px-8 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow"
        >
            {TEXTS.backToHome[lang]}
        </button>
     </div>
  );

  const renderSettingsView = () => (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
        <div className="mb-6 flex items-center">
            <button 
                onClick={() => setProfileView('dashboard')}
                className="text-primary-600 font-bold flex items-center hover:underline"
            >
                <span className="text-xl mr-2 rtl:ml-2 rtl:mr-0">&larr;</span>
                {TEXTS.backToDashboard[lang]}
            </button>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-8">{TEXTS.editProfile[lang]}</h1>
        
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                    <span className="bg-primary-100 p-2 rounded-lg mr-3 rtl:ml-3">👤</span>
                    {TEXTS.personalInfo[lang]}
                </h2>
                
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                         <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.fullName[lang]}</label>
                            <input 
                                type="text"
                                value={settingsForm.name}
                                onChange={(e) => setSettingsForm({...settingsForm, name: e.target.value})}
                                className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-3 border bg-white text-gray-900"
                            />
                        </div>
                        <div className="flex-1">
                             <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.location[lang]}</label>
                             <select 
                                value={settingsForm.location}
                                onChange={(e) => setSettingsForm({...settingsForm, location: e.target.value})}
                                className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-3 border bg-white text-gray-900"
                             >
                                {CITIES.map(c => (
                                    <option key={c.id} value={c.id}>{lang === 'en' ? c.nameEn : c.nameAr}</option>
                                ))}
                             </select>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.email[lang]}</label>
                            <input 
                                type="email"
                                value={settingsForm.email}
                                onChange={(e) => setSettingsForm({...settingsForm, email: e.target.value})}
                                className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-3 border bg-white text-gray-900"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.phone[lang]}</label>
                            <input 
                                type="tel"
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={settingsForm.phone}
                                onChange={(e) => setSettingsForm({...settingsForm, phone: e.target.value.replace(/\D/g, '')})}
                                className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-3 border bg-white text-gray-900"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-4">
                 <button 
                    onClick={handleSaveSettings}
                    className="bg-primary-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-primary-700 transition-colors shadow-lg"
                 >
                    {TEXTS.saveChanges[lang]}
                 </button>
            </div>
        </div>
    </div>
  );

  const renderProfileView = () => {
    if (profileView === 'settings') {
        return renderSettingsView();
    }

    const memberSinceDate = userProfile.joinDate.toLocaleDateString(
        lang === 'ar' ? 'ar-SY' : 'en-US', 
        { month: 'long', year: 'numeric' }
    );
    
    // Find user's listings
// Find listings that belong to the logged-in user
const myListings = session
  ? listings.filter((l) => l.userId === session.user.id)
  : [];

    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="bg-primary-600 px-8 py-8 text-white relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full opacity-20">
                  <div className="absolute top-1/2 right-0 w-64 h-64 bg-white rounded-full mix-blend-overlay blur-3xl"></div>
              </div>
            <div className="relative z-10 flex items-center justify-between gap-6">
  {/* Left: avatar + info */}
  <div className="flex items-center gap-6">
    <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl border-2 border-white/50">
      {userProfile.name.charAt(0).toUpperCase()}
    </div>
    <div>
      <h1 className="text-2xl font-bold">{userProfile.name}</h1>
      <p className="opacity-90">{userProfile.email}</p>
      <p className="text-sm mt-2 opacity-75 bg-primary-700 inline-block px-2 py-1 rounded">
        {TEXTS.memberSince[lang]} {memberSinceDate}
      </p>
    </div>
  </div>

  {/* Right: logout button */}
  <button
    onClick={handleLogout}
    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-sm font-semibold rounded-lg border border-white/30 transition-colors"
  >
    {lang === "en" ? "Log out" : "تسجيل الخروج"}
  </button>
</div>

          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse border-b border-gray-100">
              <button className="p-6 hover:bg-gray-50 transition-colors text-center group">
                  <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">📢</div>
                  <div className="font-bold text-gray-800">{TEXTS.myAds[lang]}</div>
                  <div className="text-sm text-gray-500">{myListings.length} {TEXTS.active[lang]}</div>
              </button>
              <button onClick={handleToggleSavedView} className="p-6 hover:bg-gray-50 transition-colors text-center group">
                  <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">❤️</div>
                  <div className="font-bold text-gray-800">{TEXTS.savedItems[lang]}</div>
                  <div className="text-sm text-gray-500">{savedIds.length} {TEXTS.saved[lang]}</div>
              </button>
              <button 
                  onClick={() => setProfileView('settings')}
                  className="p-6 hover:bg-gray-50 transition-colors text-center group"
              >
                  <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">⚙️</div>
                  <div className="font-bold text-gray-800">{TEXTS.settings[lang]}</div>
                  <div className="text-sm text-gray-500">{TEXTS.editProfile[lang]}</div>
              </button>
          </div>

          <div className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">{TEXTS.myAds[lang]}</h2>
            {myListings.length > 0 ? (
                <div className="space-y-4">
                    {myListings.map(listing => (
                         <div key={listing.id} className="flex flex-col sm:flex-row items-center gap-4 p-4 border rounded-xl hover:shadow-md transition-all bg-white">
                             <img src={listing.imageUrl} className="w-full sm:w-24 h-24 object-cover rounded-lg" alt="ad thumbnail" />
                             <div className="flex-grow text-center sm:text-left rtl:sm:text-right">
                                 <h3 className="font-bold text-gray-900">{listing.title}</h3>
                                 <p className="text-primary-600 font-medium">{listing.price.toLocaleString()} SYP</p>
                                 <div className="flex items-center justify-center sm:justify-start gap-2 mt-2 text-xs text-gray-500">
                                     <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{TEXTS.active[lang]}</span>
                                     <span>{listing.postedAt}</span>
                                 </div>
                             </div>
                             <div className="flex gap-2">
                                 <button 
                                    onClick={() => handleEditListing(listing)}
                                    className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="Edit"
                                 >
                                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                 </button>
                                 <button 
                                    onClick={() => handleDeleteListing(listing.id)}
                                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"
                                 >
                                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                 </button>
                             </div>
                         </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                    <p className="text-gray-400 mb-4">{lang === 'en' ? 'You haven\'t posted any ads yet.' : 'لم تقم بنشر أي إعلانات بعد.'}</p>
                    <button 
                        onClick={handlePlaceAdClick}
                        className="text-primary-600 font-bold hover:underline"
                    >
                        {TEXTS.placeAd[lang]}
                    </button>
                </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderDetailView = () => (
     <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
           <button 
             onClick={() => setActiveListing(null)}
             className="mb-6 flex items-center text-primary-600 hover:underline font-medium"
           >
             <span className="text-xl mr-2 rtl:ml-2 rtl:mr-0">&larr;</span> 
             {showSavedOnly ? TEXTS.backToHome[lang] : TEXTS.backToListings[lang]}
           </button>

           <div className="bg-white rounded-2xl shadow-xl overflow-hidden lg:flex">
             <div className="lg:w-2/3 bg-gray-200 flex flex-col relative">
                <div className="h-96 w-full relative bg-black group cursor-pointer" onClick={() => setIsGalleryOpen(true)}>
                    <img 
                      src={getActiveImages()[selectedImageIndex]} 
                      className="w-full h-full object-contain transition-opacity duration-300" 
                      alt={activeListing?.title} 
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white bg-black/50 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm">
                            {lang === 'en' ? 'Click to expand' : 'انقر للتكبير'}
                        </span>
                    </div>
                </div>
                
                {getActiveImages().length > 1 && (
                  <div className="flex gap-2 p-2 bg-white overflow-x-auto no-scrollbar">
                      {getActiveImages().map((img, idx) => (
                          <button 
                            key={idx} 
                            onClick={() => setSelectedImageIndex(idx)}
                            className={`flex-shrink-0 h-20 w-20 rounded-lg overflow-hidden border-2 transition-all ${selectedImageIndex === idx ? 'border-primary-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
                          >
                              <img src={img} alt={`View ${idx}`} className="w-full h-full object-cover" />
                          </button>
                      ))}
                  </div>
                )}
             </div>
             
             <div className="lg:w-1/3 p-8 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h1 className="text-3xl font-bold text-gray-900 leading-tight">{activeListing?.title}</h1>
                  
                  <button 
                    onClick={() => activeListing && handleToggleSave(activeListing.id)}
                    className="p-3 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors flex-shrink-0 ml-2 rtl:mr-2 rtl:ml-0"
                    title={activeListing && savedIds.includes(activeListing.id) ? TEXTS.save[lang] : TEXTS.save[lang]}
                  >
                    <svg 
                      className={`w-8 h-8 transition-colors ${activeListing && savedIds.includes(activeListing.id) ? 'text-red-500 fill-current' : 'text-gray-400'}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>

                <div className="text-3xl font-bold text-primary-600 mb-6">
                  {activeListing?.price.toLocaleString()} <span className="text-lg text-gray-500">SYP</span>
                </div>

                <div className="space-y-4 mb-8 border-t border-b border-gray-100 py-6">
                  <div className="flex items-center text-gray-600">
                    <span className="w-6 text-center text-lg">📍</span>
                    <span className="font-medium capitalize mx-2">{activeListing?.location}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <span className="w-6 text-center text-lg">🏷️</span>
                    <span className="font-medium capitalize mx-2">{activeListing?.category}</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <span className="w-6 text-center text-lg">📅</span>
                    <span className="font-medium mx-2">{activeListing?.postedAt}</span>
                  </div>
                  
                  {activeListing?.category === 'motors' && (
                    <>
                       {activeListing.make && (
                        <div className="flex items-center text-gray-600">
                          <span className="w-6 text-center text-lg">🚗</span>
                          <span className="font-medium mx-2">{activeListing.make} {activeListing.model} {activeListing.year}</span>
                        </div>
                       )}
                    </>
                  )}

                   {activeListing?.category === 'properties' && (
                    <>
                       {activeListing.saleType && (
                        <div className="flex items-center text-gray-600">
                          <span className="w-6 text-center text-lg">🏠</span>
                          <span className="font-medium mx-2">{activeListing.saleType}</span>
                        </div>
                       )}
                       {activeListing.bedrooms && (
                        <div className="flex items-center text-gray-600">
                          <span className="w-6 text-center text-lg">🛏️</span>
                          <span className="font-medium mx-2">{activeListing.bedrooms} {TEXTS.bedrooms[lang]}</span>
                        </div>
                       )}
                       {activeListing.bathrooms && (
                        <div className="flex items-center text-gray-600">
                          <span className="w-6 text-center text-lg">🛁</span>
                          <span className="font-medium mx-2">{activeListing.bathrooms} {TEXTS.bathrooms[lang]}</span>
                        </div>
                       )}
                    </>
                  )}

                   {activeListing?.category === 'jobs' && (
                    <>
                       {activeListing.jobCategory && (
                        <div className="flex items-center text-gray-600">
                          <span className="w-6 text-center text-lg">💼</span>
                          <span className="font-medium mx-2">{activeListing.jobCategory}</span>
                        </div>
                       )}
                       {activeListing.jobSubCategory && (
                        <div className="flex items-center text-gray-600">
                          <span className="w-6 text-center text-lg">👨‍💻</span>
                          <span className="font-medium mx-2">{activeListing.jobSubCategory}</span>
                        </div>
                       )}
                    </>
                  )}
                </div>

                <div className="mb-8">
                  <h3 className="font-bold text-gray-900 mb-2 text-lg">{TEXTS.description[lang]}</h3>
                  <p className="text-gray-600 leading-relaxed">{activeListing?.description}</p>
                </div>

                <div className="mt-auto">
                  <a 
                    href={`https://wa.me/${activeListing?.phoneNumber?.replace(/\D/g,'') || ''}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white py-4 rounded-xl font-bold shadow-lg transition transform hover:-translate-y-1 flex justify-center items-center"
                  >
                    <span className="mr-2 rtl:ml-2 rtl:mr-0">
                      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                    </span>
                    {lang === 'en' ? 'Chat on WhatsApp' : 'تواصل عبر واتساب'}
                  </a>
                </div>
             </div>
           </div>
        </main>
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-24">
      <SplashScreen isLoading={isLoading} />

      {view === 'home' && (
          <Header 
            lang={lang} 
            setLang={setLang} 
            goHome={goHome}
          />
      )}

      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLoginSuccess}
        lang={lang}
      />
      
      {isGalleryOpen && activeListing && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center backdrop-blur-sm" onClick={() => setIsGalleryOpen(false)}>
          <button 
            onClick={() => setIsGalleryOpen(false)}
            className="absolute top-4 right-4 z-50 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          {getActiveImages().length > 1 && (
            <button 
              onClick={handleGalleryPrev}
              className="absolute left-4 z-50 p-4 text-white hover:text-primary-400 transition-colors"
            >
               <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
          )}

          <div className="w-full h-full max-w-6xl max-h-screen p-4 flex flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img 
              src={getActiveImages()[selectedImageIndex]} 
              className="max-w-full max-h-[90vh] object-contain shadow-2xl"
              alt="Full screen view"
            />
            {getActiveImages().length > 1 && (
               <div className="mt-4 text-white font-medium">
                  {selectedImageIndex + 1} / {getActiveImages().length}
               </div>
            )}
          </div>

          {getActiveImages().length > 1 && (
             <button 
              onClick={handleGalleryNext}
              className="absolute right-4 z-50 p-4 text-white hover:text-primary-400 transition-colors"
            >
               <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          )}
        </div>
      )}

      <>
          {showProfile ? (
            renderProfileView()
          ) : showAuction ? (
            renderAuctionView()
          ) : activeListing ? (
            renderDetailView()
          ) : view === 'home' ? (
            <>
              {!showSavedOnly && (
                <Hero 
                  lang={lang} 
                  searchTerm={searchTerm} 
                  setSearchTerm={setSearchTerm}
                  selectedCity={selectedCity}
                  setSelectedCity={setSelectedCity}
                />
              )}

              {!showSavedOnly && (
                <CategoryRail 
                  lang={lang} 
                  selectedCategory={selectedCategory}
                  onSelectCategory={handleCategorySelect}
                />
              )}

              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {!showSavedOnly && (
                  <div ref={adBannerRef}>
                    <AdBanner lang={lang} />
                  </div>
                )}

                {selectedCategory === 'motors' && !showSavedOnly && selectedBrand && !selectedModel && (
                  <BrandSelector 
                    lang={lang} 
                    selectedBrand={selectedBrand} 
                    onSelectBrand={(b) => {
                        if(b === selectedBrand) {
                             setSelectedBrand('');
                             setSelectedModel('');
                        } else {
                             setSelectedBrand(b);
                             setSelectedModel(''); 
                        }
                    }} 
                  />
                )}

                {!showSavedOnly && (
                  <div className="sticky top-16 z-40 bg-gray-50 py-2 -mx-4 px-4 sm:mx-0 sm:px-0 shadow-sm sm:shadow-none transition-all">
                    <FilterBar 
                      lang={lang}
                      category={selectedCategory}
                      filters={dynamicFilters}
                      onChange={handleFilterChange}
                      onClear={clearFilters}
                    />
                  </div>
                )}

                <div className="flex flex-col">
                  <div className="flex-grow">
                    <div className="flex items-center justify-between mb-6 mt-2">
                      <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                        {showSavedOnly ? (
                          <>
                            <span className="text-red-500 mr-2 rtl:ml-2 rtl:mr-0">❤️</span>
                            {TEXTS.savedItems[lang]}
                          </>
                        ) : (
                          selectedCategory ? (
                            selectedCategory === 'motors' && selectedBrand 
                                ? (selectedModel ? `${selectedBrand} ${selectedModel}` : `${selectedBrand}`) 
                                : (lang === 'en' ? 'Results' : 'النتائج')
                          ) : TEXTS.freshRecommendations[lang]
                        )}
                      </h2>
                      <span className="text-sm text-gray-500">
                        {filteredListings.length} {lang === 'en' ? 'items' : 'إعلان'}
                      </span>
                    </div>

                    {filteredListings.length > 0 ? (
                      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`}>
                        {filteredListings.map((item) => (
                          <ListingCard 
                            key={item.id} 
                            listing={item} 
                            lang={lang} 
                            onClick={() => setActiveListing(item)}
                            isSaved={savedIds.includes(item.id)}
                            onToggleSave={() => handleToggleSave(item.id)}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
                        <div className="text-6xl mb-4 opacity-50">
                          {showSavedOnly ? '💔' : '🔍'}
                        </div>
                        <h3 className="text-xl font-medium text-gray-600 mb-2">
                          {showSavedOnly ? TEXTS.noSaved[lang] : (lang === 'en' ? 'No results found.' : 'لا توجد نتائج.')}
                        </h3>
                        {showSavedOnly ? (
                          <button 
                            onClick={() => setShowSavedOnly(false)}
                            className="mt-2 text-primary-600 font-bold hover:underline"
                          >
                            {TEXTS.backToHome[lang]}
                          </button>
                        ) : (
                          <button 
                            onClick={() => {
                              clearFilters();
                              goHome();
                            }}
                            className="mt-4 text-primary-600 font-bold hover:underline"
                          >
                            {lang === 'en' ? 'Clear filters' : 'مسح التصفية'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </main>
            </>
          ) : null}
          
          <BottomNav 
            lang={lang}
            onPlaceAd={handlePlaceAdClick}
            onFavorites={handleToggleSavedView}
            onAccount={handleAccountClick}
            onHome={goHome}
            onAuction={handleAuctionClick}
            showSavedOnly={showSavedOnly}
          />
      </>
    </div>
  );
}

export default App;
