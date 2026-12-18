import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { requireAdmin, isDemoMode } from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: '需要管理員權限' }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: '未收到圖片檔案' }, { status: 400 });
  }

  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: '僅支援上傳圖片檔案' }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: '圖片大小不可超過 5MB' }, { status: 400 });
  }

  const ext = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'png';
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (!isDemoMode()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const storagePath = `uploads/${fileName}`;
      const { error } = await supabase.storage
        .from('course-assets')
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        return NextResponse.json(
          { error: `Supabase Storage 上傳失敗：${error.message}` },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from('course-assets')
        .getPublicUrl(storagePath);

      return NextResponse.json({ url: publicUrlData.publicUrl });
    }
  }

  // Demo Mode: write to public/uploads locally, or fall back to data URL on read-only FS
  try {
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadDir, fileName), buffer);
    return NextResponse.json({ url: `/uploads/${fileName}` });
  } catch {
    const base64 = buffer.toString('base64');
    return NextResponse.json({ url: `data:${file.type};base64,${base64}` });
  }
}
