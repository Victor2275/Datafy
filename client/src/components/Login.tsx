import "./Login.css"
import { useEffect, useState } from "react";
import logo from "../assets/spotify-logo.svg"

export default function Login() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("loggedIn") === "true") {
      setLoggedIn(true);
      window.history.replaceState({}, "", "/");
    }
  }, []);

function handleLogin() {
    window.location.href = "https://127.0.0.1:5050/auth/login";
}

  return (
    <button
      className="spotify-login"
      onClick={!loggedIn ? handleLogin : undefined}
    >
      {loggedIn ? "Account" : "Login"}
      <img src={logo} className="spotify-logo" />
    </button>
  );
}