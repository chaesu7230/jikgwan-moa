// 관리자 API 호출. 토큰은 로그인 세션의 것을 그대로 쓰고, 권한 판단은 서버가 한다.
export type AdminStadium = {
  id: string; name: string; team: string; address: string; capacity: string | null;
  color: string | null; intro: string | null; map_url: string | null;
};
export type AdminZone = {
  id: number; stadium_id: string; guide_key: string; name: string; section: string | null; side: string | null;
  feature: string | null; recommendation: string | null; tip: string | null; link: string | null; seat_order: number | null;
  price?: unknown;
};
export type AdminTransit = { id: number; stadium_id: string; kind: "transit" | "parking"; title: string | null; body: string };
export type AdminDetail = {
  stadium: AdminStadium; guides: { key: string; team: string }[]; zones: AdminZone[]; transit: AdminTransit[];
  /** DB 에 zones.price 칸이 있는지(seat-prices.sql 실행 여부) */
  pricesEnabled?: boolean;
};
export type AdminStats = {
  totals: { users: number; newUsers7d: number; bookmarks: number; plans: number };
  stadiums: { id: string; name: string; bookmarks: number; plans: number }[];
  users: { id: string; email: string; provider: string; createdAt: string; lastSignInAt: string | null; bookmarks: number; plans: number }[];
};

export class AdminError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export async function adminFetch<T>(token: string, method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/admin${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new AdminError("서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.", 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new AdminError(data?.message ?? "요청을 처리하지 못했어요.", res.status);
  return data as T;
}
