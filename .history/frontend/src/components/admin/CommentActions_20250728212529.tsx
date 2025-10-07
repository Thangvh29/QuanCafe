import React from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

interface CommentActionsProps {
  commentId: string;
  onAction: () => void;
}

const CommentActions: React.FC<CommentActionsProps> = ({ commentId, onAction }) => {
  const handleDelete = async () => {
    console.log('handleDelete:', { commentId, token: localStorage.getItem('token') });
    try {
      const url = `/api/admin/comment/comments/${commentId}`;
      console.log('Sending request to:', url);
      await axios.delete(url, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        withCredentials: true,
      });
      toast.success('Đã xóa bình luận');
      onAction();
    } catch (err: any) {
      console.error('handleDelete error:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message,
      });
      toast.error(err.response?.data?.message || 'Lỗi khi xóa bình luận');
    }
  };

  return (
    <div className="space-x-2">
      <button
        onClick={handleDelete}
        className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
      >
        Xóa
      </button>
    </div>
  );
};

export default CommentActions;