import { getSiteUrl } from '@/lib/site';
import { connectDB } from '@/lib/mongodb';
import { Product } from '@/lib/models';

export const dynamic = 'force-dynamic';

const publicPages = [
  ['/', 1],
  ['/doctor', 0.9],
  ['/pharmacy', 0.8],
  ['/blood-bank', 0.7],
  ['/report', 0.7],
  ['/shop', 0.8],
  ['/family', 0.5],
  ['/insurance', 0.5],
  ['/caregiver', 0.5],
  ['/contact', 0.5],
];

export default async function sitemap() {
  const siteUrl = getSiteUrl();
  const staticPages = publicPages.map(([path, priority]) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority,
  }));
  await connectDB();
  const products = await Product.find({ active: true }).select('_id updatedAt').lean();
  return [
    ...staticPages,
    ...products.map((product) => ({
      url: new URL(`/shop/${product._id}`, siteUrl).toString(),
      lastModified: product.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.6,
    })),
  ];
}
