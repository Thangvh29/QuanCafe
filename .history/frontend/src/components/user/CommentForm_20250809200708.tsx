import React, { useState } from "react";
import axios from "axios";
import { Star } from "lucide-react";

interface CommentFormProps {
  mode: "comment" | "reply";
  parentId?: string;
  tableId?: string;
  onSuccess: () => void;
}

const CommentForm: React.FC<CommentFormProps> = ({ mode, parentId, tableId, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "comment" && (!content.trim() || !tableId)) {
      setError("Vui lòng nhập nội dung và chọn bàn");
      return;
    }
    if (mode === "reply" && !content.trim()) {
      setError("Vui lòng nhập nội dung");
      return;
    }
    setLoading(true);
    try {
      if (mode === "comment") {
        await axios.post(
          "/api/user/comment",
          { content, rating, tableId },
          {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }
        );
      } else {
        await axios.post(
          "/api/user/comment/reply",
          { content, parentId, tableId },
          {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }
        );
      }
      setContent("");
      setRating(0);
      setError(null);
      onSuccess();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.status === 401 ? "Vui lòng đăng nhập lại" : "Lỗi khi gửi bình luận");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg shadow space-y-3">
      {error && <div className="text-red-500 text-sm">{error}</div>}
      {mode === "comment" && (
        <>
          <h3 className="text-lg font-semibold text-gray-800">Viết đánh giá của bạn</h3>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-6 h-6 cursor-pointer ${star <= rating ? "text-amber-500 fill-amber-500" : "text-gray-300"}`}
                onClick={() => setRating(star)}
              />
            ))}
          </div>
        </>
      )}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Nhập nội dung..."
        className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-amber-500 outline-none"
        rows={mode === "comment" ? 4 : 3}
      ></textarea>
      <button
        type="submit"
        disabled={loading}
        className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition"
      >
        {loading ? "Đang gửi..." : "Gửi"}
      </button>
    </form>
  );
};

export default CommentForm;