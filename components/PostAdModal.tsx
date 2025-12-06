import { supabase } from "../supabaseClient";
import React, { useState, useEffect } from 'react';
import { Language, Listing } from '../types';
import { TEXTS, CATEGORIES, CITIES, CAR_BRANDS } from '../constants';
import { generateAdDescription } from '../services/geminiService';

interface PostAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (listing: Listing) => void;
  lang: Language;
}

// 🔹 Supabase storage bucket name
const STORAGE_BUCKET = "listing-images";

export const PostAdModal: React.FC<PostAdModalProps> = ({ isOpen, onClose, onSubmit, lang }) => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [location, setLocation] = useState(CITIES[0].id);
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [make, setMake] = useState('');

  // Categories that do not allow images
  const NO_IMAGE_CATEGORIES = ['jobs', 'community'];
  const isImageAllowed = !NO_IMAGE_CATEGORIES.includes(category);

  // Reset images if category changes to one that doesn't support them
  useEffect(() => {
    if (!isImageAllowed) {
      setImages([]);
    }
    if (category !== 'motors') {
      setMake('');
    }
  }, [category, isImageAllowed]);

  if (!isOpen) return null;

  const handleAI = async () => {
    if (!title) return;
    setIsGenerating(true);
    const desc = await generateAdDescription(title, category, location, lang);
    setDescription(desc);
    setIsGenerating(false);
  };

  // 🔹 NEW: upload to Supabase and store public URLs (no more blob: URLs)
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target as HTMLInputElement;
    const files = Array.from(input.files ?? []) as File[];

    console.log("Selected files (modal):", files);
    if (files.length === 0) return;

    const uploadedUrls: string[] = [];

    for (const file of files) {
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${ext}`;
      const filePath = `listing-images/${fileName}`;

      const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file);

      if (error || !data) {
        console.error("Error uploading file to Supabase (modal):", error?.message);
        continue;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(data.path);

      uploadedUrls.push(publicUrl);
    }

    console.log("Uploaded URLs (modal):", uploadedUrls);

    if (uploadedUrls.length === 0) return;

    setImages(prev => [...prev, ...uploadedUrls]);

    // allow re-selecting the same file again
    input.value = "";
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newListing: Listing = {
      id: Date.now().toString(),
      title,
      price: Number(price),
      currency: 'SYP',
      location,
      category,
      phoneNumber,
      imageUrl: images.length > 0 ? images[0] : `https://picsum.photos/800/600?random=${Date.now()}`,
      images: images.length > 0 ? images : undefined,
      description,
      postedAt: lang === 'en' ? 'Just now' : 'الآن',
      createdAt: Date.now(),
      featured: true,
      make: category === 'motors' ? make : undefined,
    };
    onSubmit(newListing);
    onClose();
    // Reset form
    setTitle('');
    setPrice('');
    setPhoneNumber('');
    setDescription('');
    setImages([]);
    setMake('');
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={onClose}>
          <div className="absolute inset-0 bg-gray-900 opacity-75"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
          <form onSubmit={handleSubmit} className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <h3 className="text-2xl leading-6 font-bold text-gray-900 mb-6 text-center">
              {TEXTS.placeAd[lang]}
            </h3>

            <div className="space-y-4">
               
               {/* Category Selection - Moved up to affect UI */}
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.category[lang]}</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-2 border bg-white text-gray-900"
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{lang === 'en' ? c.nameEn : c.nameAr}</option>
                    ))}
                  </select>
                </div>

                {/* Car Brand Selection - Motors Only */}
               {category === 'motors' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.carBrand[lang]}</label>
                    <select 
                      value={make}
                      onChange={(e) => setMake(e.target.value)}
                      className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-2 border bg-white text-gray-900"
                    >
                      <option value="">{TEXTS.selectBrand[lang]}</option>
                      {CAR_BRANDS.map(brand => (
                        <option key={brand} value={brand}>{brand}</option>
                      ))}
                    </select>
                  </div>
               )}

               {/* Image Upload - Conditional */}
               {isImageAllowed && (
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{TEXTS.uploadImages[lang]}</label>
                    <div className="flex items-center space-x-4 overflow-x-auto pb-2 rtl:space-x-reverse no-scrollbar">
                      {/* Upload Button */}
                      <label className="flex-shrink-0 w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 bg-white">
                        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <span className="text-xs text-gray-500 mt-1">{TEXTS.addMore[lang]}</span>
                        <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
                      </label>

                      {/* Preview Images */}
                      {images.map((img, index) => (
                        <div key={index} className="relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border border-gray-200 bg-white">
                          <img src={img} alt="preview" className="w-full h-full object-cover" />
                          <button 
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-0 right-0 bg-red-500 text-white rounded-bl-lg p-1 hover:bg-red-600"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                 </div>
               )}

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.title[lang]}</label>
                <input 
                  required
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-2 border bg-white text-gray-900"
                />
              </div>

              {/* Location */}
              <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.location[lang]}</label>
                  <select 
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-2 border bg-white text-gray-900"
                  >
                    {CITIES.map(c => (
                      <option key={c.id} value={c.id}>{lang === 'en' ? c.nameEn : c.nameAr}</option>
                    ))}
                  </select>
              </div>

              {/* Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.price[lang]}</label>
                <div className="relative rounded-md shadow-sm">
                  <input 
                    required
                    type="number" 
                    inputMode="numeric"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 p-2 border pr-12 rtl:pr-2 rtl:pl-12 bg-white text-gray-900"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none rtl:right-auto rtl:left-0 rtl:pl-3">
                    <span className="text-gray-500 sm:text-sm">SYP</span>
                  </div>
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{TEXTS.phone[lang]}</label>
                <input 
                  required
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                  className="w-full border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 p-2 border rtl:text-left ltr:text-left bg-white text-gray-900"
                  placeholder="09..."
                />
              </div>

              {/* Description with AI */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700">{TEXTS.description[lang]}</label>
                  <button 
                    type="button"
                    onClick={handleAI}
                    disabled={!title || isGenerating}
                    className={`text-xs flex items-center font-semibold ${!title ? 'text-gray-300' : 'text-primary-600 hover:text-primary-700'}`}
                  >
                    <span className="mr-1 rtl:ml-1 rtl:mr-0">✨</span>
                    {isGenerating ? TEXTS.loadingAI[lang] : TEXTS.generateWithAI[lang]}
                  </button>
                </div>
                {!description && !isGenerating && (
                  <p className="text-xs text-gray-400 mb-2">{TEXTS.aiPrompt[lang]}</p>
                )}
                <textarea 
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-primary-500 focus:border-primary-500 p-2 border bg-white text-gray-900"
                ></textarea>
              </div>
            </div>

            <div className="mt-6 sm:flex sm:flex-row-reverse">
              <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none sm:ml-3 sm:w-auto rtl:ml-0 rtl:mr-3">
                {TEXTS.submit[lang]}
              </button>
              <button type="button" onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto rtl:ml-0 rtl:mr-3">
                {TEXTS.cancel[lang]}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
