import { useState } from 'react';
import './App.css';
 
const skills = ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'Git & GitHub'];
 
const projects = [
  { title: 'To-Do List App', tech: 'HTML, CSS, JavaScript', desc: 'Task manager with add, delete, move up/down and checkbox features.' },
  { title: 'Snake & Ladder Game', tech: 'HTML, CSS, JavaScript', desc: 'Two-player board game with dice, snakes and ladders.' },
  { title: 'E-Commerce Website', tech: 'Node.js, Express, JavaScript', desc: 'Online shop with cart, payment, orders and a seller panel.' }
];
 
function Navbar() {
  return (
    <nav className="navbar">
      <h2 className="logo">My Portfolio</h2>
      <ul>
        <li><a href="#home">Home</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#skills">Skills</a></li>
        <li><a href="#projects">Projects</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  );
}
 
function Hero() {
  return (
    <section id="home" className="hero">
      <h1>Hi, I am <span>Your Name</span></h1>
      <p>Full Stack Web Developer</p>
      <a href="#contact" className="btn">Contact Me</a>
    </section>
  );
}
 
function About() {
  return (
    <section id="about" className="section">
      <h2>About Me</h2>
      <p>
        I am a B.Tech student who loves building web applications. I am learning
        full stack development and I enjoy solving problems with code.
      </p>
    </section>
  );
}
 
function Skills() {
  return (
    <section id="skills" className="section alt">
      <h2>Skills</h2>
      <div className="skill-list">
        {skills.map((skill) => (
          <span key={skill} className="skill">{skill}</span>
        ))}
      </div>
    </section>
  );
}
 
function Projects() {
  return (
    <section id="projects" className="section">
      <h2>Projects</h2>
      <div className="project-list">
        {projects.map((p) => (
          <div key={p.title} className="project-card">
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
            <small>{p.tech}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
 
function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
 
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSent(false);
  };
 
  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', message: '' });
  };
 
  return (
    <section id="contact" className="section alt">
      <h2>Contact Me</h2>
      <form onSubmit={handleSubmit} className="contact-form">
        <label htmlFor="contact-name">Your name</label>
        <input id="contact-name" type="text" name="name" autoComplete="name" placeholder="Your name" value={form.name} onChange={handleChange} required />
        <label htmlFor="contact-email">Your email</label>
        <input id="contact-email" type="email" name="email" autoComplete="email" placeholder="Your email" value={form.email} onChange={handleChange} required />
        <label htmlFor="contact-message">Your message</label>
        <textarea id="contact-message" name="message" rows="4" placeholder="Your message" value={form.message} onChange={handleChange} required></textarea>
        <button type="submit" className="btn">Send Message</button>
      </form>
      {sent && <p className="success" role="status">Thank you! This demo does not email or store messages yet.</p>}
    </section>
  );
}
 
function Footer() {
  return <footer className="footer">&copy; 2026 Your Name. All rights reserved.</footer>;
}
 
export default function App() {
  return (
    <div>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
