#![recursion_limit = "1024"]
use yew::prelude::*;

const LINKEDIN: &str = "https://www.linkedin.com/in/abinesh-karki-27a807218/";
const GITHUB: &str = "https://github.com/Abinesh-karki";

#[function_component(App)]
fn app() -> Html {
    let menu_open = use_state(|| false);
    let toggle_menu = {
        let menu_open = menu_open.clone();
        Callback::from(move |_| menu_open.set(!*menu_open))
    };
    let close_menu = {
        let menu_open = menu_open.clone();
        Callback::from(move |_| menu_open.set(false))
    };
    let nav_class = if *menu_open { "nav-links open" } else { "nav-links" };

    html! {
        <>
            <a class="skip-link" href="#main">{"Skip to content"}</a>
            <header class="site-header">
                <a class="brand" href="#home" aria-label="Abinesh Karki, home">
                    <span class="brand-mark" aria-hidden="true">{"A"}</span><span>{"Abinesh Karki"}</span>
                </a>
                <button class="menu-toggle" type="button" aria-expanded={menu_open.to_string()} aria-controls="main-nav" onclick={toggle_menu}>
                    <span></span><span></span><span class="sr-only">{"Toggle menu"}</span>
                </button>
                <nav id="main-nav" class={nav_class} aria-label="Main navigation">
                    <a href="#about" onclick={close_menu.clone()}>{"About"}</a>
                    <a href="#work" onclick={close_menu.clone()}>{"Work"}</a>
                    <a href="#contact" class="nav-contact" onclick={close_menu}>{"Get in touch"}</a>
                </nav>
            </header>
            <main id="main">
                <section class="hero section-wrap" id="home">
                    <div class="hero-copy">
                        <p class="eyebrow">{"Cybersecurity student · Nepal"}</p>
                        <h1>{"Building identity tools that ask for "}<span class="accent">{"consent"}</span>{" first"}</h1>
                        <p class="hero-description">{"Hi, I’m Abinesh. I study cybersecurity and work on privacy, application security and useful things for the web."}</p>
                        <div class="hero-actions">
                            <a class="button button-primary" href="#work">{"See my work"}</a>
                            <a class="text-link" href={LINKEDIN} target="_blank" rel="noopener noreferrer">{"LinkedIn "}<span aria-hidden="true">{"↗"}</span></a>
                        </div>
                    </div>
                    <figure class="hero-art">
                        <div class="consent-card">
                            <div class="consent-head">
                                <span class="consent-title">{"Access request"}</span>
                                <span class="consent-state"><i></i>{"Waiting for you"}</span>
                            </div>
                            <p class="consent-who">{"Sample Bank Ltd. wants to verify your identity"}</p>
                            <ul class="consent-items">
                                <li><span>{"Citizenship document"}</span><span class="mono">{"Read once"}</span></li>
                                <li><span>{"KYC verification"}</span><span class="mono">{"Signed"}</span></li>
                                <li><span>{"Access expires"}</span><span class="mono">{"24 h"}</span></li>
                            </ul>
                            <div class="consent-actions">
                                <span class="fake-btn fake-btn-quiet">{"Decline"}</span>
                                <span class="fake-btn fake-btn-accent">{"Allow for 24 h"}</span>
                            </div>
                            <div class="consent-log">
                                <span class="mono">{"Access history"}</span>
                                <span>{"Last shared 12 days ago · revoked"}</span>
                            </div>
                        </div>
                        <figcaption>{"Kagajapatra concept, fictional data"}</figcaption>
                    </figure>
                </section>

                <section class="about section-wrap" id="about">
                    <p class="section-index">{"About"}</p>
                    <div class="about-grid">
                        <h2>{"Curious about how things "}<span class="accent">{"break"}</span>{", driven to make them safer"}</h2>
                        <div class="about-copy">
                            <p>{"I’m an aspiring security practitioner who enjoys exploring the space where software, privacy and real people meet. I learn by designing, building and testing practical projects."}</p>
                            <p>{"My current focus is Kagajapatra: a proposal and prototype exploring consent-based KYC and secure document storage for Nepal. The goal is to give people clearer control over when their identity information is shared."}</p>
                            <div class="about-links">
                                <a href={GITHUB} target="_blank" rel="noopener noreferrer">{"GitHub "}<span aria-hidden="true">{"↗"}</span></a>
                                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">{"LinkedIn "}<span aria-hidden="true">{"↗"}</span></a>
                            </div>
                        </div>
                    </div>
                </section>

                <section class="work section-wrap" id="work">
                    <p class="section-index">{"Selected work"}</p>
                    <div class="work-heading"><h2>{"What I’m building"}</h2><p>{"Projects I’m designing, building and testing"}</p></div>
                    <article class="project-card">
                        <div class="project-visual">
                            <div class="vault-window">
                                <div class="window-bar"><span></span><span></span><span></span><b>{"kagajapatra / vault"}</b></div>
                                <div class="vault-content">
                                    <div class="vault-sidebar" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                                    <div class="vault-main">
                                        <div class="vault-heading"><span>{"My documents"}</span><small>{"Encrypted"}</small></div>
                                        <div class="doc-row">
                                            <span class="doc-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></span>
                                            <span><b>{"Citizenship document"}</b><small>{"Encrypted · private"}</small></span>
                                            <span class="lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>
                                        </div>
                                        <div class="doc-row">
                                            <span class="doc-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></span>
                                            <span><b>{"KYC verification"}</b><small>{"Consent required"}</small></span>
                                            <span class="lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>
                                        </div>
                                        <div class="consent-chip">{"Access controlled by you"}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="project-info">
                            <div class="project-meta"><span>{"Privacy engineering"}</span><span class="project-status"><i></i>{"In development"}</span></div>
                            <h3>{"Kagajapatra"}</h3>
                            <p class="project-subtitle">{"Consent-based central KYC and secure document vault"}</p>
                            <p class="project-description">{"A Nepal-focused project exploring a safer way to verify identity once and share it with banks or organizations only with a person’s consent. The proposal centers on browser-side encryption, time-limited sharing, signed verification and an access history."}</p>
                            <ul class="tag-list"><li>{"Privacy engineering"}</li><li>{"React (proposal stack)"}</li><li>{"Django REST"}</li><li>{"Application security"}</li></ul>
                            <div class="project-actions">
                                <a class="button button-secondary" href="https://kagajapatra.com/" target="_blank" rel="noopener noreferrer">{"Visit project "}<span aria-hidden="true">{"↗"}</span></a>
                                <a class="text-link" href={GITHUB} target="_blank" rel="noopener noreferrer">{"GitHub "}<span aria-hidden="true">{"↗"}</span></a>
                            </div>
                            <p class="prototype-note">{"Academic prototype. Not connected to real bank or government systems, and testing uses fictional data."}</p>
                        </div>
                    </article>
                    <div class="more-work"><span>{"More projects and code"}</span><a class="text-link" href={GITHUB} target="_blank" rel="noopener noreferrer">{"Explore my GitHub "}<span aria-hidden="true">{"↗"}</span></a></div>
                </section>

                <section class="contact section-wrap" id="contact">
                    <div class="contact-inner">
                        <p class="section-index">{"Contact"}</p>
                        <h2>{"Working on security or privacy? Let’s talk"}</h2>
                        <p>{"Have a project, idea or opportunity to discuss? I’d be glad to connect."}</p>
                        <a class="button button-primary" href={LINKEDIN} target="_blank" rel="noopener noreferrer">{"Message me on LinkedIn"}</a>
                    </div>
                </section>
            </main>
            <footer class="site-footer section-wrap">
                <a class="brand" href="#home"><span class="brand-mark" aria-hidden="true">{"A"}</span><span>{"Abinesh Karki"}</span></a>
                <span class="mono">{"Built with Rust, Yew and WebAssembly"}</span>
                <a class="text-link" href="#home">{"Back to top ↑"}</a>
            </footer>
        </>
    }
}

fn main() {
    yew::Renderer::<App>::new().render();
}
