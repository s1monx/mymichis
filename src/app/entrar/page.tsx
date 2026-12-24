import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };

export default function Login() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4 py-10">
      <h1 className="mb-7 font-marca text-5xl leading-none">
        <Link href="/">MyMichis</Link>
      </h1>
      <LoginForm />
    </main>
  );
}
