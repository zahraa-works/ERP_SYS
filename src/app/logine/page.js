import React from "react";
import LoginClient from "../components/LoginClient";

export default function LoginPage() {
  return (
    <LoginClient
      apiEndpoint="/api/logine"
      registerEndpoint="/api/usersRegister"
      redirectTo="/products"
      backgroundUrl="/image/p1.jpg"
    />
  );
}