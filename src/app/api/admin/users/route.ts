import { metric } from '@vercel/functions';
import { NextResponse } from 'next/server';
import { getClientIp, requireApiAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createSupabaseAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { SYSTEM_MESSAGES } from '@/lib/status';
import { createUserSchema, MAX_ORMAWA_ACCOUNTS_PER_ORG } from '@/lib/validators';

export async function GET() {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const [users, organizations] = await Promise.all([
      prisma.user.findMany({
        include: {
          organization: { select: { id: true, name: true, shortName: true } },
        },
        orderBy: [{ role: 'asc' }, { createdAt: 'desc' }],
      }),
      prisma.organization.findMany({
        where: { status: 'ACTIVE' },
        select: { id: true, name: true, shortName: true },
        orderBy: { shortName: 'asc' },
      }),
    ]);

    return NextResponse.json({
      maxOrmawaAccountsPerOrg: MAX_ORMAWA_ACCOUNTS_PER_ORG,
      organizations,
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        organizationId: u.organizationId,
        organizationName: u.organization?.name ?? undefined,
        organizationShort: u.organization?.shortName ?? undefined,
        positionTitle: u.positionTitle,
        phone: u.phone,
        signerCode: u.signerCode,
        hasSignatureSpecimen: u.hasSignatureSpecimen,
        isActive: u.isActive,
      })),
    });
  } catch (err) {
    console.error('[GET /api/admin/users]', err);
    return NextResponse.json({ error: 'Gagal memuat daftar pengguna' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const startedAt = performance.now();
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? SYSTEM_MESSAGES.REQUIRED_FIELD },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const normalizedEmail = data.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.EMAIL_TAKEN }, { status: 409 });
    }

    // Enforce closed-campus privacy quota: MAX 5 active ORMAWA accounts per organization/period
    if (data.role === 'ORMAWA' && data.organizationId) {
      const org = await prisma.organization.findUnique({ where: { id: data.organizationId } });
      if (!org) {
        return NextResponse.json({ error: 'Organisasi / UKM tidak ditemukan' }, { status: 404 });
      }
      const activeCount = await prisma.user.count({
        where: {
          role: 'ORMAWA',
          organizationId: org.id,
          isActive: true,
        },
      });
      if (activeCount >= MAX_ORMAWA_ACCOUNTS_PER_ORG) {
        metric('sipena.admin.user_created', 1, { outcome: 'quota_exceeded' });
        return NextResponse.json(
          {
            error: `Kuota maksimal ${MAX_ORMAWA_ACCOUNTS_PER_ORG} akun aktif untuk ${org.shortName} pada periode ini sudah penuh. Nonaktifkan akun pengurus periode sebelumnya terlebih dahulu.`,
          },
          { status: 409 },
        );
      }
    }

    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { error: 'Supabase Admin Auth belum dikonfigurasi pada server' },
        { status: 503 },
      );
    }

    // Create real Supabase Auth user with admin-controlled app_metadata.role
    const admin = createSupabaseAdminClient();
    const { data: authData, error: authErr } = await admin.auth.admin.createUser({
      email: normalizedEmail,
      password: data.password,
      email_confirm: true,
      app_metadata: { role: data.role },
      user_metadata: { name: data.name },
    });
    if (authErr || !authData.user) {
      return NextResponse.json(
        { error: 'Gagal membuat akun autentikasi. Pastikan email belum terdaftar.' },
        { status: 400 },
      );
    }
    const userId = authData.user.id;

    let created;
    try {
      created = await prisma.user.create({
        data: {
          id: userId,
          email: normalizedEmail,
          name: data.name,
          role: data.role,
          organizationId: data.role === 'ORMAWA' ? data.organizationId : null,
          positionTitle: data.positionTitle,
          phone: data.phone ?? '',
          signerCode: data.signerCode ?? null,
          hasSignatureSpecimen: data.role !== 'ORMAWA',
          isActive: true,
        },
        include: { organization: { select: { id: true, name: true, shortName: true } } },
      });
    } catch (dbErr) {
      // Rollback Supabase Auth user if database insert fails
      await admin.auth.admin.deleteUser(userId).catch(() => undefined);
      throw dbErr;
    }

    await prisma.activityLog.create({
      data: {
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        action: 'USER_PROVISIONED_BY_SUPERADMIN',
        entity: 'users',
        entityCode: created.email,
        description: `Menerbitkan akun ${created.role} untuk ${created.name}${
          created.organization ? ` (${created.organization.shortName})` : ''
        }.`,
        ipAddress: getClientIp(request),
      },
    });

    metric('sipena.admin.user_created', 1, { outcome: 'success', role: created.role });

    return NextResponse.json(
      {
        user: {
          id: created.id,
          name: created.name,
          email: created.email,
          role: created.role,
          organizationId: created.organizationId,
          organizationName: created.organization?.name ?? undefined,
          organizationShort: created.organization?.shortName ?? undefined,
          positionTitle: created.positionTitle,
          phone: created.phone,
          hasSignatureSpecimen: created.hasSignatureSpecimen,
          isActive: created.isActive,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    metric('sipena.admin.user_created', 1, { outcome: 'error' });
    console.error('[POST /api/admin/users]', err);
    return NextResponse.json({ error: 'Gagal membuat akun pengguna' }, { status: 500 });
  } finally {
    metric('sipena.admin.user_create_duration_ms', performance.now() - startedAt);
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const id = String(body?.id ?? '').trim();
    if (!id || typeof body?.isActive !== 'boolean') {
      return NextResponse.json({ error: 'Parameter ID dan status aktif wajib valid' }, { status: 400 });
    }
    const isActive = body.isActive;

    const target = await prisma.user.findUnique({
      where: { id },
      include: { organization: { select: { shortName: true } } },
    });
    if (!target) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan' }, { status: 404 });
    }
    if (target.id === auth.user.id && !isActive) {
      return NextResponse.json({ error: 'Anda tidak dapat menonaktifkan akun Anda sendiri' }, { status: 400 });
    }

    // Re-enforce max 5 active ORMAWA accounts on reactivation
    if (isActive && target.role === 'ORMAWA' && target.organizationId && !target.isActive) {
      const activeCount = await prisma.user.count({
        where: { role: 'ORMAWA', organizationId: target.organizationId, isActive: true },
      });
      if (activeCount >= MAX_ORMAWA_ACCOUNTS_PER_ORG) {
        return NextResponse.json(
          {
            error: `Kuota maksimal ${MAX_ORMAWA_ACCOUNTS_PER_ORG} akun aktif untuk ${
              target.organization?.shortName ?? 'organisasi ini'
            } sudah penuh.`,
          },
          { status: 409 },
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive },
    });

    if (isSupabaseAdminConfigured()) {
      const admin = createSupabaseAdminClient();
      await admin.auth.admin
        .updateUserById(id, {
          ban_duration: isActive ? 'none' : '876000h',
        })
        .catch(() => undefined);
    }

    await prisma.activityLog.create({
      data: {
        actorId: auth.user.id,
        actorName: auth.user.name,
        actorRole: auth.user.role,
        action: isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
        entity: 'users',
        entityCode: target.email,
        description: `${isActive ? 'Mengaktifkan' : 'Menonaktifkan'} akun ${target.name}.`,
        ipAddress: getClientIp(request),
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error('[PATCH /api/admin/users]', err);
    return NextResponse.json({ error: 'Gagal memperbarui status pengguna' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['DEKANAT']);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') ?? '';
    if (!id) {
      return NextResponse.json({ error: 'ID pengguna wajib disertakan' }, { status: 400 });
    }
    if (id === auth.user.id) {
      return NextResponse.json({ error: 'Tidak dapat menghapus akun yang sedang aktif' }, { status: 400 });
    }

    const [subCount, revCount, sigCount] = await Promise.all([
      prisma.eventSubmission.count({ where: { submittedById: id } }),
      prisma.review.count({ where: { reviewerId: id } }),
      prisma.digitalSignature.count({ where: { signerId: id } }),
    ]);

    if (subCount > 0 || revCount > 0 || sigCount > 0) {
      return NextResponse.json({ error: SYSTEM_MESSAGES.MASTER_IN_USE }, { status: 409 });
    }

    await prisma.user.delete({ where: { id } });
    if (isSupabaseAdminConfigured()) {
      const admin = createSupabaseAdminClient();
      await admin.auth.admin.deleteUser(id).catch(() => undefined);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/admin/users]', err);
    return NextResponse.json({ error: SYSTEM_MESSAGES.MASTER_IN_USE }, { status: 409 });
  }
}
