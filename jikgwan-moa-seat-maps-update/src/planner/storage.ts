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
