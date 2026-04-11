"use client";

import React, { useEffect, useRef, useState } from 'react';

export default function Portfolio() {
  const canvasContainerRef = useRef(null);

  useEffect(() => {
    // Dynamic import to prevent SSR issues with three.js
    import('../lib/three/main.js').then((module) => {
      if (module.initMain) module.initMain(canvasContainerRef.current);
    });
  }, []);

  const [showRedirectPopup, setShowRedirectPopup] = useState(false);

  const handleRedirectWarning = () => {
    setShowRedirectPopup(true);
  };

  useEffect(() => {
    window.addEventListener('showGoalsWarning', handleRedirectWarning);
    return () => window.removeEventListener('showGoalsWarning', handleRedirectWarning);
  }, []);

  const confirmRedirect = () => {
    window.location.href = "https://mikhail-2026-site.vercel.app/";
  };

  return (
    <>
      <div className="noise-overlay"></div>

      {showRedirectPopup && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex',
          justifyContent: 'center', alignItems: 'center'
        }}>
          <div style={{
            background: '#111', padding: '30px', borderRadius: '15px', border: '1px solid #333',
            textAlign: 'center', maxWidth: '400px', color: '#fff'
          }}>
            <h3 style={{ marginBottom: '15px' }}>Warning</h3>
            <p style={{ marginBottom: '20px', color: '#a0a0a0' }}>
              You will be redirected to the site with Michael's goals for 2026.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button 
                onClick={() => setShowRedirectPopup(false)}
                style={{ padding: '10px 20px', background: '#333', border: 'none', color: '#fff', borderRadius: '5px', cursor: 'pointer' }}
              >Cancel</button>
              <button 
                onClick={confirmRedirect}
                style={{ padding: '10px 20px', background: '#3b82f6', border: 'none', color: '#fff', borderRadius: '5px', cursor: 'pointer' }}
              >Redirect</button>
            </div>
          </div>
        </div>
      )}

      {/* Circle Icon for Redirect */}
      <div 
        onClick={handleRedirectWarning}
        style={{
          position: 'fixed', bottom: '30px', right: '30px', width: '60px', height: '60px',
          background: 'rgba(255, 255, 255, 0.1)', borderRadius: '50%',
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          cursor: 'pointer', zIndex: 1000, backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)', transition: '0.3s'
        }}
        title="Goals for 2026"
        className="redirect-circle"
      >
        <i className="fa-solid fa-bullseye" style={{ fontSize: '24px', color: '#fff' }}></i>
      </div>

      <main>
          {/* SECTION 0: HERO (3D) */}
          <section id="hero">
              <div id="canvas-container" ref={canvasContainerRef}></div>
              <div className="content text-center">
                  <h1>Mikhail<br/>Shchegolev</h1>
                  <div className="subtitle">Product & Tech Lead & Equity Researcher</div>
              </div>
          </section>

          {/* SECTION 1: EXPERIENCE & PROJECTS */}
          <section id="experience">
              <div className="jc-content">
                  <div className="jc-title">// 01. EXPERIENCE & STARTUPS</div>
                  <div className="jc-grid">
                      <div className="jc-card">
                          <div className="date">MOEX GROUP</div>
                          <h3>Product Manager (Intern)</h3>
                          <p>Implemented an internal sales funnel for mutual funds on "ФинУслуги". Reduced CAC by 16x compared to traditional funnels.</p>
                      </div>
                      <div className="jc-card">
                          <div className="date">AAMK AGENCY</div>
                          <h3>Product Manager & Fullstack</h3>
                          <p>Built scalable corporate web apps from scratch. Engineered a Python/LLM script automating B2B sales cycles & pitch decks.</p>
                      </div>
                      <div className="jc-card">
                          <div className="date">FOODSHARE (STARTUP)</div>
                          <h3>Co-Founder & Product Lead</h3>
                          <p>B2B marketplace for HoReCa to monetize surplus food. Sold over $500+ initially, but shut down due to lack of scalable PMF.</p>
                      </div>
                      <div className="jc-card">
                          <div className="date">TRADING</div>
                          <h3>Quantitative Analyst</h3>
                          <p>Developed algorithmic trading strategies finding market inefficiencies (+132% and +23% returns). Built 'Crypton Assistant' bot utilizing the Donchian Channel, MEXC/Bybit APIs.</p>
                      </div>
                  </div>
              </div>
          </section>

          {/* SECTION 2: AI PROJECTS & RESEARCH */}
          <section id="projects">
              <div className="jc-content">
                  <div className="jc-title">// 02. PROJECTS & RESEARCH</div>
                  <div className="jc-grid">
                      <div className="jc-card">
                          <div className="date">WHARTON WInS</div>
                          <h3>GQV Framework & Algo-Trading</h3>
                          <p>Proprietary stock-ranking algorithm (Growth-Quality-Valuation) and Black-Litterman mathematical portfolio optimization.</p>
                      </div>
                      <div className="jc-card">
                          <div className="date">AI & HEALTH TECH</div>
                          <h3>JohnnyHealth</h3>
                          <p>AI-powered physical rehabilitation app utilizing on-device MediaPipe CV for real-time movement tracking.</p>
                      </div>
                      <div className="jc-card">
                          <div className="date">M&A VALUATION</div>
                          <h3>"Beri Zaryad" & CAVA</h3>
                          <p>Built complex DCF/LBO valuation models and Python-based Monte-Carlo simulations for M&A sell-side recommendations.</p>
                      </div>
                      <div className="jc-card" style={{ background: '#f0f0f0', border: 'none' }}>
                          <div className="date">TECH STACK</div>
                          <h3 style={{ fontSize: '1rem', color: '#000' }}>SKILLS & TECH</h3>
                          <p style={{ color: '#333' }}>Python, HTML/CSS/JS, SQL, System Architecture, UI/UX, B2B Sales, DCF/LBO Modeling, Risk Management, API Integrations.</p>
                      </div>
                  </div>
              </div>
          </section>

          {/* SECTION 3: EDUCATION & ACHIEVEMENTS */}
          <section id="education">
              <div className="jc-content">
                  <div className="jc-title">// 03. EDUCATION & AWARDS</div>
                  <div className="jc-grid">
                      <div className="jc-card">
                          <div className="date">ANALYTICS HACKATHON</div>
                          <h3>DANO: 1st Place 🌟</h3>
                          <p>Solved Moscow Exchange's real business problem. Top 4% of 15,000 applicants.</p>
                      </div>
                      <div className="jc-card">
                          <div className="date">BUSINESS CASE</div>
                          <h3>Deadline: 1st Place 🥇</h3>
                          <p>Developed digital product to increase bank deposits among young demographics. (Top 1 of 10,000).</p>
                      </div>
                      <div className="jc-card">
                          <div className="date">OLYMPIADS</div>
                          <h3>All-Russian IT & Math</h3>
                          <p>Prize-Winner. Finalist at "Cognitive Technologies" and "Technocup" (Advanced C++ and Algorithmic solving).</p>
                      </div>
                      <div className="jc-card">
                          <div className="date">CERTIFICATIONS</div>
                          <h3>Courses</h3>
                          <p>T-Education Data Analysis, Coursera Financial Markets, Udemy Python. MBZUAI Grant 2025.</p>
                      </div>
                  </div>
              </div>
          </section>

          {/* SECTION 4: HUMAN LAYER */}
          <section id="human-layer">
              <div className="jc-content text-center">
                  <div className="jc-title">// 04. HUMAN LAYER</div>
                  <div className="quote-card">
                      <h2>"I aim to work in a hedge fund, or better, create my own. Every project is an opportunity to learn, pivot, or scale."</h2>
                      <div className="author">— Mikhail Shchegolev</div>
                  </div>
                  <div style={{ marginTop: '3rem', display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center' }}>
                      <a href="https://t.me/MichaeLR_f" target="_blank" rel="noreferrer" className="jc-card" style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '50px', padding: '15px 30px' }}>
                          Telegram @MichaeLR_f
                      </a>
                      <a href="https://github.com/MicLRoman" target="_blank" rel="noreferrer" className="jc-card" style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '50px', padding: '15px 30px' }}>
                          GitHub @MicLRoman
                      </a>
                      <a href="mailto:mishashegoleh@gmail.com" className="jc-card" style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '50px', padding: '15px 30px' }}>
                          Email
                      </a>
                      <a href="tel:+79614026720" className="jc-card" style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '50px', padding: '15px 30px' }}>
                          +7 961 402 67 20
                      </a>
                  </div>
              </div>
          </section>
      </main>
    </>
  );
}
