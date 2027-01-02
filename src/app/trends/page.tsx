import type { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { TrendsExplorer } from '@/components/TrendsExplorer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Trends Hub — US & India Search Trends & Tech Angles | NaazTech Solutions',
  description:
    'Curated US and India Google Trends snapshots, global topic overlaps, and related AI, SaaS, and engineering insights from NaazTech Solutions.',
  alternates: { canonical: '/trends' },
  robots: { index: true, follow: true },
};

const TREND_BLOG_SLUGS = [
  '2027-payroll-tax-automation-saas-guide',
  'scaling-live-sports-apps-1m-concurrent-users',
  'realtime-ai-news-alert-pipelines-rag',
  'turn-google-trends-csv-into-content-with-ai',
];

export default async function TrendsPage() {
  const [trends, relatedBlogs] = await Promise.all([
    prisma.trendItem.findMany({
      orderBy: [{ featured: 'desc' }, { snapshotDate: 'desc' }, { createdAt: 'asc' }],
    }),
    prisma.blogPost.findMany({
      where: { slug: { in: TREND_BLOG_SLUGS }, published: true },
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        coverIcon: true,
        readTime: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const latestDate = trends[0]?.snapshotDate || '2027-01-02';

  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 48px)', minHeight: '100vh' }}
    >
      <div className="container">
        <div className="section-header" style={{ maxWidth: 760, margin: '0 auto 36px' }}>
          <div className="section-eyebrow">Trends Hub · Snapshot {latestDate}</div>
          <h1 className="display-lg">
            US &amp; India <span className="gradient-text">Search Trends</span>
          </h1>
          <p className="section-subtitle">
            Curated daily snapshots from Google Trends across the United States and India — plus
            the AI, SaaS, and content angles you can build from them.
          </p>
        </div>

        <TrendsExplorer
          items={trends.map((t) => ({
            id: t.id,
            slug: t.slug,
            region: t.region,
            title: t.title,
            searchVolume: t.searchVolume,
            category: t.category,
            startedAt: t.startedAt,
            growth: t.growth,
            breakdown: t.breakdown,
            summary: t.summary,
            takeaway: t.takeaway,
            sourceName: t.sourceName,
            sourceUrl: t.sourceUrl,
            relatedLink: t.relatedLink,
            relatedLabel: t.relatedLabel,
            hookIdea: t.hookIdea,
            snapshotDate: t.snapshotDate,
            featured: t.featured,
          }))}
        />

        {/* Related Trend-Connected Blogs */}
        {relatedBlogs.length > 0 && (
          <div style={{ marginTop: 64 }}>
            <div className="section-header" style={{ maxWidth: 700, margin: '0 auto 32px' }}>
              <div className="section-eyebrow">From Trends to Engineering</div>
              <h2 className="display-md">Related Tech &amp; AI Insights</h2>
              <p className="section-subtitle">
                How we turn today&apos;s biggest search spikes into practical software, AI, and
                growth guides.
              </p>
            </div>
            <div className="grid-3">
              {relatedBlogs.map((post) => (
                <article
                  key={post.id}
                  className="product-card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 24 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span className="badge badge-saas">
                      {post.coverIcon} {post.category}
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      {post.readTime}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>
                    <Link
                      href={`/blogs/${post.slug}`}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p
                    style={{
                      fontSize: '0.88rem',
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.55,
                      flex: 1,
                      margin: 0,
                    }}
                  >
                    {post.excerpt}
                  </p>
                  <Link
                    href={`/blogs/${post.slug}`}
                    className="btn btn-secondary btn-sm"
                    style={{ alignSelf: 'flex-start', marginTop: 6 }}
                  >
                    Read Article →
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Store CTA */}
        <div
          className="contact-form-card"
          style={{
            marginTop: 56,
            textAlign: 'center',
            padding: '40px 24px',
            background: 'var(--color-bg-alt)',
          }}
        >
          <h2 className="display-sm" style={{ marginBottom: 8 }}>
            Turn Daily Trends Into Content &amp; Products Faster
          </h2>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: 560, margin: '0 auto 20px' }}>
            Explore our ready-to-use AI Prompt Packs, Reels &amp; Shorts Bundles, Invoice Toolkits,
            and Next.js SaaS Boilerplates.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/digital-products" className="btn btn-primary">
              Browse Digital Store →
            </Link>
            <Link href="/blogs" className="btn btn-secondary">
              Read All Blogs
            </Link>
            <Link href="/services#quote-calculator" className="btn btn-secondary">
              Get a Custom Quote
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
