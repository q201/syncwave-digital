import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://naaztechsolutions.in';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/services`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    {
      url: `${BASE_URL}/digital-products`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    { url: `${BASE_URL}/blogs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/trends`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.85 },
    { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    {
      url: `${BASE_URL}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/terms-of-service`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];

  try {
    const [services, posts, categories, products, productCategories, trends] = await Promise.all([
      prisma.service.findMany({ select: { id: true, updatedAt: true } }),
      prisma.blogPost.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.blogCategory.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.digitalProduct.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.digitalProductCategory.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.trendItem.findMany({ select: { id: true, slug: true, updatedAt: true } }),
    ]);

    const serviceRoutes: MetadataRoute.Sitemap = services.map((s) => ({
      url: `${BASE_URL}/services/${s.id}`,
      lastModified: s.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
      url: `${BASE_URL}/blogs/category/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
      url: `${BASE_URL}/blogs/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

    const productCategoryRoutes: MetadataRoute.Sitemap = productCategories.map((c) => ({
      url: `${BASE_URL}/digital-products/category/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.75,
    }));

    const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
      url: `${BASE_URL}/digital-products/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    const trendRoutes: MetadataRoute.Sitemap = trends.map((t) => ({
      url: `${BASE_URL}/trends/${t.slug || t.id}`,
      lastModified: t.updatedAt,
      changeFrequency: 'daily',
      priority: 0.75,
    }));

    return [
      ...staticRoutes,
      ...serviceRoutes,
      ...categoryRoutes,
      ...postRoutes,
      ...productCategoryRoutes,
      ...productRoutes,
      ...trendRoutes,
    ];
  } catch {
    return staticRoutes;
  }
}
