'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

export interface PublicTrendItem {
  id: string;
  slug: string | null;
  region: string;
  title: string;
  searchVolume: string;
  category: string;
  startedAt: string | null;
  growth: string | null;
  breakdown: string[];
  summary: string | null;
  takeaway: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
  relatedLink: string | null;
  relatedLabel: string | null;
  hookIdea: string | null;
  snapshotDate: string;
  featured: boolean;
}

type RegionTab = 'ALL' | 'US' | 'IN' | 'OVERLAP';

const OVERLAP_KEYS = ['iran', 'al-nassr', 'al hilal', 'dubai'];

function isOverlapTrend(item: PublicTrendItem, allItems: PublicTrendItem[]): boolean {
  const norm = item.title.toLowerCase();
  const hay = [norm, ...item.breakdown.map((b) => b.toLowerCase())].join(' ');
  const otherRegion = item.region === 'US' ? 'IN' : 'US';
  const sameInOther = allItems.some(
    (other) => other.region === otherRegion && other.title.toLowerCase() === norm
  );
  if (sameInOther) return true;
  return OVERLAP_KEYS.some((k) => hay.includes(k));
}

export function TrendsExplorer({ items }: { items: PublicTrendItem[] }) {
  const [regionTab, setRegionTab] = useState<RegionTab>('ALL');
  const [category, setCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const item of items) set.add(item.category);
    return Array.from(set);
  }, [items]);

  const counts = useMemo(() => {
    const us = items.filter((i) => i.region === 'US').length;
    const ind = items.filter((i) => i.region === 'IN').length;
    const overlap = items.filter((i) => isOverlapTrend(i, items)).length;
    return { all: items.length, us, ind, overlap };
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (regionTab === 'US' && item.region !== 'US') return false;
      if (regionTab === 'IN' && item.region !== 'IN') return false;
      if (regionTab === 'OVERLAP' && !isOverlapTrend(item, items)) return false;
      if (category !== 'All' && item.category !== category) return false;
      return true;
    });
  }, [items, regionTab, category]);

  async function copyHook(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard unavailable in insecure context
    }
  }

  const tabs: { id: RegionTab; label: string }[] = [
    { id: 'ALL', label: `All (${counts.all})` },
    { id: 'US', label: `🇺🇸 United States (${counts.us})` },
    { id: 'IN', label: `🇮🇳 India (${counts.ind})` },
    { id: 'OVERLAP', label: `🔥 Global Overlap (${counts.overlap})` },
  ];

  return (
    <div>
      {/* Region Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          justifyContent: 'center',
          marginBottom: 18,
        }}
      >
        {tabs.map((t) => {
          const active = regionTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setRegionTab(t.id)}
              className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Category Filter Pills */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          flexWrap: 'wrap',
          justifyContent: 'center',
          marginBottom: 32,
        }}
      >
        {categories.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: active
                  ? '1px solid var(--color-accent)'
                  : '1px solid var(--color-border)',
                background: active ? 'var(--color-accent-light)' : 'var(--color-bg-card)',
                color: active ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="contact-form-card" style={{ textAlign: 'center', padding: 40 }}>
          <p style={{ color: 'var(--color-text-muted)', margin: 0 }}>
            No trends match the selected filters.
          </p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="product-card"
              style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 22 }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span className="badge badge-saas">
                  {item.region === 'US' ? '🇺🇸 US' : '🇮🇳 IN'} · {item.category}
                </span>
                {item.searchVolume && (
                  <strong
                    style={{
                      fontSize: '0.82rem',
                      color: 'var(--color-accent)',
                      background: 'var(--color-accent-light)',
                      padding: '3px 10px',
                      borderRadius: 999,
                    }}
                  >
                    {item.searchVolume}
                  </strong>
                )}
              </div>

              <h3
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  margin: 0,
                  textTransform: 'capitalize',
                  color: 'var(--color-text)',
                }}
              >
                <Link
                  href={`/trends/${item.slug || item.id}`}
                  style={{ color: 'inherit', textDecoration: 'none' }}
                >
                  {item.title}
                </Link>
              </h3>

              {(item.growth || item.startedAt) && (
                <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>
                  {item.growth && (
                    <span style={{ color: '#15803d', fontWeight: 600, marginRight: 8 }}>
                      {item.growth}
                    </span>
                  )}
                  {item.startedAt && <span>{item.startedAt}</span>}
                </div>
              )}

              {/* Why It's Trending Summary */}
              {item.summary && (
                <p
                  style={{
                    fontSize: '0.86rem',
                    color: 'var(--color-text-secondary)',
                    lineHeight: 1.55,
                    margin: 0,
                  }}
                >
                  {item.summary}
                </p>
              )}

              {/* Practical Takeaway */}
              {item.takeaway && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--color-bg-alt)',
                    borderLeft: '3px solid var(--color-accent)',
                    fontSize: '0.8rem',
                    lineHeight: 1.5,
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <strong style={{ color: 'var(--color-text)' }}>Founder / Dev Takeaway:</strong>{' '}
                  {item.takeaway}
                </div>
              )}

              {/* Creator Reel/Blog Hook */}
              {item.hookIdea && (
                <div
                  style={{
                    padding: '9px 11px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px dashed var(--color-border)',
                    fontSize: '0.76rem',
                    color: 'var(--color-text-muted)',
                    lineHeight: 1.45,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 4,
                      gap: 8,
                    }}
                  >
                    <strong style={{ color: 'var(--color-text)', fontSize: '0.72rem' }}>
                      🎬 Content Hook Idea
                    </strong>
                    <button
                      type="button"
                      onClick={() => void copyHook(item.id, item.hookIdea!)}
                      style={{
                        border: 'none',
                        background: 'none',
                        padding: 0,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: 'var(--color-accent)',
                        cursor: 'pointer',
                      }}
                    >
                      {copiedId === item.id ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>
                  <em>{item.hookIdea}</em>
                </div>
              )}

              {item.breakdown.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {item.breakdown.slice(0, 4).map((q) => (
                    <span
                      key={q}
                      style={{
                        fontSize: '0.7rem',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--color-bg-alt)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-text-muted)',
                      }}
                    >
                      {q}
                    </span>
                  ))}
                </div>
              )}

              {/* Dedicated Trend Page + Original Source Links */}
              <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Link
                  href={`/trends/${item.slug || item.id}`}
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  View Trend Details →
                </Link>
                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {item.sourceName ? `Source: ${item.sourceName} ↗` : 'Original Source ↗'}
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
