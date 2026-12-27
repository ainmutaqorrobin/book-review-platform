import { Metadata } from "next";
import ChangePasswordPanel from "@/components/account/change-password-panel";

export const metadata: Metadata = { title: "Change password" };

export default function ChangePasswordPage() {
  return <ChangePasswordPanel />;
}
