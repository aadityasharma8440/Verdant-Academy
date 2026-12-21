export interface PublicPlatformSettings {
  supportEmail: string;
  contactPhone: string;
  contactHours: string;
  address: string;
  responseTimeNote: string;
  updatedAt?: string | null;
}

export async function fetchPublicPlatformSettings(): Promise<PublicPlatformSettings | null> {
  try {
    const res = await fetch("/api/v1/settings/public", {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data as PublicPlatformSettings) || null;
  } catch {
    return null;
  }
}

export async function updatePlatformContactSettings(
  payload: Partial<Omit<PublicPlatformSettings, "updatedAt">>
): Promise<PublicPlatformSettings> {
  const res = await fetch("/api/v1/settings", {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || "Failed to update contact settings.");
  }
  return json?.data as PublicPlatformSettings;
}
