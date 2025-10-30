// src/Pages/Home.jsx
import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <div className="home-container">
      {/* Floating particles */}
      <div className="particle"></div>
      <div className="particle"></div>
      <div className="particle"></div>
      <div className="particle"></div>
      <div className="particle"></div>
      <div className="particle"></div>
      <div className="particle"></div>
      <div className="particle"></div>
      
      <div className="home-content">
        <h1 className="home-title">TaskFlow</h1>
        <p className="home-subtitle">
          Organize your life, one task at a time
        </p>
        <nav className="home-nav">
          <Link to="/signup" className="nav-link">Get Started</Link>
          <Link to="/login" className="nav-link">Sign In</Link>
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
        </nav>
      </div>
    </div>
  );
}