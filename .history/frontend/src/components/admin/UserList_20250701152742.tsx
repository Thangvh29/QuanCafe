import React from 'react';
import type { User } from '../../types/types';

interface UserListProps {
  users: User[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const UserList: React.FC<UserListProps> = ({ users, onEdit, onDelete }) => {
  console.log('Users in UserList:', users); // Debug
  return (
    <div>
      <h2>Danh sách người dùng</h2>
      <button onClick={() => onEdit('new')}>Thêm người dùng</button>
      <table>
        <thead>
          <tr>
            <th>Tên</th>
            <th>Email</th>
            <th>Số điện thoại</th>
            <th>Quyền</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone || 'N/A'}</td>
                <td>{user.role}</td>
                <td>
                  <button onClick={() => onEdit(user._id)}>Sửa</button>
                  <button onClick={() => onDelete(user._id)}>Xóa</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5}>Không có người dùng</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UserList;