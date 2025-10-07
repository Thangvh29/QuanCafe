import React, { useState } from "react";
import { useAuth } from "../../context/AuthProvider";
import CommentList from "../../components/user/CommentList";
import CommentForm from "../../components/user/CommentForm";
import { Link } from "react-router-dom";

const CommentPage: React.FC = () => {
  const { token, role } = useAuth();
  const isAuthenticated = !!token && role !== "guest"; // Kiểm tra trạng thái đăng nhập
  const [refreshFlag, setRefreshFlag] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const refreshComments = () => {
    setRefreshFlag((prev) => !prev);
  };

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold">Bình luận</h1>
      {isAuthenticated ? (
        <button
          className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Hủy" : "Viết bình luận"}
        </button>
      ) : (
        <div className="text-red-500">
          Vui lòng <Link to="/login" className="text-amber-600 underline">đăng nhập</Link> để viết bình luận.
        </div>
      )}

      {isAuthenticated && showForm && (
        <CommentForm
          mode="comment"
          onSuccess={() => {
            refreshComments();
            setShowForm(false);
          }}
        />
      )}

      <CommentList refreshFlag={refreshFlag} onRefresh={refreshComments} />
    </div>
  );
};

export default CommentPage;