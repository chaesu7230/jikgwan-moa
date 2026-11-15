import { useNavigate } from "react-router";
import { useAuth } from "../auth";

type Props = { id: string; className?: string };

export default function BookmarkButton({ id, className = "" }: Props) {
  const { session, bookmarks, toggleBookmark } = useAuth();
  const navigate = useNavigate();
  const on = bookmarks.includes(id);
  const click = async () => {
    if (!session) return navigate("/login");
    if (!(await toggleBookmark(id))) alert("북마크를 저장하지 못했어요. 다시 시도해 주세요.");
  };
  return (
    <button type="button" onClick={click} aria-pressed={on} aria-label={on ? "북마크 해제" : "북마크에 추가"}
      className={`rounded-full bg-white/90 px-3 py-1.5 text-sm font-semibold text-stone-800 shadow ${className}`}>
      {on ? "★ 북마크됨" : "☆ 북마크"}
    </button>
  );
}
