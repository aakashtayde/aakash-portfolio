import { useEffect, useRef } from "react";
import { createHeadTrackerEngine } from "./headTrackerEngine";
import "./HeroCharacter.css";

// Cursor-tracking hero. Frames are served from /public/frames.
export default function HeroCharacter() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const engine = createHeadTrackerEngine(canvasRef.current, {
      framesBaseUrl: "/frames",
    });
    engine.start();
    return () => engine.destroy();
  }, []);

  return (
    <header className="hero">
      <div className="hero__topbar">
        <span className="hero__mark">Aakash Tayade</span>
        <nav className="hero__nav" aria-label="Primary">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </div>

      <div className="hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">Web Developer · MCA Student</p>
          <h1 className="hero__headline">Building modern web experiences.</h1>
          <p className="hero__lede">
            I&rsquo;m Aakash Tayade, a web developer from Surat, Gujarat. I build
            responsive, user-focused web applications with React, Node.js,
            Express.js and MongoDB.
          </p>
          <div className="hero__actions">
            <a className="hero__cta" href="#work">View my work</a>
            <a className="hero__cta" href="#contact">Let&rsquo;s connect</a>
          </div>
        </div>

        <div className="hero__figure" aria-hidden="true">
          <canvas ref={canvasRef} className="hero__canvas" />
        </div>
      </div>

      <div className="hero__scrollcue" aria-hidden="true">
        <span />
      </div>
    </header>
  );
}
