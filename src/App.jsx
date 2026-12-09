import HeroCharacter from "./components/HeroCharacter";

const GITHUB = "https://github.com/aakashtayade";
const LINKEDIN = "https://www.linkedin.com/in/aakashtayade";
const EMAIL = "taydeaakash319@gmail.com";

const stats = [
  ["MCA", "Currently pursuing"],
  ["React", "Primary focus"],
  ["MERN", "Development stack"],
  ["4", "Projects built"],
];

const skills = [
  ["Frontend", "Responsive, interactive interfaces.", ["HTML5", "CSS3", "JavaScript", "React.js", "Bootstrap"]],
  ["Backend", "APIs and server-side applications.", ["Node.js", "Express.js", "REST APIs", "MVC", "Authentication"]],
  ["Database", "Structured and NoSQL data.", ["MongoDB", "MySQL", "SQL", "PostgreSQL (basics)"]],
  ["Tools", "How I build, test and ship.", ["Git", "GitHub", "VS Code", "Postman", "WordPress"]],
  ["SEO & Marketing", "Sites that are fast and easy to find.", ["On-Page SEO", "Keyword Research", "Technical SEO", "Local SEO", "Google Analytics", "Search Console"]],
];

// Paste each project's live URL into `live` and its repo URL into `code`.
// A button only shows when its link is filled in.
const projects = [
  {
    name: "Tours & Travel Management System",
    text: "A responsive travel app for browsing and booking tours, built from reusable React components with MongoDB storing tour and booking data.",
    tags: ["React.js", "MongoDB", "JavaScript"],
    live: "",
    code: "",
  },
  {
    name: "Food Delivery System",
    text: "A food ordering and delivery web app with interactive menu browsing, order management and optimized database schemas.",
    tags: ["React.js", "MongoDB", "JavaScript"],
    live: "",
    code: "",
  },
  {
    name: "MDIIT",
    text: "An educational website presenting courses, career opportunities and institute information through a responsive interface.",
    tags: ["React", "Node.js", "Tailwind CSS", "MongoDB"],
    live: "",
    code: "",
  },
  {
    name: "Online Recharge",
    text: "A clean, responsive website for exploring and accessing mobile recharge services.",
    tags: ["HTML", "CSS", "JavaScript"],
    live: "",
    code: "",
  },
];

const Ext = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children} ↗
  </a>
);

export default function App() {
  return (
    <>
      <HeroCharacter />

      <main>
        <section id="about" className="sec">
          <p className="eyebrow">01 — About me</p>
          <h2>Developer who cares about speed, clarity and being found.</h2>
          <div className="about">
            <div>
              <p>
                I&rsquo;m a web developer and MCA student (expected 2027) from
                Surat, Gujarat. My main stack is React.js with the MERN
                ecosystem — Node.js, Express.js and MongoDB — and I enjoy
                turning ideas into clean, responsive applications.
              </p>
              <p>
                Alongside development I work on SEO and digital marketing:
                on-page and technical SEO, keyword research, Google Analytics
                and Search Console. It means the sites I build are fast,
                search-friendly and easier for people to find.
              </p>
              <p className="muted">
                Education: MCA, Bhagwan Mahavir College of Management · BCA,
                Udhna Citizen College, VNSGU.
              </p>
            </div>
            <dl className="stats">
              {stats.map(([big, small]) => (
                <div key={big}>
                  <dt>{big}</dt>
                  <dd>{small}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="skills" className="band band--dark">
          <div className="sec">
            <p className="eyebrow">02 — Skills &amp; technologies</p>
            <h2>Tools I use to build and promote ideas.</h2>
            <div className="cards">
              {skills.map(([title, blurb, items], i) => (
                <article key={title} className="card">
                  <span className="num">0{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{blurb}</p>
                  <ul className="tags">
                    {items.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="sec">
          <p className="eyebrow">03 — Selected work</p>
          <h2>Things I&rsquo;ve built.</h2>
          <div className="projects">
            {projects.map((p, i) => (
              <article key={p.name} className="project">
                <span className="num">0{i + 1}</span>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <ul className="tags tags--light">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className="links">
                  {p.live && <Ext href={p.live}>Live demo</Ext>}
                  {p.code && <Ext href={p.code}>Code</Ext>}
                </div>
              </article>
            ))}
          </div>
          <p className="muted">
            More on <Ext href={GITHUB}>GitHub</Ext>.
          </p>
        </section>

        <section id="contact" className="band band--red">
          <div className="sec">
            <p className="eyebrow">04 — Get in touch</p>
            <h2>Let&rsquo;s build something.</h2>
            <p className="lead">
              Open to web development and SEO opportunities — full-time,
              freelance or internships.
            </p>
            <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <div className="links">
              <Ext href={LINKEDIN}>LinkedIn</Ext>
              <Ext href={GITHUB}>GitHub</Ext>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <span>© 2026 Aakash Tayade · Surat, Gujarat</span>
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Back to top ↑</a>
      </footer>
    </>
  );
}
