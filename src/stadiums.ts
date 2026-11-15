import { useEffect, useState } from "react";

export type Zone = { name: string; side: string; feature: string; tip: string; link: string };
export type Food = { name: string; where: string; note: string };
export type Stadium = {
  id: string; name: string; team: string; address: string; capacity: string; color: string;
  intro: string; zones: Zone[]; foods: Food[];
  transit: { title: string; body: string }[]; parking: string[]; mapUrl: string;
};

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
