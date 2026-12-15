import { Suspense } from "react";
import AuthLayout from "../../../components/AuthLayout";
import GoogleCallback from "./components/GoogleCallback";

export default function GoogleCallbackPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<p className="text-sm text-muted">Finishing Google sign-in...</p>}>
        <GoogleCallback />
      </Suspense>
    </AuthLayout>
  );
}
