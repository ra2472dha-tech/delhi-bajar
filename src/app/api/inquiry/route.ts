import { NextResponse } from 'next/server';
import { addInquiry } from '@/lib/store';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      contact?: string;
      gameName?: string;
      message?: string;
    };

    if (!body.name?.trim() || !body.contact?.trim() || !body.message?.trim()) {
      return NextResponse.json(
        { error: 'Please enter your name, phone/email, and message.' },
        { status: 400 }
      );
    }

    const saved = await addInquiry({
      name: body.name,
      contact: body.contact,
      gameName: body.gameName || 'General Inquiry',
      message: body.message,
    });

    return NextResponse.json({ ok: true, inquiry: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to submit inquiry.' },
      { status: 500 }
    );
  }
}
