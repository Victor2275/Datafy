import "./Login.css"
import { useEffect } from "react";
import logo from "../assets/spotify-logo.svg"

interface LoginProps {
  loggedIn: boolean;
  setLoggedIn: (v: boolean) => void;
}

export default function Login({ loggedIn, setLoggedIn }: LoginProps) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("loggedIn") === "true") {
      setLoggedIn(true);
      window.history.replaceState({}, "", "/");
    }
  }, []);

  function handleLogin() {
    window.location.href = "/auth/login";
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