import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

function readJson<T>(relativePath: string): T {
  const fullPath = path.join(process.cwd(), relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

interface RawProduct {
  id: string;
  name: string;
  tagline: string;
  category: string;
  categoryLabel: string;
  description: string;
  features: string[];
  tech: string[];
  pricing: unknown;
  rating: number;
  clients: number;
  image?: string;
  featured?: boolean;
}

interface RawOrder {
  id: string;
  clientName: string;
  clientEmail: string;
  productId?: string;
  productName: string;
  plan: string;
  amount: string;
  date: string;
  status: string;
}

interface RawUser {
  id: string;
  name: string;
  email: string;
  plan: string;
  country: string;
  joined: string;
  status: string;
}

interface RawMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  status: string;
}

async function main() {
  console.log('Seeding NaazTech Solutions PostgreSQL database...');

  // 1. Admin account
  const adminEmail = process.env.ADMIN_EMAIL || 'quasim@naaztechsolutions.in';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: UserRole.ADMIN },
    create: {
      email: adminEmail,
      name: 'Quasim Ali (Admin)',
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      country: 'India',
      company: 'NaazTech Solutions',
      plan: 'enterprise',
      status: 'Active',
      joined: new Date().toISOString().split('T')[0],
    },
  });

  // 2. Services
  const services = readJson<RawProduct[]>('data/products.json');
  for (const s of services) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: {
        name: s.name,
        tagline: s.tagline,
        category: s.category,
        categoryLabel: s.categoryLabel,
        description: s.description,
        features: s.features,
        tech: s.tech,
        pricing: s.pricing as object,
        rating: s.rating,
        clients: s.clients,
        image: s.image || 'saas',
        featured: Boolean(s.featured),
      },
      create: {
        id: s.id,
        name: s.name,
        tagline: s.tagline,
        category: s.category,
        categoryLabel: s.categoryLabel,
        description: s.description,
        features: s.features,
        tech: s.tech,
        pricing: s.pricing as object,
        rating: s.rating,
        clients: s.clients,
        image: s.image || 'saas',
        featured: Boolean(s.featured),
      },
    });
  }
  console.log(`Seeded ${services.length} services.`);

  // 3. Legacy Users
  const users = readJson<RawUser[]>('data/users.json');
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        id: u.id,
        name: u.name,
        email: u.email,
        plan: u.plan || 'starter',
        country: u.country || null,
        joined: u.joined || null,
        status: u.status || 'Active',
        role: UserRole.CUSTOMER,
      },
    });
  }
  console.log(`Seeded ${users.length} customer users.`);

  // 4. Orders
  const orders = readJson<RawOrder[]>('data/orders.json');
  for (const o of orders) {
    const serviceExists = o.productId
      ? await prisma.service.findUnique({ where: { id: o.productId }, select: { id: true } })
      : null;

    await prisma.order.upsert({
      where: { id: o.id },
      update: {},
      create: {
        id: o.id,
        clientName: o.clientName,
        clientEmail: o.clientEmail,
        serviceId: serviceExists ? o.productId : null,
        serviceName: o.productName,
        plan: o.plan,
        amount: o.amount,
        date: o.date,
        status: o.status,
      },
    });
  }
  console.log(`Seeded ${orders.length} orders.`);

  // 5. Messages
  const messages = readJson<RawMessage[]>('data/messages.json');
  for (const m of messages) {
    await prisma.message.upsert({
      where: { id: m.id },
      update: {},
      create: {
        id: m.id,
        name: m.name,
        email: m.email,
        subject: m.subject,
        message: m.message,
        date: m.date,
        status: m.status,
      },
    });
  }
  console.log(`Seeded ${messages.length} messages.`);

  // 6. Blog Categories (scalable taxonomy)
  const blogCategories = [
    {
      slug: 'ai-rag',
      name: 'AI & RAG',
      description: 'Production RAG pipelines, vector search, LLM orchestration, and AI agent engineering.',
      icon: '🤖',
    },
    {
      slug: 'engineering',
      name: 'Engineering',
      description: 'Full-stack architecture, Next.js, PostgreSQL, Prisma, and system design deep dives.',
      icon: '⚡',
    },
    {
      slug: 'saas-platforms',
      name: 'SaaS & Platforms',
      description: 'Multi-tenant SaaS, LMS platforms, CRM/ERP workflows, and scalable product engineering.',
      icon: '🎓',
    },
    {
      slug: 'cloud-devops',
      name: 'Cloud & DevOps',
      description: 'Docker, Kubernetes, CI/CD automation, cloud migrations, and infrastructure hardening.',
      icon: '⚙️',
    },
    {
      slug: 'web-mobile',
      name: 'Web & Mobile',
      description: 'Modern React, Next.js, React Native, UI/UX patterns, and performance optimization.',
      icon: '📱',
    },
  ];

  const categoryIdByName = new Map<string, string>();
  for (const cat of blogCategories) {
    const saved = await prisma.blogCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
      },
      create: cat,
    });
    categoryIdByName.set(cat.name, saved.id);
  }
  console.log(`Seeded ${blogCategories.length} blog categories.`);

  // 7. Blog Posts
  const blogPosts = [
    {
      slug: 'building-production-rag-pipelines',
      title: 'Building Production-Ready RAG Pipelines for Enterprise Data',
      excerpt:
        'A practical architectural guide to chunking strategies, hybrid vector search, reranking, and evaluation metrics that keep hallucination rates low.',
      content: `Retrieval-Augmented Generation (RAG) has quickly moved from prototype notebooks to mission-critical enterprise search and support systems. Yet most teams discover that wiring an LLM to a vector database is only 20% of the work.

## 1. Document Ingestion & Smart Chunking
Fixed-size character chunks often split tables, headings, and clauses right down the middle. Instead, prefer structure-aware chunking:
- Respect Markdown/HTML headings and PDF layout boundaries.
- Attach rich metadata (source URL, department, effective date, access tier) to every chunk.
- Keep a small overlap window (10–15%) so cross-sentence references stay intact.

## 2. Hybrid Retrieval Beats Pure Vectors
Dense embeddings excel at semantic similarity, while BM25 excels at exact part numbers, SKUs, and legal terms. Combining both with Reciprocal Rank Fusion (RRF) consistently improves recall on real business documents.

## 3. Rerank Before You Generate
Pull the top 25–40 candidates from hybrid search, then pass them through a lightweight cross-encoder reranker to pick the top 5–8 passages. Your LLM gets sharper context and lower token bills.

## 4. Measure Faithfulness & Answer Relevance
Automate regression tests with a golden QA set before changing prompts, embedding models, or chunk sizes. Track retrieval recall, citation accuracy, and latency percentiles just like any other backend service.

Ready to deploy a secure RAG system on your private data? Reach out to the NaazTech Solutions engineering team.`,
      coverIcon: '🤖',
      coverImage: '/images/blogs/rag-pipelines.svg',
      category: 'AI & RAG',
      tags: ['RAG', 'LLMs', 'PostgreSQL', 'pgvector', 'Python'],
      authorName: 'Mohammad Uzair',
      authorRole: 'Junior AI Engineer',
      readTime: '6 min read',
      published: true,
      featured: true,
    },
    {
      slug: 'migrating-express-to-nextjs-postgres',
      title: 'Why We Migrated NaazTech Solutions from Static Express to Next.js & PostgreSQL',
      excerpt:
        'How unifying SSR frontend, API route handlers, Prisma ORM, and Auth.js under one server simplifies deployment and improves SEO.',
      content: `As a growing software agency, starting with a lightweight Express server and JSON files helped us ship quickly. Once customer accounts, blogs, and admin workflows entered the roadmap, we moved to a unified Next.js + PostgreSQL stack.

## One Server, Full SSR
With the Next.js App Router, every public page renders on the server with fresh database data and accurate SEO metadata — while API routes live right alongside the UI under \`/api/*\`.

## Real Relational Storage with PostgreSQL & Prisma
Replacing flat JSON files with PostgreSQL eliminates race conditions during concurrent writes and unlocks relational queries, proper indexing, and transactional updates via Prisma.

## Built-In Customer Auth & Google OAuth
Using Auth.js with both Credentials (bcrypt-hashed passwords) and Google OAuth lets customers sign in securely, manage their profiles, and track inquiries from one dashboard.

## Zero Visual Compromise
By keeping our exact CSS design system intact, customers get faster server-rendered pages and new features without losing the familiar NaazTech look and feel.`,
      coverIcon: '⚡',
      coverImage: '/images/blogs/nextjs-postgres.svg',
      category: 'Engineering',
      tags: ['Next.js', 'PostgreSQL', 'Prisma', 'SSR', 'Auth.js'],
      authorName: 'Quasim Ali',
      authorRole: 'Founder & CEO',
      readTime: '5 min read',
      published: true,
      featured: true,
    },
    {
      slug: 'scaling-edtech-lms-platforms',
      title: 'Architecting Multi-Tenant LMS Platforms That Scale Smoothly',
      excerpt:
        'Key patterns for video streaming, quiz grading, role-based access control, and tenant isolation in modern EdTech products.',
      content: `Universities and corporate training academies expect their Learning Management System to stay snappy during exam week when thousands of learners log in at the exact same minute.

## Clean Tenant Isolation
Every course, enrollment, and certificate record should carry a \`tenantId\` enforced at the data-access layer so academies never leak data across organizations.

## Offload Heavy Media Early
Serve HD lectures through adaptive HLS streaming and a CDN rather than your application server. Keep your Next.js/Node runtime focused on fast API calls and progress tracking.

## Async Certificate Generation
When a student passes a final assessment, enqueue PDF certificate generation in a background job so the UI responds instantly while emails arrive seconds later.

Building an online academy? Explore our LMS & EdTech Platform Development service to see how we can help.`,
      coverIcon: '🎓',
      coverImage: '/images/blogs/edtech-lms.svg',
      category: 'SaaS & Platforms',
      tags: ['LMS', 'EdTech', 'Multi-Tenant', 'Cloud'],
      authorName: 'Tarnnum',
      authorRole: 'Managing Director',
      readTime: '4 min read',
      published: true,
      featured: false,
    },
  ];

  for (const post of blogPosts) {
    const categoryId = categoryIdByName.get(post.category) || null;
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: { categoryId, category: post.category, coverImage: post.coverImage },
      create: { ...post, categoryId },
    });
  }
  console.log(`Seeded ${blogPosts.length} blog posts.`);
  console.log('Seed completed successfully!');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
