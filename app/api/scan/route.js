import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Submission } from '@/lib/models';
import { uploadFile } from '@/lib/cloudinary';

// Uploads the prescription, then runs OCR. Plug a real OCR provider (Google Vision, Azure, etc.) into runOCR().
async function runOCR(imageUrl) {
  return { configured: false, medicines: [], note: 'OCR provider not configured yet' };
}

export async function POST(req) {
  try {
    const fd = await req.formData();
    const file = fd.get('file');
    if (!file || !file.size) return NextResponse.json({ error: 'প্রেসক্রিপশনের ছবি/PDF দিন' }, { status: 400 });
    const up = await uploadFile(file, 'dh-medical/prescriptions');
    const ocr = await runOCR(up.secure_url);
    await connectDB();
    await Submission.create({ type: 'scan', data: { patient: fd.get('patient'), ocr }, fileUrl: up.secure_url, status: 'needs_review' });
    return NextResponse.json({ ok: true, fileUrl: up.secure_url, ocr });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
