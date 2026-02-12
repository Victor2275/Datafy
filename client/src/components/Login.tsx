import "./Login.css"
import logo from "../assets/spotify-logo.svg"

function handleLogin() {
    // to be populated when API/OAuth portion is completed
}

export default function Login() {
    return (
        <button 
            className="spotify-login" 
            onClick={handleLogin}
        >
            Login
            <img src={logo} className="spotify-logo"/>
        </button>
    );
}