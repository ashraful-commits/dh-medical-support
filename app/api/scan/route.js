import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Submission } from '@/lib/models';
import { uploadFile } from '@/lib/cloudinary';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_OCR_LENGTH = 20000;

export async function POST(req) {
  try {
    const fd = await req.formData();
    const file = fd.get('file');
    if (!file || typeof file === 'string' || !file.size) return NextResponse.json({ error: 'প্রেসক্রিপশনের ছবি/PDF দিন' }, { status: 400 });
    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'ফাইল ১০MB এর বেশি হতে পারবে না' }, { status: 413 });
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'শুধু ছবি অথবা PDF ফাইল দিন' }, { status: 415 });
    }

    const ocrText = typeof fd.get('ocrText') === 'string' ? fd.get('ocrText').trim().slice(0, MAX_OCR_LENGTH) : '';
    const requestedStatus = fd.get('ocrStatus');
    const ocrStatus = file.type === 'application/pdf'
      ? 'pdf_manual_review'
      : requestedStatus === 'failed'
        ? 'failed'
        : ocrText ? 'recognized' : 'no_text';
    const up = await uploadFile(file, 'dh-medical/prescriptions');
    await connectDB();
    await Submission.create({
      type: 'scan',
      data: { patient: String(fd.get('patient') || '').slice(0, 200), ocrText, ocrStatus },
      fileUrl: up.secure_url,
      status: 'needs_review',
    });
    const ocr = { text: ocrText, status: ocrStatus };
    return NextResponse.json({ ok: true, fileUrl: up.secure_url, ocr });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
