import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AuthPage.css";

type Tab = "login" | "register";

export function AuthPage() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();

  const [tab, setTab] = useState<Tab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const reset = (nextTab: Tab) => {
    setTab(nextTab);
    setError(null);
    setSuccess(null);
    setEmail("");
    setPassword("");
    setFullName("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (tab === "login") {
        const { error } = await signIn(email, password);
        if (error) {
          setError(error);
        } else {
          navigate("/board", { replace: true });
        }
      } else {
        if (!fullName.trim()) {
          setError("Введите ваше имя");
          return;
        }
        const { error } = await signUp(email, password, fullName.trim());
        if (error) {
          setError(error);
        } else {
          setSuccess(
            "Регистрация прошла успешно! Проверьте почту для подтверждения, затем войдите.",
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo__icon">🎓</span>
          <h1>Образовательная доска</h1>
          <p>Интерактивная доска в стиле Miro</p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            role="tab"
            type="button"
            aria-selected={tab === "login"}
            className={`auth-tab ${tab === "login" ? "auth-tab--active" : ""}`}
            onClick={() => reset("login")}
          >
            Войти
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === "register"}
            className={`auth-tab ${tab === "register" ? "auth-tab--active" : ""}`}
            onClick={() => reset("register")}
          >
            Регистрация
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {tab === "register" && (
            <div className="form-field">
              <label htmlFor="fullName">Имя</label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                placeholder="Иван Иванов"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-field">
            <label htmlFor="email">Электронная почта</label>
            <input
              id="email"
              type="email"
              autoComplete={tab === "login" ? "username" : "email"}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              type="password"
              autoComplete={
                tab === "login" ? "current-password" : "new-password"
              }
              placeholder={tab === "register" ? "Минимум 6 символов" : "••••••••"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {error && <div className="auth-error" role="alert">{error}</div>}
          {success && <div className="auth-success" role="status">{success}</div>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading
              ? "Загрузка…"
              : tab === "login"
                ? "Войти"
                : "Создать аккаунт"}
          </button>
        </form>
      </div>
    </div>
  );
}
