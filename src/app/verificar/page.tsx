import { Suspense } from "react";
import { EmailActionPage } from "@/features/email-action/components/EmailActionPage";

export default function VerifyPage() {
  return <Suspense><EmailActionPage /></Suspense>;
}
