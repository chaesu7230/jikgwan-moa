import test from "node:test";
import assert from "node:assert/strict";
import { createNearby } from "../server/services/kakaoLocal.js";

const doc = (name, x, y, distance) => ({ place_name: name, x: String(x), y: String(y), distance, place_url: `http://place.map.kakao.com/${name}`, road_address_name: "도로명", address_name: "지번" });

test("카카오 로컬: 경기장 위치 → 주변 역·주차장, 키는 헤더로만 보낸다", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: new URL(url), auth: init.headers.Authorization });
    const u = new URL(url);
    const documents = u.pathname.endsWith("keyword.json") ? [doc("잠실야구장", 127.07, 37.51, "")]
      : u.searchParams.get("category_group_code") === "SW8" ? [doc("종합운동장역 2호선", 127.073, 37.511, "320")]
      : [doc("잠실종합운동장 주차장", 127.072, 37.515, "450")];
    return { ok: true, json: async () => ({ documents }) };
  };
  const kakao = createNearby({ key: "k", fetchImpl });
  const out = await kakao.nearby({ id: "jamsil", name: "잠실야구장" });
  assert.equal(out.stadium.name, "잠실야구장");
  assert.equal(out.stadium.distance, undefined);
  assert.deepEqual(out.stations.map((s) => [s.name, s.distance]), [["종합운동장역 2호선", 320]]);
  assert.equal(out.parking[0].address, "도로명");
  assert.ok(calls.every((c) => c.auth === "KakaoAK k" && !c.url.search.includes("k=")));
  assert.equal(calls[1].url.searchParams.get("x"), "127.07");
  await kakao.nearby({ id: "jamsil", name: "잠실야구장" });
  assert.equal(calls.length, 3, "두 번째 요청은 저장한 결과를 쓴다");
});

test("카카오 로컬: 키가 없으면 꺼져 있다", () => {
  assert.equal(createNearby({ key: "" }).enabled, false);
});
