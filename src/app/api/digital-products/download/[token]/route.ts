import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const order = await prisma.digitalOrder.findUnique({
      where: { downloadToken: token },
      include: { product: true },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired download link.' },
        { status: 404 }
      );
    }

    const unlocked =
      order.status === 'paid' || order.status === 'fulfilled' || order.amountInr === 0;
    if (!unlocked) {
      return NextResponse.json(
        { success: false, message: 'Payment is not confirmed yet for this order.' },
        { status: 403 }
      );
    }

    if (order.downloadsUsed >= order.downloadLimit) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Download limit reached for this link. Email quasim@naaztechsolutions.in for a reset.',
        },
        { status: 403 }
      );
    }

    await prisma.digitalOrder.update({
      where: { id: order.id },
      data: { downloadsUsed: { increment: 1 } },
    });

    if (!order.product.downloadUrl) {
      return new NextResponse(
        `<!doctype html><html><body style="font-family:system-ui;padding:48px;text-align:center;color:#0f172a">
          <h1>Download Preparing</h1>
          <p>Your payment for <strong>${order.product.title}</strong> (Order <code>${order.id}</code>) is confirmed.</p>
          <p>Our team is finalizing the file link and will email it to <strong>${order.buyerEmail}</strong> shortly.</p>
          <p><a href="/digital-products">← Back to Digital Store</a></p>
        </body></html>`,
        { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    }

    return NextResponse.redirect(order.product.downloadUrl);
  } catch (err) {
    console.error('GET /api/digital-products/download/[token] error:', err);
    return NextResponse.json(
      { success: false, message: 'Could not process download.' },
      { status: 500 }
    );
  }
}
