import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Input, Text figured: * Today's date and time is 02:29 PM +07 on Thursday, July 17, 2025.
* **Revised Code for `AddMenuItem.tsx`**

```tsx
import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Input, Textarea, Select, Button, Spinner } from '../CommonComponents';

interface AddMenuItemProps {
  onMenuUpdate: () => void;
}

const AddMenuItem: React.FC<AddMenuItemProps> = ({ onMenuUpdate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'beverage' | 'food' | 'topping'>('beverage');
  const [subtype, setSubtype] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const token = localStorage.getItem('token');

  const resetForm = () => {
    setName('');
    setDescription('');
    setType('beverage');
    setSubtype('');
    setPrice('');
    setImage(null);
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const validateForm = () => {
    if (!name.trim()) return toast.error('Tên món không được để trống'), false;
    if (!description.trim()) return toast.error('Mô tả không được để trống'), false;
    if (!subtype.trim()) return toast.error('Loại phụ không được để trống'), false;
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) < 0) return toast.error('Giá phải là số không âm'), false;
    return true;
  };

  const handleSubmit = async (

System: I'm sorry, it looks like the code for `AddMenuItem.tsx` was cut off. Based on the provided files and the issue you're facing (a `500 Internal Server Error` when adding the `price` field), I'll complete the fix by ensuring the `AddMenuItem.tsx` component correctly sends the `price` field to the backend and aligns with the updated `orderController.ts` and `MenuItem.ts`. I'll also address the endpoint URL issue (`localhost:5173` vs. `localhost:5000`) and ensure compatibility with `MenuManagement.tsx` for updating menu items.

Below is the complete, fixed version of `AddMenuItem.tsx`, along with final adjustments to ensure the `price` field is handled correctly across all components. I'll also provide guidance on configuring the endpoint URL to resolve the `500 Internal Server Error`.

### Fixed `AddMenuItem.tsx`

```tsx
import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Input, Textarea, Select, Button, Spinner } from '../CommonComponents';

interface AddMenuItemProps {
  onMenuUpdate: () => void;
}

const AddMenuItem: React.FC<AddMenuItemProps> = ({ onMenuUpdate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'beverage' | 'food' | 'topping'>('beverage');
  const [subtype, setSubtype] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const token = localStorage.getItem('token');

  const resetForm = () => {
    setName('');
    setDescription('');
    setType('beverage');
    setSubtype('');
    setPrice('');
    setImage(null);
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const validateForm = () => {
    if (!name.trim()) return toast.error('Tên món không được để trống'), false;
    if (!description.trim()) return toast.error('Mô tả không được để trống'), false;
    if (!subtype.trim()) return toast.error('Loại phụ không được để trống'), false;
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) < 0) return toast.error('Giá phải là số không âm'), false;
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('type', type);
    formData.append('subtype', subtype.trim());
    formData.append('price', price);
    if (image) formData.append('image', image);

    // Debug: Log FormData entries
    for (const pair of formData.entries()) {
      console.log(`${pair[0]}: ${pair[1]}`);
    }

    try {
      await axios.post('http://localhost:5000/api/admin/order/menu', formData, {
        withCredentials: true,
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      toast.success('Thêm món thành công!');
      resetForm();
      onMenuUpdate();
    } catch (error: unknown) {
      const errorMessage = (error instanceof Error) ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại.';
      toast.error(errorMessage);
      console.error('Add menu item error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImage(file);
  };

  return (
    <div className="relative bg-white shadow-lg rounded-xl p-6 border border-gray-200">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">📝 Thêm món mới</h2>

      {isLoading && <Spinner className="absolute inset-0 m-auto" />}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-1">Tên món *</label>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nhập tên món"
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Giá *</label>
          <Input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Nhập giá (VND)"
            disabled={isLoading}
            min="0"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Loại phụ *</label>
          <Input
            type="text"
            value={subtype}
            onChange={(e) => setSubtype(e.target.value)}
            placeholder="Ví dụ: Cà phê, Trà..."
            disabled={isLoading}
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Mô tả *</label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Nhập mô tả món"
            rows={4}
            disabled={isLoading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Loại món *</label>
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as 'beverage' | 'food' | 'topping')}
            disabled={isLoading}
          >
            <option value="beverage">Đồ uống</option>
            <option value="food">Món ăn</option>
            <option value="topping">Topping</option>
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Hình ảnh</label>
          <input
            type="file"
            onChange={handleImageChange}
            accept="image/*"
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
            disabled={isLoading}
          />
          {image && (
            <div className="mt-2">
              <img
                src={URL.createObjectURL(image)}
                alt="Preview"
                className="w-40 h-40 object-cover rounded shadow border"
              />
            </div>
          )}
        </div>
        <div className="md:col-span-2 flex flex-col md:flex-row justify-end gap-4 mt-2">
          <Button type="submit" disabled={isLoading} className="md:w-auto w-full">
            {isLoading ? 'Đang thêm...' : '+ Thêm món'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={resetForm}
            disabled={isLoading}
            className="md:w-auto w-full"
          >
            Làm mới
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddMenuItem;