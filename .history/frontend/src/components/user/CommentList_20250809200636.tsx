import React, { useEffect, useState } from "react";
import axios from "axios";
import CommentForm from "./CommentForm";
import { useParams } from "react-router-dom";

interface Reply {
  _id: string;
  content: string;
  user: { name: string; avatar?: string };
  createdAt: string;
}

interface Comment {
  _id: string;
  content: string;
  rating: number;
  user: { name: string; avatar?: string };
  createdAt: string;
  replies: Reply[];
}

const CommentList: React.FC<{ refreshFlag: boolean; onRefresh: () => void }> = ({ refreshFlag, onRefresh }) => {
  const { tableId } = useParams<{ tableId: string }>(); // Lấy tableId từ URL
  const [comments, setComments] = useState<Comment[]>([]);
  const [expandedReplies, setExpandedReplies] = useState<string[]>([]);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchComments = async () => {
      if (!tableId) {
        setError("Không tìm thấy ID bàn");
        return;
      }
      try {
        const res = await axios.get(`/api/user/comment?tableId=${tableId}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setComments(res.data.comments); // Truy cập comments từ response
        setError(null);
      } catch (err: any) {
        console.error(err);
        setError(err.response?.status === 401 ? "Vui lòng đăng nhập lại" : "Lỗi khi lấy bình luận");
      }
    };
    fetchComments();
  }, [refreshFlag, tableId]);

  const toggleReplies = (id: string) => {
    setExpandedReplies((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  };

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>;
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <div key={comment._id} className="bg-white p-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold">{comment.user.name}</span>
            <span className="text-sm text-gray-500">{new Date(comment.createdAt).toLocaleString()}</span>
          </div>
          <p className="mb-2">{comment.content}</p>
          {comment.rating > 0 && (
            <div className="text-amber-500">{"★".repeat(comment.rating)}{"☆".repeat(5 - comment.rating)}</div>
          )}

          {/* Replies */}
          {comment.replies.length > 0 && (
            <div className="mt-3 space-y-2">
              {(expandedReplies.includes(comment._id)
                ? comment.replies
                : comment.replies.slice(0, 2)
              ).map((reply) => (
                <div key={reply._id} className="pl-4 border-l border-gray-200">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{reply.user.name}</span>
                    <span className="text-gray-400">{new Date(reply.createdAt).toLocaleString()}</span>
                  </div>
                  <p>{reply.content}</p>
                </div>
              ))}
              {comment.replies.length > 2 && (
                <button
                  className="text-amber-600 text-sm"
                  onClick={() => toggleReplies(comment._id)}
                >
                  {expandedReplies.includes(comment._id) ? "Thu gọn" : "Xem thêm"}
                </button>
              )}
            </div>
          )}

          {/* Reply button */}
          <button
            className="mt-3 text-sm text-amber-600"
            onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
          >
            {replyingTo === comment._id ? "Hủy" : "Trả lời"}
          </button>

          {/* Reply form */}
          {replyingTo === comment._id && (
            <div className="mt-3">
              <CommentForm
                mode="reply"
                parentId={comment._id}
                tableId={tableId}
                onSuccess={() => {
                  onRefresh();
                  setReplyingTo(null);
                }}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CommentList;