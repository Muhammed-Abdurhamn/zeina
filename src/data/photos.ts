// Photo keys used in db.json → bundled assets. Keys without their own file fall back to a stand-in
// until the generated image is dropped into assets/images/photos/<key>.jpg and listed here.
const salon = require('@/assets/images/photos/salon.jpg');
const bridal = require('@/assets/images/photos/bridal.jpg');
const makeup = require('@/assets/images/photos/makeup.jpg');
const nails = require('@/assets/images/photos/nails.jpg');
const spa = require('@/assets/images/photos/spa.jpg');

export const PHOTOS: Record<string, number> = {
  salon,
  bridal,
  makeup,
  nails,
  spa,
  'avatar-nour': makeup,
  'provider-layla': salon,
  'provider-mariam': makeup,
  'provider-nadine': bridal,
  'provider-serenity': spa,
  'provider-salma': nails,
  'provider-hana': nails,
  'service-blowdry': salon,
  'service-waves': bridal,
  'service-updo': spa,
  'service-glam': makeup,
  'service-bridal': bridal,
  'service-massage': spa,
  'service-facial': spa,
  'service-nails': nails,
  // Flow 05 stand-ins until the real photos arrive.
  'wedding-hero': bridal,
  'kids-party': spa,
};

export const photo = (key: string) => PHOTOS[key] ?? salon;
