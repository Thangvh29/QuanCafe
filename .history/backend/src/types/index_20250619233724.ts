export interface User {
  _id?: string;
  name: string;
  phone?: string;
  email?: string;
  password?: string; // Thêm password
  role: "user" | "admin" | "staff";
  oauthProvider?: "google" | "facebook";
  oauthId?: string;
  address?: string; // Thêm address
  avatar?: string;
  hobbies?: string;
  savedVouchers?: string[];
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}