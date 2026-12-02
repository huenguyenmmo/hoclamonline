/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Resolve an existing Supabase user_id by email, or create a confirmed auth/profile user
 * so every bank-transfer order has a valid user_id for automatic SePay reconciliation
 * and entitlement delivery.
 */
export async function resolveOrCreateOrderUserId(
  supabase: any,
  rawEmail: string | null | undefined,
  rawName?: string | null
): Promise<string | null> {
  const cleanEmail = (rawEmail || "").trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) return null;

  const cleanName = (rawName || "").trim() || cleanEmail.split("@")[0] || "Học viên";

  try {
    // 1. Check profiles table first (case-insensitive)
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .ilike("email", cleanEmail)
      .maybeSingle();

    if (existingProfile?.id) {
      return existingProfile.id;
    }

    // 2. Try creating an auto-confirmed Supabase Auth user (trigger creates profile row)
    if (supabase.auth?.admin?.createUser) {
      const randomPass = `Hlo#${Math.random().toString(36).slice(2)}!${Date.now().toString(36)}`;
      const { data: created, error: createErr } = await supabase.auth.admin.createUser({
        email: cleanEmail,
        password: randomPass,
        email_confirm: true,
        user_metadata: { full_name: cleanName },
      });

      if (!createErr && created?.user?.id) {
        try {
          await supabase
            .from("profiles")
            .upsert({ id: created.user.id, email: cleanEmail, full_name: cleanName }, { onConflict: "id" });
        } catch {
          // ignore if trigger already created profile
        }
        return created.user.id;
      }

      // 3. If user already exists in auth.users (without profile row), find them via admin.listUsers
      if (supabase.auth?.admin?.listUsers) {
        let page = 1;
        while (page <= 5) {
          const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({
            page,
            perPage: 200,
          });
          if (listErr || !listData?.users?.length) break;
          const match = listData.users.find(
            (u: any) => (u.email || "").trim().toLowerCase() === cleanEmail
          );
          if (match?.id) {
            try {
              await supabase
                .from("profiles")
                .upsert({ id: match.id, email: cleanEmail, full_name: cleanName }, { onConflict: "id" });
            } catch {
              // ignore
            }
            return match.id;
          }
          if (listData.users.length < 200) break;
          page += 1;
        }
      }
    }
  } catch (err) {
    console.warn("[resolveOrCreateOrderUserId] Non-fatal lookup error:", (err as any)?.message || err);
  }

  return null;
}
