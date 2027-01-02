import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { notifyDigitalOrder } from '@/lib/email';
import { detectCountryCode, isIndiaCountry } from '@/lib/geo';

const checkoutSchema = z.object({
  productId: z.string().trim().min(1),
  buyerName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  buyerEmail: z.string().trim().email('Please enter a valid email address.'),
  country: z.string().trim().max(10).optional(),
  paymentMethod: z.enum(['razorpay', 'wise', 'skydo', 'payoneer']).optional(),
});

const INTERNATIONAL_PROVIDERS = {
  wise: {
    label: 'Wise',
    envKey: 'WISE_EMAIL',
  },
  skydo: {
    label: 'Skydo',
    envKey: 'SKYDO_EMAIL',
  },
  payoneer: {
    label: 'Payoneer',
    envKey: 'PAYONEER_EMAIL',
  },
} as const;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid checkout input.' },
        { status: 400 }
      );
    }

    const product = await prisma.digitalProduct.findFirst({
      where: { id: parsed.data.productId, published: true },
    });
    if (!product) {
      return NextResponse.json(
        { success: false, message: 'Product is unavailable.' },
        { status: 404 }
      );
    }

    const isFree = product.priceInr === 0;
    const effectiveCountry = parsed.data.country || detectCountryCode(req.headers);
    const isIndia = isIndiaCountry(effectiveCountry);
    const method = parsed.data.paymentMethod || (isIndia ? 'razorpay' : 'wise');

    if (isFree) {
      const order = await prisma.digitalOrder.create({
        data: {
          productId: product.id,
          buyerName: parsed.data.buyerName,
          buyerEmail: parsed.data.buyerEmail.toLowerCase(),
          amountInr: 0,
          amountUsd: 0,
          currency: isIndia ? 'INR' : 'USD',
          paymentProvider: 'free',
          status: 'paid',
        },
      });
      return NextResponse.json({
        success: true,
        data: {
          mode: 'free',
          orderId: order.id,
          downloadToken: order.downloadToken,
          amountInr: 0,
          amountPaise: 0,
          productTitle: product.title,
        },
      });
    }

    // Enforce geo-based payment rules:
    // - India (IN): Razorpay only
    // - International (non-IN): Wise, Skydo, or Payoneer
    if (isIndia && method !== 'razorpay') {
      return NextResponse.json(
        {
          success: false,
          message: 'For customers in India, please pay using Razorpay (UPI, Cards, NetBanking).',
        },
        { status: 400 }
      );
    }

    if (!isIndia && method === 'razorpay') {
      return NextResponse.json(
        {
          success: false,
          message: 'For international customers, please pay using Wise, Skydo, or Payoneer.',
        },
        { status: 400 }
      );
    }

    // ---- INTERNATIONAL: WISE / SKYDO / PAYONEER ----
    if (method === 'wise' || method === 'skydo' || method === 'payoneer') {
      const provider = INTERNATIONAL_PROVIDERS[method];
      const paymentEmail = process.env[provider.envKey] || 'quasim@naaztechsolutions.in';
      const order = await prisma.digitalOrder.create({
        data: {
          productId: product.id,
          buyerName: parsed.data.buyerName,
          buyerEmail: parsed.data.buyerEmail.toLowerCase(),
          amountInr: product.priceInr,
          amountUsd: product.priceUsd,
          currency: 'USD',
          paymentProvider: method,
          status: 'pending',
        },
      });
      await notifyDigitalOrder({
        buyerName: order.buyerName,
        buyerEmail: order.buyerEmail,
        productTitle: `${product.title} (${provider.label} — $${product.priceUsd} USD)`,
        amountInr: order.amountInr,
        orderId: order.id,
      });
      return NextResponse.json({
        success: true,
        data: {
          mode: method,
          orderId: order.id,
          downloadToken: order.downloadToken,
          amountInr: product.priceInr,
          amountUsd: product.priceUsd,
          currency: 'USD',
          amountPaise: product.priceInr * 100,
          productTitle: product.title,
          paymentEmail,
          providerLabel: provider.label,
        },
      });
    }

    // ---- INDIA: RAZORPAY (supports both rzp_test_... and rzp_live_... identically) ----
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET (test or live keys) to your environment variables.',
        },
        { status: 503 }
      );
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: product.priceInr * 100,
        currency: 'INR',
        receipt: `dp_${Date.now()}`,
        notes: {
          productId: product.id,
          productSlug: product.slug,
          buyerEmail: parsed.data.buyerEmail.toLowerCase(),
        },
      }),
    });

    if (!rzpRes.ok) {
      console.error('Razorpay order creation failed:', await rzpRes.text());
      return NextResponse.json(
        { success: false, message: 'Razorpay order creation failed. Please verify your keys.' },
        { status: 502 }
      );
    }

    const rzpOrder = (await rzpRes.json()) as { id: string };
    const order = await prisma.digitalOrder.create({
      data: {
        productId: product.id,
        buyerName: parsed.data.buyerName,
        buyerEmail: parsed.data.buyerEmail.toLowerCase(),
        amountInr: product.priceInr,
        amountUsd: product.priceUsd,
        currency: 'INR',
        paymentProvider: 'razorpay',
        paymentId: rzpOrder.id,
        status: 'pending',
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        mode: 'razorpay',
        orderId: order.id,
        amountInr: product.priceInr,
        amountUsd: product.priceUsd,
        currency: 'INR',
        amountPaise: product.priceInr * 100,
        productTitle: product.title,
        keyId,
        razorpayOrderId: rzpOrder.id,
      },
    });
  } catch (err) {
    console.error('POST /api/digital-products/checkout error:', err);
    return NextResponse.json(
      { success: false, message: 'Could not initialize payment.' },
      { status: 500 }
    );
  }
}
