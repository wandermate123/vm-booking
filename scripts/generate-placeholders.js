// Script to generate placeholder images
// Run with: node scripts/generate-placeholders.js

const fs = require('fs');
const path = require('path');

// Create placeholder images directory if it doesn't exist
const placeholderDir = path.join(__dirname, '..', 'public', 'images', 'placeholders');

if (!fs.existsSync(placeholderDir)) {
  fs.mkdirSync(placeholderDir, { recursive: true });
}

// List of placeholder images to create
const placeholders = [
  // Villa Images
  { name: 'villa-default.jpg', width: 800, height: 600, color: '#4A90E2' },
  { name: 'villa-1.jpg', width: 800, height: 600, color: '#7ED321' },
  { name: 'villa-2.jpg', width: 800, height: 600, color: '#F5A623' },
  { name: 'villa-3.jpg', width: 800, height: 600, color: '#D0021B' },
  
  // Safari Images
  { name: 'safari-morning.jpg', width: 800, height: 600, color: '#50E3C2' },
  { name: 'safari-evening.jpg', width: 800, height: 600, color: '#B8E986' },
  { name: 'safari-full-day.jpg', width: 800, height: 600, color: '#F8E71C' },
  { name: 'safari-bird-watching.jpg', width: 800, height: 600, color: '#BD10E0' },
  
  // Package Images
  { name: 'package-default.jpg', width: 600, height: 400, color: '#9013FE' },
  { name: 'package-premium.jpg', width: 600, height: 400, color: '#417505' },
  { name: 'package-luxury.jpg', width: 600, height: 400, color: '#FF6900' },
  
  // General Images
  { name: 'hero-background.jpg', width: 1920, height: 1080, color: '#00D4AA' },
  { name: 'logo.png', width: 200, height: 100, color: '#000000' },
  { name: 'favicon.ico', width: 32, height: 32, color: '#000000' },
  
  // Gallery Images
  { name: 'gallery-1.jpg', width: 800, height: 600, color: '#FF6B6B' },
  { name: 'gallery-2.jpg', width: 800, height: 600, color: '#4ECDC4' },
  { name: 'gallery-3.jpg', width: 800, height: 600, color: '#45B7D1' },
  { name: 'gallery-4.jpg', width: 800, height: 600, color: '#96CEB4' },
  { name: 'gallery-5.jpg', width: 800, height: 600, color: '#FFEAA7' },
  { name: 'gallery-6.jpg', width: 800, height: 600, color: '#DDA0DD' },
];

// Create SVG placeholder images
const createSVGPlaceholder = (name, width, height, color) => {
  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${color}"/>
    <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="24" fill="white" text-anchor="middle" dy=".3em">${name.replace(/\.(jpg|png|ico)$/, '')}</text>
  </svg>`;
  
  const filePath = path.join(placeholderDir, name.replace(/\.(jpg|png|ico)$/, '.svg'));
  fs.writeFileSync(filePath, svg);
  console.log(`Created: ${filePath}`);
};

// Create placeholder files
placeholders.forEach(placeholder => {
  const filePath = path.join(placeholderDir, placeholder.name);
  
  // Create a simple text file as placeholder
  const content = `Placeholder for ${placeholder.name}
Dimensions: ${placeholder.width}x${placeholder.height}
Color: ${placeholder.color}

Replace this file with your actual image.
Recommended format: ${placeholder.name.endsWith('.ico') ? 'ICO' : placeholder.name.endsWith('.png') ? 'PNG' : 'JPG'}
Recommended size: ${placeholder.width}x${placeholder.height} pixels`;
  
  fs.writeFileSync(filePath, content);
  console.log(`Created placeholder: ${filePath}`);
  
  // Also create SVG version for preview
  createSVGPlaceholder(placeholder.name, placeholder.width, placeholder.height, placeholder.color);
});

console.log('\n✅ Placeholder images created successfully!');
console.log('📁 Location: public/images/placeholders/');
console.log('📝 Replace the placeholder files with your actual images.');
console.log('📋 See README.md in the placeholders directory for guidelines.');
