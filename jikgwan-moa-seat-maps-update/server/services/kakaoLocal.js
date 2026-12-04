// 카카오 로컬 API로 경기장 위치와 주변 지하철역·주차장을 찾는다.
// 키(KAKAO_REST_API_KEY)는 서버에서만 쓴다. 결과는 장소 정보가 자주 바뀌지 않으므로 잠시 메모리에 담아 둔다.
const API = "https://dapi.kakao.com/v2/local/search";
const TTL = 6 * 60 * 60 * 1000;

const toPlace = (doc) => ({
  name: doc.place_name,
  address: doc.road_address_name || doc.address_name || "",
  x: Number(doc.x), y: Number(doc.y),
  url: doc.place_url,
  ...(doc.distance !== undefined && doc.distance !== "" && { distance: Number(doc.distance) }),
});

export function createNearby({ key = process.env.KAKAO_REST_API_KEY, fetchImpl = fetch } = {}) {
  const cache = new Map();

  async function search(kind, params) {
    const res = await fetchImpl(`${API}/${kind}.json?${new URLSearchParams(params)}`, {
      headers: { Authorization: `KakaoAK ${key}` }, signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`kakao ${kind} ${res.status}`);
    return (await res.json()).documents ?? [];
  }

  // 경기장 이름으로 위치를 찾고, 그 둘레의 지하철역(1.5km)·주차장(1km)을 가까운 순으로 돌려준다.
  async function nearby(stadium) {
    const hit = cache.get(stadium.id);
    if (hit && hit.until > Date.now()) return hit.value;
    const [place] = await search("keyword", { query: stadium.name, size: "1" });
    if (!place) return null;
    const around = (code, radius, size) => search("category", {
      category_group_code: code, x: place.x, y: place.y, radius: String(radius), sort: "distance", size: String(size),
    });
    const [stations, parking] = await Promise.all([around("SW8", 1500, 5), around("PK6", 1000, 8)]);
    const value = { stadium: toPlace(place), stations: stations.map(toPlace), parking: parking.map(toPlace) };
    cache.set(stadium.id, { value, until: Date.now() + TTL });
    return value;
  }

  return { enabled: Boolean(key), nearby };
}

export const kakaoLocal = createNearby();
