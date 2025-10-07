import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { debounce } from 'lodash';
import { useAuth } from '../../context/AuthProvider';
import AdminSidebarComment from '../../../components/admin/AdminSidebarComment';
import { toast } from 'react-toastify';

interface Comment {
  _id: string;
  content: string;
  user: { _id: string; name: string; email: string };
  rating: number;
  status: 'active' | 'archived';
  createdAt: string;
}

const CommentManagementPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'today' | 'history'>('today');
  const [comments, setComments] = useState<Comment[]>([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || !user.role || user.role !== 'admin') {
      navigate('/login', { state: { from: location }, replace: true });
    } else {
      fetchComments(activeTab);
    }
  }, [user, navigate, location, activeTab]);

  const fetchComments = debounce(async (tab: string) => {
    try {
      const endpoint =
        tab === 'today' ? '/api/admin/comment/comments/today' : '/api/admin/comment/comments/history';
      const response = await axios.get(endpoint, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      setComments(response.data.comments || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast.error('Lỗi khi tải danh sách bình luận');
    }
  }, 500);

  const handleCommentUpdate = () => {
    fetchComments(activeTab);
  };

  const handleTabChange = (tab: 'today' | 'history') => {
    setActiveTab(tab);
  };

  if (!user || !user.role || user.role !== 'admin') return null;

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-4rem)] pt-0">
      <AdminSidebarComment
        activeTab={activeTab}
        onTabChange={handleTabChange}
        comments={comments}
        onCommentUpdate={handleCommentUpdate}
      />
    </div>
  );
};

export default CommentManagementPage;