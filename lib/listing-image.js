export function parseListingImageUrl(value) {
  const imageUrl = String(value || '').trim();
  if (!imageUrl) return { value: '' };
  if (imageUrl.length > 500) return { error: 'Image URL must be 500 characters or fewer.' };
  if (imageUrl.startsWith('/') && !imageUrl.startsWith('//')) return { value: imageUrl };

  try {
    const url = new URL(imageUrl);
    if (url.protocol === 'https:' && url.hostname) return { value: imageUrl };
  } catch {
    return { error: 'Use a site image path or a valid HTTPS image URL.' };
  }
  return { error: 'Use a site image path or a valid HTTPS image URL.' };
}
