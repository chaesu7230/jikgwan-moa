import { useEffect, useState } from "react";

export type Zone = {
  name: string; side?: string | null; section?: string | null; feature?: string | null;
  recommendation?: string | null; tip?: string | null; link?: string | null; guideKey?: string;
};
export type SeatGuide = {
  key: string; team: string; sourceName: string; sourceUrl: string;
  mapUrl?: string | null; mapPreviewUrl?: string; mapCredit?: string; ticketUrl?: string; season?: number | null; mapSeason?: number; note?: string;
};
export type Food = { name: string; where: string; note: string; menu?: string; price?: number; photoUrl?: string };
export type Stadium = {
  id: string; name: string; team: string; address: string; capacity: string; color: string;
  intro: string; zones: Zone[]; seatGuides?: SeatGuide[]; foods: Food[];
  transit: { title: string; body: string }[]; parking: string[]; mapUrl: string;
};

export function seatReviewUrl(stadium: string, zone: Zone) {
  const query = [stadium, zone.name, zone.section, "시야 후기"].filter(Boolean).join(" ");
  return "https://search.naver.com/search.naver?query=" + encodeURIComponent(query);
}

// Express API(/api/stadiums)가 Supabase 에서 읽어 준다.
export function useStadiums() {
  const [data, setData] = useState<Stadium[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    fetch("/api/stadiums")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError(true));
  }, []);
  return { data, error };
}
