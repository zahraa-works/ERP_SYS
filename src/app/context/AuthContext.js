"use client";
import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children, initialUser }) {
  // نستقبل بيانات المستخدم القادمة من السيرفر كقيمة ابتدائية
  const [user, setUser] = useState(initialUser);
  const [cartCount, setCartCount] = useState(0);

  return (
    <AuthContext.Provider value={{ user, setUser, cartCount, setCartCount }}>
      {children}
    </AuthContext.Provider>
  );
}

// هوك مخصص لسهولة الاستخدام في أي مكون
export const useAuth = () => useContext(AuthContext);
