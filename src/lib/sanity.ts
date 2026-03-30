import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import type { SanityClient } from '@sanity/client';
export const client = createClient({
  projectId: 'if8yml01', // Your Project ID
  dataset: 'production', // Your Dataset
  useCdn: false,
  ignoreBrowserTokenWarning: true,
  apiVersion: '2024-03-11',// Use a recent API version
 token: 'skXJQiLdb1rCwArEmhtikiwIfQ7W6vMo7Cii8RLkhlmvLE3I5JY0UWd0v26HfdcfO5CgAtzy13p5UNQr0tBCOejQVYRo0Ac2rKQIkK2idPfUGA39o7bRSGeWz7hkK0JQEp0EXq9IfJtku5olKqxlljAHf9aqS95quYWhAEUDSLvm4pNLEaF7' // Only needed for authenticated requests (mutations)
});

const builder = imageUrlBuilder(client);

export const urlFor = (source: any) => {
  return source ? builder.image(source) : null; // Return the builder instance for chaining or null
};