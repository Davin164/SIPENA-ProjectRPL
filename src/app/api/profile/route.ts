import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { profileUpdateSchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;
  return NextResponse.json({ user: auth.user });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['ORMAWA', 'PEMBINA', 'BEM', 'DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    // Password update action — requires old password verification
    if (body?.action === 'PASSWORD') {
      const currentPassword = String(body?.currentPassword ?? '');
      const newPassword = String(body?.newPassword ?? '');
      if (!currentPassword) {
        return NextResponse.json({ error: 'Kata sandi saat ini wajib diisi' }, { status: 400 });
      }
      if (newPassword.length < 8) {
        return NextResponse.json({ error: 'Kata sandi baru minimal 8 karakter' }, { status: 400 });
      }
      if (newPassword === currentPassword) {
        return NextResponse.json(
          { error: 'Kata sandi baru tidak boleh sama dengan kata sandi lama' },
          { status: 400 },
        );
      }

      const supabase = await createSupabaseServerClient();
      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: auth.user.email,
        password: currentPassword,
      });
      if (verifyErr) {
        return NextResponse.json({ error: 'Kata sandi saat ini tidak sesuai' }, { status: 400 });
      }

      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return NextResponse.json({ error: 'Gagal memperbarui kata sandi' }, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const updated = await prisma.user.update({
      where: { id: auth.user.id },
      data: {
        name: parsed.data.name,
        positionTitle: parsed.data.positionTitle,
        phone: parsed.data.phone ?? auth.user.phone,
        signerCode: parsed.data.signerCode ?? auth.user.signerCode,
        qrColor: parsed.data.qrColor ?? auth.user.qrColor,
        showEmblem: parsed.data.showEmblem ?? auth.user.showEmblem,
        hasSignatureSpecimen: true,
      },
      include: { organization: { select: { id: true, name: true, shortName: true } } },
    });

    return NextResponse.json({
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        role: updated.role,
        organizationId: updated.organizationId,
        organizationName: updated.organization?.name ?? null,
        organizationShort: updated.organization?.shortName ?? null,
        positionTitle: updated.positionTitle,
        phone: updated.phone,
        signerCode: updated.signerCode,
        qrColor: updated.qrColor,
        showEmblem: updated.showEmblem,
        hasSignatureSpecimen: updated.hasSignatureSpecimen,
        isActive: updated.isActive,
      },
    });
  } catch (err) {
    console.error('[PATCH /api/profile]', err);
    return NextResponse.json({ error: 'Gagal menyimpan perubahan profil' }, { status: 500 });
  }
}
