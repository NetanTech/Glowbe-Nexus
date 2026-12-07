import { Suspense } from "react";
import AuthLayout from "../components/AuthLayout";
import LoginForm from "./components/LoginForm";
import ResetNotice from "./components/ResetNotice";

export default function LoginPage() {
  return (
    <AuthLayout>
      <Suspense fallback={null}>
        <ResetNotice />
      </Suspense>
      <LoginForm />
    </AuthLayout>
  );
}
