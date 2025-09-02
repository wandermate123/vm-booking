// Image Placeholder Management
// Replace these placeholder paths with your actual image paths

export const IMAGE_PLACEHOLDERS = {
  // Villa Images
  VILLA_DEFAULT: '/images/placeholders/villa-default.jpg',
  VILLA_1: '/images/placeholders/villa-1.jpg',
  VILLA_2: '/images/placeholders/villa-2.jpg',
  VILLA_3: '/images/placeholders/villa-3.jpg',
  
  // Safari Images
  SAFARI_MORNING: '/images/placeholders/safari-morning.jpg',
  SAFARI_EVENING: '/images/placeholders/safari-evening.jpg',
  SAFARI_FULL_DAY: '/images/placeholders/safari-full-day.jpg',
  SAFARI_BIRD_WATCHING: '/images/placeholders/safari-bird-watching.jpg',
  
  // Package Images
  PACKAGE_DEFAULT: '/images/placeholders/package-default.jpg',
  PACKAGE_PREMIUM: '/images/placeholders/package-premium.jpg',
  PACKAGE_LUXURY: '/images/placeholders/package-luxury.jpg',
  
  // General Images
  HERO_BACKGROUND: '/images/placeholders/hero-background.jpg',
  LOGO: '/images/placeholders/logo.png',
  FAVICON: '/images/placeholders/favicon.ico',
  
  // Gallery Images
  GALLERY_1: '/images/placeholders/gallery-1.jpg',
  GALLERY_2: '/images/placeholders/gallery-2.jpg',
  GALLERY_3: '/images/placeholders/gallery-3.jpg',
  GALLERY_4: '/images/placeholders/gallery-4.jpg',
  GALLERY_5: '/images/placeholders/gallery-5.jpg',
  GALLERY_6: '/images/placeholders/gallery-6.jpg',
  
  // Amenity Icons
  ICON_WIFI: '/images/placeholders/icon-wifi.svg',
  ICON_POOL: '/images/placeholders/icon-pool.svg',
  ICON_PARKING: '/images/placeholders/icon-parking.svg',
  ICON_RESTAURANT: '/images/placeholders/icon-restaurant.svg',
  ICON_SPA: '/images/placeholders/icon-spa.svg',
  ICON_GYM: '/images/placeholders/icon-gym.svg',
} as const;

// Fallback to Pexels images if placeholders don't exist
export const FALLBACK_IMAGES = {
  VILLA_DEFAULT: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
  VILLA_1: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800',
  VILLA_2: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
  VILLA_3: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
} as const;

// Helper function to get image with fallback
export const getImageWithFallback = (placeholderKey: keyof typeof IMAGE_PLACEHOLDERS, fallbackKey?: keyof typeof FALLBACK_IMAGES): string => {
  // In development, you can check if the placeholder exists
  // For now, we'll use the fallback images
  return fallbackKey ? FALLBACK_IMAGES[fallbackKey] : IMAGE_PLACEHOLDERS[placeholderKey];
};

// Villa image mapping
export const VILLA_IMAGES = {
  'villa-1': getImageWithFallback('VILLA_1', 'VILLA_1'),
  'villa-2': getImageWithFallback('VILLA_2', 'VILLA_2'),
  'villa-3': getImageWithFallback('VILLA_3', 'VILLA_3'),
  'default': getImageWithFallback('VILLA_DEFAULT', 'VILLA_DEFAULT'),
} as const;

// Safari image mapping
export const SAFARI_IMAGES = {
  'morning-safari': getImageWithFallback('SAFARI_MORNING'),
  'evening-safari': getImageWithFallback('SAFARI_EVENING'),
  'full-day-safari': getImageWithFallback('SAFARI_FULL_DAY'),
  'bird-watching': getImageWithFallback('SAFARI_BIRD_WATCHING'),
} as const;
