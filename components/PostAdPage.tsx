import { supabase } from "../supabaseClient";

import React, { useState, useEffect } from "react";
import { Language, Listing } from "../types";
import {
  CITIES,
  CATEGORIES,
  TEXTS,
  CAR_BRANDS,
  REGIONAL_SPECS,
  MOBILE_BRANDS,
  CAR_MODELS,
  PROPERTY_TRANSACTION_TYPES,
  JOB_CATEGORIES,
  CLASSIFIED_CATEGORIES,
} from "../constants";
import { generateAdDescription } from "../services/geminiService";

interface HeaderProps {
  onBack: () => void;
  title: string;
  lang: Language;
}

const Header: React.FC<HeaderProps> = ({ onBack, title, lang }) => (
  <div className="sticky top-0 bg-white border-b border-gray-200 px-4 h-16 flex items-center justify-between shadow-sm z-40">
    <button
      onClick={onBack}
      className="p-2 -ml-2 rtl:-mr-2 rtl:ml-0 text-gray-600 hover:bg-gray-50 rounded-full"
    >
      <svg
        className="w-6 h-6 rtl:rotate-180"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 19l-7-7 7-7"
        />
      </svg>
    </button>
    <h1 className="text-lg font-bold text-gray-900">{title}</h1>
    <div className="w-8"></div>
  </div>
);

interface PostAdPageProps {
  lang: Language;
  onSubmit: (listing: Listing) => void;
  onCancel: () => void;
  initialData?: Listing | null;
}

// Expanded Steps
type Step =
  | "city"
  | "category"
  // Motors
  | "brand-selection"
  | "model-selection"
  // Properties
  | "property-type-selection"
  // Jobs
  | "job-category-selection"
  | "job-subcategory-selection"
  // Classifieds
  | "classified-category-selection"
  // Mobile
  | "mobile-brand-selection"
  // Generic
  | "details"
  | "content"
  | "review";

export const PostAdPage: React.FC<PostAdPageProps> = ({
  lang,
  onSubmit,
  onCancel,
  initialData,
}) => {
  // If editing, start at review step so user can see what they have. Otherwise start at city.
  const [step, setStep] = useState<Step>(initialData ? "review" : "city");

  // Form State
  const [formData, setFormData] = useState<Partial<Listing>>(
    initialData || {
      images: [],
    }
  );

  // Search states
  const [brandSearch, setBrandSearch] = useState("");
  const [modelSearch, setModelSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState(""); // Generic Search

  // AI State
  const [isGenerating, setIsGenerating] = useState(false);

  // Upload progress (0–100). Null = no upload happening
const [uploadProgress, setUploadProgress] = useState<number | null>(null);


  // Years generation
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 41 }, (_, i) => currentYear - i);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  // Update Form Helper
  const updateForm = (key: keyof Listing, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  // Handle Category Select & Route
  const handleCategorySelect = (catId: string) => {
    updateForm("category", catId);

    if (catId === "motors") {
      setStep("brand-selection");
    } else if (catId === "properties") {
      setStep("property-type-selection");
    } else if (catId === "jobs") {
      setStep("job-category-selection");
    } else if (catId === "classifieds") {
      setStep("classified-category-selection");
    } else if (catId === "mobile") {
      setStep("mobile-brand-selection");
    } else {
      setStep("details");
    }
  };

  // Generic Selections
  const handleBrandSelect = (brand: string) => {
    updateForm("make", brand);
    setStep("model-selection");
  };

  const handleModelSelect = (model: string) => {
    updateForm("model", model);
    setStep("details");
  };

  const handlePropertyTypeSelect = (typeId: any) => {
    updateForm("saleType", typeId);
    setStep("details");
  };

  const handleJobCategorySelect = (cat: string) => {
    updateForm("jobCategory", cat);
    setStep("job-subcategory-selection");
  };

  const handleJobSubCategorySelect = (sub: string) => {
    updateForm("jobSubCategory", sub);
    setStep("details");
  };

  const STORAGE_BUCKET = "listing-images";

  const handleClassifiedCategorySelect = (cat: string) => {
    updateForm("classifiedCategory", cat);
    setStep("details");
  };

  const handleMobileBrandSelect = (brand: string) => {
    updateForm("mobileBrand", brand);
    setStep("details");
  };

  // Handle Image Upload
  // Handle Image Upload WITH simple progress
  const handleImageChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const input = e.target as HTMLInputElement;
    const files = Array.from(input.files ?? []) as File[];

    if (files.length === 0) return;

    setUploadProgress(0); // start progress
    const uploadedUrls: string[] = [];

    // Loop through files and upload one by one
    for (let index = 0; index < files.length; index++) {
      const file = files[index];
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${ext}`;
      const filePath = `listing-images/${fileName}`;

      const { data, error } = await supabase.storage
        .from("listing-images") // your bucket
        .upload(filePath, file);

      if (error || !data) {
        console.error("Error uploading file to Supabase:", error?.message);
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("listing-images").getPublicUrl(data.path);

      uploadedUrls.push(publicUrl);

      // Update progress: (uploaded so far / total) * 100
      const progress = Math.round(((index + 1) / files.length) * 100);
      setUploadProgress(progress);
    }

    if (uploadedUrls.length === 0) {
      setUploadProgress(null);
      return;
    }

    // ✅ Only Supabase URLs go into formData
    setFormData((prev) => {
      const existing = prev.images || [];
      const all = [...existing, ...uploadedUrls];

      return {
        ...prev,
        images: all,
        imageUrl: existing.length === 0 ? all[0] : prev.imageUrl,
      };
    });

    // allow re-selecting the same file
    input.value = "";
    setUploadProgress(null); // done
  };






  const removeImage = (index: number) => {
    setFormData((prev) => {
      const newImages = (prev.images || []).filter((_, i) => i !== index);
      return {
        ...prev,
        images: newImages,
        imageUrl: newImages.length > 0 ? newImages[0] : "",
      };
    });
  };

  const handleAI = async () => {
    if (!formData.title) return;
    setIsGenerating(true);
    const desc = await generateAdDescription(
      formData.title,
      formData.category || "General",
      formData.location || "",
      lang
    );
    updateForm("description", desc);
    setIsGenerating(false);
  };

  const handleSubmit = () => {
    const listing: Listing = {
      // If editing, keep original ID (from DB); for new ads let backend generate it
      id: initialData?.id || "",
      title: formData.title || "No Title",
      price: Number(formData.price) || 0,
      currency: "SYP",
      location: formData.location || "damascus",
      category: formData.category || "motors",
      imageUrl:
        formData.images?.[0] ||
        `https://picsum.photos/800/600?random=${Date.now()}`,
      images: formData.images,
      description: formData.description || "",
      postedAt:
        initialData?.postedAt || (lang === "en" ? "Just now" : "الآن"),
      createdAt: initialData?.createdAt || Date.now(),
      featured: initialData?.featured || true,
      phoneNumber: formData.phoneNumber,
      isMine: true,
      ...formData,
    };
    onSubmit(listing);
  };

  const areImagesAllowed = !["jobs", "community"].includes(
    formData.category || ""
  );

  const isStepDetailsValid = () => {
    if (!formData.price || !formData.phoneNumber) return false;

    if (formData.category === "motors") {
      return !!formData.make && !!formData.model && !!formData.year;
    }
    if (formData.category === "mobile") {
      return !!formData.mobileBrand && !!formData.mobileModel;
    }
    if (formData.category === "properties") {
      return !!formData.saleType && !!formData.area;
    }
    return true;
  };

  const getDetailsTitle = () => {
    switch (formData.category) {
      case "motors":
        return TEXTS.carDetails[lang];
      case "properties":
        return TEXTS.propertyDetails[lang];
      case "mobile":
        return TEXTS.mobileDetails[lang];
      case "jobs":
        return TEXTS.jobDetails[lang];
      case "classifieds":
        return TEXTS.classifiedDetails[lang];
      default:
        return TEXTS.itemDetails[lang];
    }
  };

  // Filtering logic
  const filteredBrands = [...CAR_BRANDS]
    .sort()
    .filter((b) => b.toLowerCase().includes(brandSearch.toLowerCase()));
  const availableModels =
    formData.make && CAR_MODELS[formData.make]
      ? CAR_MODELS[formData.make]
      : [];
  const filteredModels = availableModels.filter((m) =>
    m.toLowerCase().includes(modelSearch.toLowerCase())
  );

  // Determine header title
  const getHeaderTitle = () => {
    if (initialData) return lang === "en" ? "Edit Ad" : "تعديل الإعلان";
    return TEXTS.placeAd[lang];
  };

  // --- RENDER STEPS ---

  // STEP 1: CITY
  if (step === "city") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header onBack={onCancel} title={TEXTS.selectCity[lang]} lang={lang} />
        <div className="max-w-3xl mx-auto w-full p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CITIES.map((city) => (
            <button
              key={city.id}
              onClick={() => {
                updateForm("location", city.id);
                setStep("category");
              }}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 hover:ring-2 hover:ring-primary-100 transition-all text-left rtl:text-right flex items-center justify-between group"
            >
              <span className="text-lg font-medium text-gray-800 group-hover:text-primary-700">
                {lang === "en" ? city.nameEn : city.nameAr}
              </span>
              <span className="text-gray-300 group-hover:text-primary-500">
                →
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // STEP 2: CATEGORY
  if (step === "category") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          onBack={() => setStep("city")}
          title={TEXTS.selectCategory[lang]}
          lang={lang}
        />
        <div className="max-w-3xl mx-auto w-full p-4 grid grid-cols-2 gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategorySelect(cat.id)}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 hover:ring-2 hover:ring-primary-100 transition-all flex flex-col items-center justify-center gap-3 group aspect-square sm:aspect-auto sm:h-40"
            >
              <span className="text-4xl group-hover:scale-110 transition-transform">
                {cat.icon}
              </span>
              <span className="text-lg font-medium text-gray-800 group-hover:text-primary-700">
                {lang === "en" ? cat.nameEn : cat.nameAr}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // --- INTERMEDIATE STEPS ---

  // MOTORS: BRAND
  if (step === "brand-selection") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          onBack={() => setStep("category")}
          title={TEXTS.selectBrand[lang]}
          lang={lang}
        />
        <div className="max-w-4xl mx-auto w-full p-4">
          <div className="mb-6 sticky top-16 bg-gray-50 z-30 pb-2">
            <input
              type="text"
              placeholder={TEXTS.search[lang]}
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              className="w-full p-4 rounded-xl border border-gray-200 shadow-sm focus:ring-2 focus:ring-primary-500 outline-none text-lg bg-white text-gray-900"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pb-24">
            {filteredBrands.map((brand) => (
              <button
                key={brand}
                onClick={() => handleBrandSelect(brand)}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-all flex items-center justify-center h-20 group"
              >
                <span className="font-bold text-gray-800 group-hover:text-primary-700 text-center text-lg">
                  {brand}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // MOTORS: MODEL
  if (step === "model-selection") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          onBack={() => setStep("brand-selection")}
          title={`${formData.make} ${
            lang === "en" ? "Models" : "موديلات"
          }`}
          lang={lang}
        />
        <div className="max-w-3xl mx-auto w-full p-4">
          <div className="mb-6 sticky top-16 bg-gray-50 z-30 pb-2">
            <input
              type="text"
              placeholder={TEXTS.search[lang]}
              value={modelSearch}
              onChange={(e) => setModelSearch(e.target.value)}
              className="w-full p-4 rounded-xl border border-gray-200 shadow-sm focus:ring-2 focus:ring-primary-500 outline-none text-lg bg-white text-gray-900"
              autoFocus
            />
          </div>
          <div className="space-y-2 pb-24">
            {filteredModels.map((model) => (
              <button
                key={model}
                onClick={() => handleModelSelect(model)}
                className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 hover:bg-primary-50 transition-all flex justify-between items-center group"
              >
                <span className="font-bold text-gray-800 group-hover:text-primary-700">
                  {model}
                </span>
                <span className="text-gray-300 group-hover:text-primary-500">
                  →
                </span>
              </button>
            ))}
            <button
              onClick={() => handleModelSelect("Other")}
              className="w-full bg-gray-100 p-4 rounded-xl border border-dashed border-gray-300 hover:bg-gray-200 transition-all flex justify-between items-center mt-4"
            >
              <span className="font-medium text-gray-600">
                {TEXTS.other[lang]}
              </span>
              <span className="text-gray-400">→</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PROPERTIES: TYPE
  if (step === "property-type-selection") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          onBack={() => setStep("category")}
          title={TEXTS.selectTransactionType[lang]}
          lang={lang}
        />
        <div className="max-w-3xl mx-auto w-full p-4 space-y-4">
          {PROPERTY_TRANSACTION_TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => handlePropertyTypeSelect(t.id)}
              className="w-full bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 transition-all flex justify-between items-center group"
            >
              <span className="font-bold text-xl text-gray-800">
                {lang === "en" ? t.en : t.ar}
              </span>
              <span className="text-gray-300 group-hover:text-primary-500">
                →
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // JOBS: CATEGORY
  if (step === "job-category-selection") {
    const cats = Object.keys(JOB_CATEGORIES).filter((c) =>
      c.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          onBack={() => setStep("category")}
          title={TEXTS.selectJobCategory[lang]}
          lang={lang}
        />
        <div className="max-w-3xl mx-auto w-full p-4 pb-24">
          <input
            type="text"
            placeholder={TEXTS.search[lang]}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-4 rounded-xl border border-gray-200 shadow-sm mb-6 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-gray-900"
          />
          <div className="space-y-3">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => handleJobCategorySelect(c)}
                className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 transition-all flex justify-between items-center"
              >
                <span className="font-bold text-gray-800">{c}</span>
                <span className="text-gray-300">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // JOBS: SUB-CATEGORY
  if (step === "job-subcategory-selection") {
    const subs = (
      JOB_CATEGORIES[formData.jobCategory || ""] || []
    ).filter((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          onBack={() => setStep("job-category-selection")}
          title={TEXTS.selectJobSubCategory[lang]}
          lang={lang}
        />
        <div className="max-w-3xl mx-auto w-full p-4 pb-24">
          <input
            type="text"
            placeholder={TEXTS.search[lang]}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full p-4 rounded-xl border border-gray-200 shadow-sm mb-6 focus:ring-2 focus:ring-primary-500 outline-none bg-white text-gray-900"
          />
          <div className="space-y-3">
            {subs.map((s) => (
              <button
                key={s}
                onClick={() => handleJobSubCategorySelect(s)}
                className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 transition-all flex justify-between items-center"
              >
                <span className="font-bold text-gray-800">{s}</span>
                <span className="text-gray-300">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // CLASSIFIEDS: CATEGORY
  if (step === "classified-category-selection") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          onBack={() => setStep("category")}
          title={TEXTS.selectClassifiedCategory[lang]}
          lang={lang}
        />
        <div className="max-w-3xl mx-auto w-full p-4 pb-24 grid grid-cols-1 gap-3">
          {CLASSIFIED_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => handleClassifiedCategorySelect(c)}
              className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 transition-all flex justify-between items-center"
            >
              <span className="font-bold text-gray-800">{c}</span>
              <span className="text-gray-300">→</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // MOBILE: BRAND
  if (step === "mobile-brand-selection") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header
          onBack={() => setStep("category")}
          title={TEXTS.selectBrand[lang]}
          lang={lang}
        />
        <div className="max-w-3xl mx-auto w-full p-4 pb-24 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {MOBILE_BRANDS.map((b) => (
            <button
              key={b}
              onClick={() => handleMobileBrandSelect(b)}
              className="w-full bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:border-primary-500 transition-all flex justify-center items-center text-center"
            >
              <span className="font-bold text-gray-800">{b}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // STEP 4: DETAILS (The Form)
  if (step === "details") {
    const isMotors = formData.category === "motors";
    const isMobile = formData.category === "mobile";
    const isProperties = formData.category === "properties";
    const isJobs = formData.category === "jobs";
    const isClassifieds = formData.category === "classifieds";

    // Navigation logic
    const handleBack = () => {
      if (isMotors) return setStep("model-selection");
      if (isProperties) return setStep("property-type-selection");
      if (isJobs) return setStep("job-subcategory-selection");
      if (isClassifieds) return setStep("classified-category-selection");
      if (isMobile) return setStep("mobile-brand-selection");
      return setStep("category");
    };

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pb-24">
        <Header onBack={handleBack} title={getDetailsTitle()} lang={lang} />

        <div className="max-w-2xl mx-auto w-full p-6 space-y-6">
          {/* MOTORS FIELDS */}
          {isMotors && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {TEXTS.year[lang]}
                  </label>
                  <select
                    value={formData.year ?? ""}
                    onChange={(e) => updateForm("year", Number(e.target.value))}
                    className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                  >
                    <option value="">{TEXTS.year[lang]}</option>
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {TEXTS.kilometers[lang]}
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={formData.kilometers ?? ""}
                    onChange={(e) =>
                      updateForm("kilometers", Number(e.target.value))
                    }
                    className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {TEXTS.trim[lang]}
                </label>
                <input
                  type="text"
                  value={formData.trim ?? ""}
                  onChange={(e) => updateForm("trim", e.target.value)}
                  className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                  placeholder="e.g. GT, S-Line, Limited"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {TEXTS.regionalSpecs[lang]}
                </label>
                <select
                  value={formData.regionalSpec ?? ""}
                  onChange={(e) =>
                    updateForm("regionalSpec", e.target.value as string)
                  }
                  className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                >
                  <option value="">
                    {lang === "en" ? "Select Spec" : "اختر المواصفات"}
                  </option>
                  {REGIONAL_SPECS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {TEXTS.insured[lang]}
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="insured"
                      checked={formData.insurance === true}
                      onChange={() => updateForm("insurance", true)}
                      className="w-5 h-5 text-primary-600"
                    />
                    <span className="ml-2 rtl:mr-2">
                      {TEXTS.yes[lang]}
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="insured"
                      checked={formData.insurance === false}
                      onChange={() => updateForm("insurance", false)}
                      className="w-5 h-5 text-primary-600"
                    />
                    <span className="ml-2 rtl:mr-2">
                      {TEXTS.no[lang]}
                    </span>
                  </label>
                </div>
              </div>
            </>
          )}

          {/* PROPERTY FIELDS */}
          {isProperties && (
            <>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {TEXTS.propertyType[lang]}
                </label>
                <input
                  type="text"
                  disabled
                  value={
                    lang === "en"
                      ? PROPERTY_TRANSACTION_TYPES.find(
                          (t) => t.id === formData.saleType
                        )?.en ?? ""
                      : PROPERTY_TRANSACTION_TYPES.find(
                          (t) => t.id === formData.saleType
                        )?.ar ?? ""
                  }
                  className="w-full p-3 rounded-lg border border-gray-300 bg-gray-100 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {TEXTS.area[lang]}
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={formData.area ?? ""}
                  onChange={(e) =>
                    updateForm("area", Number(e.target.value))
                  }
                  className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {TEXTS.bedrooms[lang]}
                  </label>
                  <div className="flex gap-1 overflow-x-auto">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => updateForm("bedrooms", n)}
                        className={`w-10 h-10 rounded border ${
                          formData.bedrooms === n
                            ? "bg-primary-600 text-white"
                            : "bg-white text-gray-700"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {TEXTS.bathrooms[lang]}
                  </label>
                  <div className="flex gap-1 overflow-x-auto">
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        onClick={() => updateForm("bathrooms", n)}
                        className={`w-10 h-10 rounded border ${
                          formData.bathrooms === n
                            ? "bg-primary-600 text-white"
                            : "bg-white text-gray-700"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* MOBILE FIELDS */}
          {isMobile && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                {TEXTS.mobileModel[lang]}
              </label>
              <input
                type="text"
                value={formData.mobileModel ?? ""}
                onChange={(e) => updateForm("mobileModel", e.target.value)}
                className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
              />
            </div>
          )}

          {/* COMMON FIELDS: PRICE & PHONE */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              {TEXTS.price[lang]}
            </label>
            <div className="relative">
              <input
                type="number"
                inputMode="numeric"
                value={formData.price ?? ""}
                onChange={(e) => updateForm("price", e.target.value)}
                className="w-full p-3 rounded-lg border border-gray-300 pr-12 rtl:pr-3 rtl:pl-12 bg-white text-gray-900"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none rtl:right-auto rtl:left-0 rtl:pl-3">
                <span className="text-gray-500 font-bold">SYP</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              {TEXTS.phone[lang]}
            </label>
            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              value={formData.phoneNumber ?? ""}
              onChange={(e) =>
                updateForm(
                  "phoneNumber",
                  e.target.value.replace(/\D/g, "")
                )
              }
              className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
              placeholder="09..."
            />
          </div>

          <button
            disabled={!isStepDetailsValid()}
            onClick={() => setStep("content")}
            className="w-full bg-primary-600 disabled:bg-gray-300 text-white font-bold py-4 rounded-xl shadow-lg mt-8"
          >
            {TEXTS.next[lang]}
          </button>
        </div>
      </div>
    );
  }

  // STEP 5: CONTENT (Title, Desc, Images)
  if (step === "content") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pb-24">
        <Header
          onBack={() => setStep("details")}
          title={TEXTS.adDetails[lang]}
          lang={lang}
        />

        <div className="max-w-2xl mx-auto w-full p-6 space-y-6">
          {/* Image Upload */}
         {areImagesAllowed && (
  <div>
    <label className="block text-sm font-bold text-gray-700 mb-2">
      {TEXTS.uploadImages[lang]}
    </label>
    <div className="flex items-center space-x-4 overflow-x-auto pb-4 rtl:space-x-reverse no-scrollbar">
      {/* Upload button */}
      <label className="flex-shrink-0 w-24 h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white bg-gray-50 transition-colors">
        <span className="text-3xl text-gray-400">+</span>
        <span className="text-xs text-gray-500 mt-1">
          {TEXTS.addMore[lang]}
        </span>
        <input
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />
      </label>

      {/* Thumbnails */}
      {(formData.images || []).map((img, idx) => (
        <div
          key={idx}
          className="relative flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden shadow-sm"
        >
          <img
            src={img}
            className="w-full h-full object-cover"
            alt="upload"
          />
          <button
            type="button"
            onClick={() => removeImage(idx)}
            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      ))}
    </div>

    {/* Progress bar */}
    {uploadProgress !== null && (
      <div className="mt-2 w-full">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-2 bg-primary-500 transition-all"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {uploadProgress}% {lang === "en" ? "uploading..." : "جاري الرفع..."}
        </p>
      </div>
    )}
  </div>
)}


          {/* Title */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              {TEXTS.title[lang]}
            </label>
            <input
              type="text"
              value={formData.title ?? ""}
              onChange={(e) => updateForm("title", e.target.value)}
              className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
            />
          </div>

          {/* Description */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-bold text-gray-700">
                {TEXTS.description[lang]}
              </label>
              <button
                onClick={handleAI}
                disabled={isGenerating || !formData.title}
                className="text-xs font-bold text-primary-600 flex items-center bg-primary-50 px-2 py-1 rounded-full"
              >
                ✨{" "}
                {isGenerating
                  ? TEXTS.loadingAI[lang]
                  : TEXTS.generateWithAI[lang]}
              </button>
            </div>
            <textarea
              rows={6}
              value={formData.description ?? ""}
              onChange={(e) => updateForm("description", e.target.value)}
              className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
            />
          </div>

          {/* Motors Extra: Fuel & Transmission */}
          {formData.category === "motors" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {TEXTS.fuelType[lang]}
                </label>
                <select
                  value={formData.fuelType ?? ""}
                  onChange={(e) =>
                    updateForm("fuelType", e.target.value as Listing["fuelType"])
                  }
                  className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                >
                  <option value="">Select</option>
                  <option value="Petrol">{TEXTS.petrol[lang]}</option>
                  <option value="Diesel">{TEXTS.diesel[lang]}</option>
                  <option value="Hybrid">{TEXTS.hybrid[lang]}</option>
                  <option value="Electric">{TEXTS.electric[lang]}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  {TEXTS.transmission[lang]}
                </label>
                <select
                  value={formData.transmission ?? ""}
                  onChange={(e) =>
                    updateForm(
                      "transmission",
                      e.target.value as Listing["transmission"]
                    )
                  }
                  className="w-full p-3 rounded-lg border border-gray-300 bg-white text-gray-900"
                >
                  <option value="">Select</option>
                  <option value="Automatic">{TEXTS.automatic[lang]}</option>
                  <option value="Manual">{TEXTS.manual[lang]}</option>
                </select>
              </div>
            </div>
          )}

          <button
            onClick={() => setStep("review")}
            disabled={!formData.title || !formData.description}
            className="w-full bg-primary-600 disabled:bg-gray-300 text-white font-bold py-4 rounded-xl shadow-lg mt-8"
          >
            {TEXTS.review[lang]}
          </button>
        </div>
      </div>
    );
  }

  // STEP 6: REVIEW
  if (step === "review") {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col pb-24">
        <Header
          onBack={() => setStep("content")}
          title={TEXTS.summary[lang]}
          lang={lang}
        />

        <div className="max-w-2xl mx-auto w-full p-6 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {TEXTS.listingSummary[lang]}
            </h2>

            <div className="space-y-4">
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">
                  {TEXTS.title[lang]}
                </span>
                <span className="font-bold text-gray-900 text-right">
                  {formData.title}
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">
                  {TEXTS.price[lang]}
                </span>
                <span className="font-bold text-primary-600">
                  {Number(formData.price ?? 0).toLocaleString()} SYP
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">
                  {TEXTS.location[lang]}
                </span>
                <span className="font-bold text-gray-900 capitalize">
                  {formData.location}
                </span>
              </div>
              {formData.category === "motors" && (
                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-500">
                    {TEXTS.carDetails[lang]}
                  </span>
                  <span className="font-bold text-gray-900">
                    {formData.make} {formData.model} {formData.year}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">
                  {TEXTS.phone[lang]}
                </span>
                <span className="font-bold text-gray-900">
                  {formData.phoneNumber}
                </span>
              </div>
            </div>

            {formData.images && formData.images.length > 0 && (
              <div className="mt-4">
                <p className="text-sm text-gray-500 mb-2">
                  {formData.images.length} Images
                </p>
                <div className="flex gap-2 overflow-x-auto">
                  {formData.images.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      className="w-16 h-16 rounded-lg object-cover"
                      alt="thumb"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl shadow-xl hover:bg-primary-700 transition-transform active:scale-95"
          >
            {initialData ? "Update Listing" : TEXTS.postNow[lang]}
          </button>
        </div>
      </div>
    );
  }

  return null;
};
