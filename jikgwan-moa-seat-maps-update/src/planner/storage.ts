import { avoidance, budgets, sides, styles, type Avoid, type Budget, type Preferences, type Side, type Style } from "./recommend";

export type Transport = "public" | "car";
export type Draft = {
  stadiumId: string;
  guideKey: string;
  partySize: number;
  budget: Budget | "";
  date: string;
  preferences: Preferences;
  seatKey: string;
  ticketPrices: Record<string, number>;
  foodKeys: string[];
  transport: Transport | "";
};
export type SavedPlan = { id: string; createdAt: string; updatedAt: string; draft: Draft };

const prefix = "jikgwan-planner-v1:";

export function newDraft(stadiumId = ""): Draft {
  return {
    stadiumId, guideKey: "", partySize: 2, budget: "", date: "",
    preferences: { style: "", side: "상관없음", avoid: [] },
    seatKey: "", ticketPrices: {}, foodKeys: [], transport: "",
  };
}

function parsePlan(value: string, key: string): SavedPlan | null {
  try {
    const plan = JSON.parse(value);
    const d = plan?.draft;
    if (typeof plan?.id !== "string" || prefix + plan.id !== key || typeof plan?.createdAt !== "string"
      || typeof plan?.updatedAt !== "string" || typeof d?.stadiumId !== "string") return null;

    const prefs = d.preferences ?? {};
    const avoid = Array.isArray(prefs.avoid)
      ? prefs.avoid.filter((item: unknown): item is Avoid => typeof item === "string" && Object.hasOwn(avoidance, item))
      : [];
    const draft: Draft = {
      stadiumId: d.stadiumId,
      guideKey: typeof d.guideKey === "string" ? d.guideKey : "",
      partySize: Number.isSafeInteger(d.partySize) && d.partySize >= 1 ? d.partySize : 2,
      budget: budgets.includes(d.budget) ? d.budget : "",
      date: typeof d.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? d.date : "",
      preferences: {
        style: Object.hasOwn(styles, prefs.style) ? prefs.style as Style : "",
        side: sides.includes(prefs.side) ? prefs.side as Side : "상관없음",
        avoid,
      },
      seatKey: typeof d.seatKey === "string" ? d.seatKey : "",
      ticketPrices: Object.fromEntries(Object.entries(d.ticketPrices ?? {}).filter((entry): entry is [string, number] => {
        const price = entry[1];
        return typeof price === "number" && Number.isSafeInteger(price) && price >= 0;
      })),
      foodKeys: Array.isArray(d.foodKeys) ? d.foodKeys.filter((id: unknown) => typeof id === "string") : [],
      transport: d.transport === "public" || d.transport === "car" ? d.transport : "",
    };
    return { id: plan.id, createdAt: plan.createdAt, updatedAt: plan.updatedAt, draft };
  } catch {
    return null;
  }
}

export function readPlans(): SavedPlan[] {
  try {
    const plans = [];
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key?.startsWith(prefix)) continue;
      const plan = parsePlan(localStorage.getItem(key) ?? "", key);
      if (plan) plans.push(plan);
    }
    return plans.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

export function savePlan(draft: Draft, saved?: SavedPlan): SavedPlan {
  const now = new Date().toISOString();
  const plan = { id: saved?.id ?? crypto.randomUUID(), createdAt: saved?.createdAt ?? now, updatedAt: now, draft };
  localStorage.setItem(prefix + plan.id, JSON.stringify(plan));
  return plan;
}

export const transportLabel = { public: "대중교통", car: "자가용" } as const;


// ---- Supabase DB 연동 ----

async function requestPlans(
  token: string,
  method: string,
  path: string,
  draft?: Draft
): Promise<unknown> {
  const res = await fetch(path, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    body: draft === undefined
      ? undefined
      : JSON.stringify({ draft }),
  });

  if (res.status === 401) {
    throw new Error("로그인이 만료됐어요. 다시 로그인해 주세요.");
  }

  const data = await res.json();

  if (!res.ok) {
    throw new Error(
      data.message ?? "직관 계획 처리에 실패했어요."
    );
  }

  return data;
}

// 서버에서 받은 계획 데이터 검증
function parseRemotePlan(value: unknown): SavedPlan {
  const row = value as SavedPlan | null;

  if (!row || typeof row.id !== "string") {
    throw new Error("저장된 계획 정보가 올바르지 않아요.");
  }

  const plan = parsePlan(
    JSON.stringify(row),
    prefix + row.id
  );

  if (!plan) {
    throw new Error("저장된 계획 정보가 올바르지 않아요.");
  }

  return plan;
}

// Read: 내 직관 계획 조회
export async function readRemotePlans(
  token: string
): Promise<SavedPlan[]> {
  const data = await requestPlans(
    token, "GET", "/api/plans"
  );

  if (!Array.isArray(data)) {
    throw new Error("직관 계획 목록을 불러오지 못했어요.");
  }

  return data.map(parseRemotePlan);
}

// Create / Update: 직관 계획 생성 및 수정
export async function saveRemotePlan(
  token: string,
  draft: Draft,
  saved?: SavedPlan
): Promise<SavedPlan> {
  const method = saved ? "PUT" : "POST";
  const path = saved
    ? `/api/plans/${encodeURIComponent(saved.id)}`
    : "/api/plans";

  const data = await requestPlans(
    token, method, path, draft
  );

  return parseRemotePlan(data);
}

// Delete: 직관 계획 삭제
export async function deleteRemotePlan(
  token: string,
  id: string
): Promise<void> {
  await requestPlans(
    token,
    "DELETE",
    `/api/plans/${encodeURIComponent(id)}`
  );
}

// 비로그인 사용자의 브라우저 저장 계획 삭제
export function deleteLocalPlan(id: string): void {
  localStorage.removeItem(prefix + id);
}
