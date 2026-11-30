import { useState } from "react";
import { login } from "../api/services";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await login({ email, password });

      // ✅ Save token in browser
      localStorage.setItem("token", res.data.token);

      toast.success("Login successful ✅");
      console.log("Logged user:", res.data.user);

      // ✅ Redirect after login (optional)
      window.location.href = "/dashboard";
    } catch (err) {
      console.log(err);
      const msg = err.response?.data?.message || "Login failed ❌";
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Login</h2>

      {error && (
        <div style={{ color: "#ef4444", marginBottom: 12 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br /><br />

        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <br /><br />

        <button type="submit">Login</button>
      </form>
    </div>
  );
}
