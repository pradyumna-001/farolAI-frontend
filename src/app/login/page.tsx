import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="login-page">
      <section className="login-card">
        <p className="brand">Farol AI</p>
        <h1>Painel do corretor</h1>
        <p className="muted">Entre com o e-mail e a senha da sua corretora.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
      </section>
    </main>
  );
}
