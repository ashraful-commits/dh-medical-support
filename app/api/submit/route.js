import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Submission } from '@/lib/models';
import { uploadFile } from '@/lib/cloudinary';
import { getUser } from '@/lib/auth';

const TYPES = ['report', 'appointment', 'family', 'insurance', 'caregiver', 'contact'];
const MAX = 10 * 1024 * 1024;

export async function POST(req) {
  try {
    const fd = await req.formData();
    const type = fd.get('type');
    if (!TYPES.includes(type)) return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    const data = {};
    for (const [k, v] of fd.entries()) if (typeof v === 'string' && k !== 'type') data[k] = v.slice(0, 2000);
    let fileUrl;
    const file = fd.get('file');
    if (type === 'report' && (!file || typeof file === 'string' || !file.size)) {
      return NextResponse.json({ error: 'Please attach a report or prescription file.' }, { status: 400 });
    }
    if (file && file.size) {
      if (file.size > MAX) return NextResponse.json({ error: 'ফাইল ১০MB এর বেশি হতে পারবে না' }, { status: 413 });
      fileUrl = (await uploadFile(file, `dh-medical/${type}`)).secure_url;
    }
    await connectDB();
    const doc = await Submission.create({ type, data, fileUrl, userId: getUser()?.id });
    return NextResponse.json({ ok: true, id: doc._id });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
