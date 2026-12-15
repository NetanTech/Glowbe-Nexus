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
      <Suspense fallback={<div className="text-sm text-muted">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
