import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

async function findTrend(slugOrId: string) {
  const byId = await prisma.trendItem.findUnique({ where: { id: slugOrId } });
  if (byId) return byId;
  return prisma.trendItem.findUnique({ where: { slug: slugOrId } });
}

function buildGoogleNewsUrl(title: string, region: string) {
  const hl = region === 'IN' ? 'en-IN' : 'en-US';
  const gl = region === 'IN' ? 'IN' : 'US';
  const ceid = `${gl}:en`;
  return `https://news.google.com/search?q=${encodeURIComponent(title)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trend = await findTrend(slug);
  if (!trend) {
    return { title: 'Trend Not Found | NaazTech Solutions' };
  }

  const regionLabel = trend.region === 'US' ? 'United States' : 'India';
  return {
    title: `${trend.title} — ${regionLabel} Trend & News | NaazTech Solutions`,
    description:
      trend.summary ||
      `Explore search volume, related queries, source coverage, and practical takeaways for "${trend.title}" (${regionLabel}).`,
    alternates: { canonical: `/trends/${trend.slug || trend.id}` },
    robots: { index: true, follow: true },
  };
}

export default async function TrendDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trend = await findTrend(slug);
  if (!trend) notFound();

  const relatedTrends = await prisma.trendItem.findMany({
    where: {
      id: { not: trend.id },
      OR: [{ region: trend.region }, { category: trend.category }],
    },
    orderBy: [{ featured: 'desc' }, { snapshotDate: 'desc' }, { createdAt: 'asc' }],
    take: 3,
    select: {
      id: true,
      slug: true,
      region: true,
      title: true,
      category: true,
      searchVolume: true,
      summary: true,
    },
  });

  const googleNewsUrl = buildGoogleNewsUrl(trend.title, trend.region);
  const contentParagraphs = trend.content
    ? trend.content
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <section
      className="section"
      style={{ paddingTop: 'calc(var(--nav-height) + 48px)', minHeight: '100vh' }}
    >
      <div className="container" style={{ maxWidth: 880 }}>
        {/* Back Breadcrumb */}
        <div style={{ marginBottom: 20 }}>
          <Link
            href="/trends"
            style={{
              fontSize: '0.88rem',
              fontWeight: 600,
              color: 'var(--color-accent)',
              textDecoration: 'none',
            }}
          >
            ← Back to Trends Hub
          </Link>
        </div>

        {/* Main Detail Card */}
        <article className="contact-form-card" style={{ padding: '36px 32px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge badge-saas">
                {trend.region === 'US' ? '🇺🇸 United States' : '🇮🇳 India'} · {trend.category}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                Snapshot {trend.snapshotDate}
              </span>
            </div>
            {trend.searchVolume && (
              <strong
                style={{
                  fontSize: '0.85rem',
                  color: 'var(--color-accent)',
                  background: 'var(--color-accent-light)',
                  padding: '4px 12px',
                  borderRadius: 999,
                }}
              >
                {trend.searchVolume} searches
              </strong>
            )}
          </div>

          <h1
            className="display-md"
            style={{ textTransform: 'capitalize', marginBottom: 12, lineHeight: 1.2 }}
          >
            {trend.title}
          </h1>

          {(trend.growth || trend.startedAt) && (
            <div
              style={{
                fontSize: '0.85rem',
                color: 'var(--color-text-muted)',
                marginBottom: 20,
              }}
            >
              {trend.growth && (
                <span style={{ color: '#15803d', fontWeight: 700, marginRight: 12 }}>
                  {trend.growth}
                </span>
              )}
              {trend.startedAt && <span>Started: {trend.startedAt}</span>}
            </div>
          )}

          {/* Summary */}
          {trend.summary && (
            <p
              style={{
                fontSize: '1.02rem',
                color: 'var(--color-text-secondary)',
                lineHeight: 1.7,
                marginBottom: 24,
              }}
            >
              {trend.summary}
            </p>
          )}

          {/* Original Source / News Links */}
          <div
            style={{
              padding: '18px 20px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-bg-alt)',
              border: '1px solid var(--color-border)',
              marginBottom: 24,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: 4 }}>
                📰 ORIGINAL SOURCE &amp; NEWS COVERAGE
              </div>
              <div style={{ fontSize: '0.92rem', color: 'var(--color-text)' }}>
                {trend.sourceUrl
                  ? trend.sourceName
                    ? `Reported by ${trend.sourceName}`
                    : 'View the original source article for this trend'
                  : 'Explore live news articles covering this trending topic'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {trend.sourceUrl && (
                <a
                  href={trend.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  {trend.sourceName ? `Read on ${trend.sourceName} ↗` : 'Original Source ↗'}
                </a>
              )}
              <a
                href={googleNewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={trend.sourceUrl ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm'}
              >
                Google News Coverage ↗
              </a>
            </div>
          </div>

          {/* Full Content Body */}
          {contentParagraphs.length > 0 && (
            <div style={{ marginBottom: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {contentParagraphs.map((para, idx) =>
                para.startsWith('## ') ? (
                  <h2 key={idx} style={{ fontSize: '1.25rem', fontWeight: 700, margin: '8px 0 0' }}>
                    {para.replace(/^##\s+/, '')}
                  </h2>
                ) : (
                  <p
                    key={idx}
                    style={{
                      fontSize: '0.96rem',
                      color: 'var(--color-text-secondary)',
                      lineHeight: 1.72,
                      margin: 0,
                    }}
                  >
                    {para}
                  </p>
                )
              )}
            </div>
          )}

          {/* Founder / Dev Takeaway */}
          {trend.takeaway && (
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-bg-alt)',
                borderLeft: '4px solid var(--color-accent)',
                marginBottom: 24,
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                💡 Founder / Dev Takeaway
              </div>
              <p
                style={{
                  fontSize: '0.92rem',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                {trend.takeaway}
              </p>
            </div>
          )}

          {/* Content Hook Idea */}
          {trend.hookIdea && (
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 'var(--radius-sm)',
                border: '1px dashed var(--color-border)',
                marginBottom: 24,
              }}
            >
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                🎬 Content Hook Idea
              </div>
              <p
                style={{
                  fontSize: '0.92rem',
                  color: 'var(--color-text-secondary)',
                  fontStyle: 'italic',
                  lineHeight: 1.55,
                  margin: 0,
                }}
              >
                {trend.hookIdea}
              </p>
            </div>
          )}

          {/* Related Search Breakdown */}
          {trend.breakdown.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--color-text-muted)',
                  marginBottom: 10,
                }}
              >
                RELATED SEARCH QUERIES
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {trend.breakdown.map((q) => (
                  <span
                    key={q}
                    style={{
                      fontSize: '0.8rem',
                      padding: '4px 12px',
                      borderRadius: 999,
                      background: 'var(--color-bg-alt)',
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-text-secondary)',
                    }}
                  >
                    {q}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', paddingTop: 12, borderTop: '1px solid var(--color-border)' }}>
            {trend.relatedLink && (
              <Link href={trend.relatedLink} className="btn btn-primary btn-sm">
                {trend.relatedLabel || 'Explore Related Guide →'}
              </Link>
            )}
            <Link href="/trends" className="btn btn-secondary btn-sm">
              All Trends
            </Link>
          </div>
        </article>

        {/* Related Trends */}
        {relatedTrends.length > 0 && (
          <div style={{ marginTop: 48 }}>
            <h2 className="display-sm" style={{ marginBottom: 20 }}>
              More Related Trends
            </h2>
            <div className="grid-3">
              {relatedTrends.map((rel) => (
                <article
                  key={rel.id}
                  className="product-card"
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 20 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span className="badge badge-saas">
                      {rel.region === 'US' ? '🇺🇸 US' : '🇮🇳 IN'} · {rel.category}
                    </span>
                    {rel.searchVolume && (
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-accent)' }}>
                        {rel.searchVolume}
                      </span>
                    )}
                  </div>
                  <h3
                    style={{
                      fontSize: '1rem',
                      fontWeight: 700,
                      margin: 0,
                      textTransform: 'capitalize',
                    }}
                  >
                    <Link
                      href={`/trends/${rel.slug || rel.id}`}
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      {rel.title}
                    </Link>
                  </h3>
                  {rel.summary && (
                    <p
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--color-text-secondary)',
                        lineHeight: 1.5,
                        margin: 0,
                        flex: 1,
                      }}
                    >
                      {rel.summary}
                    </p>
                  )}
                  <Link
                    href={`/trends/${rel.slug || rel.id}`}
                    className="btn btn-secondary btn-sm"
                    style={{ alignSelf: 'flex-start', marginTop: 4 }}
                  >
                    View Trend →
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
