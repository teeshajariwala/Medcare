import React, { useState } from "react";
import { BrowserRouter as Router, Route, Routes, Link } from "react-router-dom";
import "./App.css";

// Home Component
const Home = () => (
  <div className="container">
    <h1>Welcome to the Recruitment System</h1>
    <p>Find your next job or the perfect candidate!</p>
    <Link to="/login" className="btn">Login</Link>
    <Link to="/register" className="btn">Register</Link>
  </div>
);

// Login Component
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    alert("Login functionality will be implemented");
  };

  return (
    <div className="container">
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

// Register Component
const Register = () => {
  const [userType, setUserType] = useState("candidate");
  return (
    <div className="container">
      <h2>Register</h2>
      <select onChange={(e) => setUserType(e.target.value)}>
        <option value="candidate">Candidate</option>
        <option value="recruiter">Recruiter</option>
      </select>
      <input type="text" placeholder="Full Name" required />
      <input type="email" placeholder="Email" required />
      <input type="password" placeholder="Password" required />
      <button>Register as {userType}</button>
    </div>
  );
};

// Job Listings Component
const JobListings = () => {
  const jobs = [
    { id: 1, title: "Software Engineer", company: "TechCorp" },
    { id: 2, title: "Data Scientist", company: "DataX" },
  ];
  return (
    <div className="container">
      <h2>Job Listings</h2>
      <ul>
        {jobs.map((job) => (
          <li key={job.id}>{job.title} at {job.company}</li>
        ))}
      </ul>
    </div>
  );
};

// App Component
const App = () => {
  return (
    <Router>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/jobs">Jobs</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs" element={<JobListings />} />
      </Routes>
    </Router>
  );
};

export default App;
