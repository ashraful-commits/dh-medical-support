import { connectDB } from '@/lib/mongodb';
import { Product } from '@/lib/models';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  if (!/^[a-f\d]{24}$/i.test(resolvedParams.id)) {
    return { title: 'Product not found', robots: { index: false, follow: false } };
  }

  await connectDB();
  const product = await Product.findOne({ _id: resolvedParams.id, active: true })
    .select('name description cover')
    .lean();
  if (!product) return { title: 'Product not found', robots: { index: false, follow: false } };

  const description = String(product.description || `Browse ${product.name} from DH Medical Support in Bangladesh.`)
    .replace(/\s+/g, ' ')
    .slice(0, 160);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/shop/${resolvedParams.id}` },
    openGraph: {
      type: 'website',
      title: product.name,
      description,
      images: product.cover ? [product.cover] : ['/logo.png'],
    },
  };
}

export default function ProductLayout({ children }) {
  return children;
}
