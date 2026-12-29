import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

/* ── tiny fade-in hook ── */
function useFadeIn(delay = 0) {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setVisible(true), delay);
        return () => clearTimeout(t);
    }, []);
    return {
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(22px)',
        transition: 'opacity 0.65s ease, transform 0.65s ease',
    };
}

const features = [
    {
        icon: '🎥',
        title: 'Video & Audio Calls',
        desc: 'Start face-to-face calls right in your browser using peer-to-peer WebRTC — no downloads or plugins needed.',
    },
    {
        icon: '🪟',
        title: 'Self-View PiP & Controls',
        desc: 'Mute/unmute your microphone, toggle your camera on or off, and keep track of yourself with a mirrored floating preview.',
    },
    {
        icon: '🖥️',
        title: 'Screen Sharing',
        desc: 'Share your screen with everyone in the room during a call and switch back to your camera whenever you want.',
    },
    {
        icon: '💬',
        title: 'Live In-Meeting Chat',
        desc: 'Send messages in real time via Socket.IO. Anyone joining an active room can catch up on the ongoing conversation.',
    },
    {
        icon: '🧹',
        title: 'Automatic Room Cleanup',
        desc: 'When the last member leaves a meeting, the server removes the room and clears its chat history so rejoining starts fresh.',
    },
    {
        icon: '🔐',
        title: 'Secure Authentication',
        desc: 'Passwords are hashed with bcrypt and user sessions are secured with signed JWT tokens (7-day expiry).',
    },
    {
        icon: '📜',
        title: 'Meeting History',
        desc: 'Create a new meeting code in one click, save joined rooms to MongoDB, and quickly revisit past meetings from History.',
    },
    {
        icon: '📱',
        title: 'Responsive & Link-Based',
        desc: 'Designed for both desktop and mobile screens. Simply share the meeting code or URL to invite someone directly.',
    },
];

const steps = [
    {
        num: '01',
        title: 'Create an Account & Sign In',
        desc: 'Open the Sign In page, create an account with your name, username, and password, and log in to access your dashboard.',
    },
    {
        num: '02',
        title: 'Start or Join a Meeting',
        desc: 'From Home, click New Meeting to generate a unique code, paste an existing code to join, or open a meeting URL directly.',
    },
    {
        num: '03',
        title: 'Preview & Connect',
        desc: 'Allow camera and microphone access in the lobby, enter your display name, and click Connect to enter the call room.',
    },
    {
        num: '04',
        title: 'Collaborate & Revisit',
        desc: 'Use the call bar to toggle audio/video, share your screen, chat live, or end the call. Past codes appear in History for easy rejoin.',
    },
];

const howItWorks = [
    {
        icon: '🔌',
        title: 'Socket.IO Signaling',
        desc: 'When you join a room URL, the backend tracks active room members and relays WebRTC offer, answer, and ICE candidate messages so browsers can find each other.',
    },
    {
        icon: '📡',
        title: 'WebRTC Peer-to-Peer',
        desc: 'Once connected (using Google STUN servers), video and audio stream directly between participants’ browsers for smooth, low-latency calls.',
    },
    {
        icon: '💨',
        title: 'Fresh Ephemeral Rooms',
        desc: 'Chat messages live in server memory only while a room is occupied. The moment every member disconnects, the room entry and messages are destroyed.',
    },
    {
        icon: '🗄️',
        title: 'Express, JWT & MongoDB',
        desc: 'The REST API hashes passwords with bcrypt, issues JWT tokens on login, verifies protected requests via middleware, and stores meeting history in MongoDB.',
    },
];

const techStack = [
    'React 19', 'Vite', 'React Router', 'Material UI', 'Axios',
    'WebRTC', 'Socket.IO', 'Node.js', 'Express', 'MongoDB',
    'Mongoose', 'JWT', 'bcrypt',
];

const creatorSections = [
    {
        icon: '💡',
        title: 'A Little About Me',
        body: `I'm someone who believes that the best way to learn is by building. My journey in technology is driven by curiosity, creativity, and the desire to make things that actually matter.

From solving coding problems to building web applications, I enjoy the process of taking an idea, figuring out how it works, and turning it into something real. I'm still learning, still experimenting, and constantly pushing myself to do better.`,
    },
    {
        icon: '🚀',
        title: 'Behind SyncVerse',
        body: `SyncVerse isn't just another website I've built. It's a part of my journey — an idea that I wanted to bring to life.

Every feature, every design decision, and every line of code represents something I've learned along the way. Building SyncVerse has challenged me to think differently, explore new possibilities, and grow beyond what I knew before.

And this is just the beginning.`,
    },
    {
        icon: '🌱',
        title: 'Beyond Coding',
        body: `When I'm not coding, I'm usually exploring new technologies, learning something interesting, solving problems, or thinking about ideas that I'd love to build someday.

I don't have everything figured out yet, but I'm enjoying the journey and making the most of every opportunity to grow.`,
    },
];

const tags = ['Developer', 'Learner', 'Builder', 'CS Student', 'Problem Solver', 'Creator'];

export default function About() {
    const navigate = useNavigate();
    const hero     = useFadeIn(80);
    const featAnim = useFadeIn(200);
    const useAnim  = useFadeIn(320);
    const workAnim = useFadeIn(420);
    const meAnim   = useFadeIn(520);
    const footer   = useFadeIn(620);

    return (
        <div
            className="aboutPage"
            style={{
                minHeight: '100vh',
                background: '#07070F',
                backgroundImage: 'radial-gradient(ellipse 80% 50% at 50% -5%, rgba(124,58,237,0.22) 0%, transparent 65%)',
                fontFamily: 'Inter, sans-serif',
                color: '#F0F0FF',
            }}
        >
            <Navbar />

            {/* ══ HERO: ABOUT SYNCVERSE ══ */}
            <section style={{
                maxWidth: 860,
                margin: '0 auto',
                padding: '4.5rem 1.5rem 2.5rem',
                textAlign: 'center',
                ...hero,
            }}>
                <span style={{
                    display: 'inline-block',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    color: '#A78BFA',
                    background: 'rgba(124,58,237,0.12)',
                    border: '1px solid rgba(124,58,237,0.28)',
                    padding: '5px 14px',
                    borderRadius: 100,
                    marginBottom: '1.2rem',
                }}>
                    About SyncVerse
                </span>

                <h1 style={{
                    fontSize: 'clamp(2rem, 5vw, 3.2rem)',
                    fontWeight: 900,
                    letterSpacing: '-1.5px',
                    lineHeight: 1.12,
                    margin: '0 0 1rem',
                    background: 'linear-gradient(135deg, #F0F0FF 30%, #A78BFA 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    Simple, real-time video calls in your browser
                </h1>

                <p style={{
                    maxWidth: 640,
                    margin: '0 auto',
                    fontSize: '1.02rem',
                    color: '#8B8BA8',
                    lineHeight: 1.75,
                }}>
                    SyncVerse lets you start a meeting, share a code or link, and connect with video, audio,
                    screen sharing, and live chat — with nothing to download. Here’s everything the platform
                    does, how to use it, how it works behind the scenes, and a little about me.
                </p>
            </section>

            {/* ══ WHAT SYNCVERSE DOES ══ */}
            <section style={{ maxWidth: 960, margin: '0 auto', padding: '1.5rem 1.5rem 2.5rem', ...featAnim }}>
                <SectionHeader
                    eyebrow="Capabilities"
                    title="What SyncVerse Does"
                    subtitle="Everything built into the platform to make online meetings quick and easy."
                />
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '1rem',
                }}>
                    {features.map((item) => (
                        <InfoTile key={item.title} icon={item.icon} title={item.title} desc={item.desc} />
                    ))}
                </div>
            </section>

            {/* ══ HOW TO USE ══ */}
            <section style={{ maxWidth: 960, margin: '0 auto', padding: '1.5rem 1.5rem 2.5rem', ...useAnim }}>
                <SectionHeader
                    eyebrow="Quick Guide"
                    title="How to Use SyncVerse"
                    subtitle="Get into a call in four simple steps."
                />
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '1rem',
                }}>
                    {steps.map((step) => (
                        <div
                            key={step.num}
                            style={{
                                background: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.07)',
                                borderRadius: 16,
                                padding: '1.4rem',
                                position: 'relative',
                            }}
                        >
                            <span style={{
                                display: 'inline-block',
                                fontSize: '0.78rem',
                                fontWeight: 800,
                                color: '#60A5FA',
                                background: 'rgba(59,130,246,0.12)',
                                border: '1px solid rgba(59,130,246,0.28)',
                                borderRadius: 8,
                                padding: '3px 10px',
                                marginBottom: '0.85rem',
                            }}>
                                Step {step.num}
                            </span>
                            <h3 style={{
                                fontSize: '0.98rem',
                                fontWeight: 800,
                                color: '#F0F0FF',
                                margin: '0 0 0.5rem',
                            }}>
                                {step.title}
                            </h3>
                            <p style={{
                                fontSize: '0.88rem',
                                color: '#8B8BA8',
                                lineHeight: 1.68,
                                margin: 0,
                            }}>
                                {step.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ══ HOW IT WORKS ══ */}
            <section style={{ maxWidth: 960, margin: '0 auto', padding: '1.5rem 1.5rem 3rem', ...workAnim }}>
                <SectionHeader
                    eyebrow="Under the Hood"
                    title="How It Works"
                    subtitle="A quick look at the architecture connecting browsers in real time."
                />
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                    gap: '1rem',
                }}>
                    {howItWorks.map((item) => (
                        <InfoTile key={item.title} icon={item.icon} title={item.title} desc={item.desc} />
                    ))}
                </div>

                {/* Tech stack tags */}
                <div style={{
                    marginTop: '1.8rem',
                    textAlign: 'center',
                }}>
                    <p style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        letterSpacing: '0.7px',
                        textTransform: 'uppercase',
                        color: '#6B6B8A',
                        margin: '0 0 0.85rem',
                    }}>
                        Built With
                    </p>
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 8,
                        justifyContent: 'center',
                        maxWidth: 720,
                        margin: '0 auto',
                    }}>
                        {techStack.map((tech) => (
                            <span key={tech} style={{
                                fontSize: '0.78rem',
                                fontWeight: 600,
                                padding: '5px 13px',
                                borderRadius: 100,
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.09)',
                                color: '#C4C4DC',
                            }}>
                                {tech}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* Divider */}
            <div style={{
                maxWidth: 780,
                height: 1,
                margin: '0 auto',
                background: 'linear-gradient(90deg, transparent, rgba(124,58,237,0.35), transparent)',
            }} />

            {/* ══ ABOUT THE CREATOR ══ */}
            <section style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '4rem 1.5rem 2.5rem',
                textAlign: 'center',
                ...meAnim,
            }}>
                <span style={{
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.8px',
                    color: '#A78BFA',
                    marginBottom: '1.5rem',
                }}>
                    Meet the Creator
                </span>

                {/* Profile photo */}
                <div style={{ position: 'relative', marginBottom: '1.8rem' }}>
                    <div style={{
                        position: 'absolute',
                        inset: -4,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #7C3AED, #3B82F6, #A78BFA, #60A5FA)',
                        animation: 'spinRing 4s linear infinite',
                        zIndex: 0,
                    }} />
                    <div style={{
                        position: 'absolute',
                        inset: -2,
                        borderRadius: '50%',
                        background: '#07070F',
                        zIndex: 1,
                    }} />
                    <img
                        src="/shivam.jpg"
                        alt="Shivam Verma"
                        style={{
                            width: 148,
                            height: 148,
                            borderRadius: '50%',
                            objectFit: 'cover',
                            objectPosition: 'top',
                            position: 'relative',
                            zIndex: 2,
                            display: 'block',
                        }}
                    />
                    <span style={{
                        position: 'absolute',
                        bottom: 8, right: 8,
                        width: 18, height: 18,
                        borderRadius: '50%',
                        background: '#10B981',
                        border: '3px solid #07070F',
                        zIndex: 3,
                        boxShadow: '0 0 10px #10B981',
                    }} />
                </div>

                {/* Name */}
                <h2 style={{
                    fontSize: 'clamp(1.8rem, 4.5vw, 2.7rem)',
                    fontWeight: 900,
                    letterSpacing: '-1.2px',
                    margin: '0 0 0.45rem',
                    background: 'linear-gradient(135deg, #F0F0FF 30%, #A78BFA 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    Hey, I'm Shivam Verma 👋
                </h2>

                <p style={{
                    fontSize: '0.98rem',
                    color: '#8B8BA8',
                    margin: '0 0 1.4rem',
                    fontWeight: 500,
                }}>
                    Developer&nbsp;&nbsp;·&nbsp;&nbsp;Learner&nbsp;&nbsp;·&nbsp;&nbsp;Builder
                </p>

                {/* Tags */}
                <div style={{
                    display: 'flex', flexWrap: 'wrap',
                    gap: 8, justifyContent: 'center',
                    maxWidth: 480, margin: '0 auto 1.8rem',
                }}>
                    {tags.map(tag => (
                        <span key={tag} style={{
                            fontSize: '0.78rem', fontWeight: 700,
                            padding: '5px 14px', borderRadius: 100,
                            background: 'rgba(124,58,237,0.1)',
                            border: '1px solid rgba(124,58,237,0.28)',
                            color: '#A78BFA',
                            letterSpacing: '0.3px',
                        }}>
                            {tag}
                        </span>
                    ))}
                </div>

                {/* Intro line */}
                <p style={{
                    maxWidth: 560,
                    fontSize: '1.02rem',
                    color: '#8B8BA8',
                    lineHeight: 1.78,
                    margin: 0,
                }}>
                    I'm a computer science student who loves turning ideas into real things through code.
                    I enjoy exploring technology, building digital experiences, solving problems,
                    and learning something new every day.
                </p>

                {/* Email & GitHub — simple plain text line (no box) */}
                <p style={{ marginTop: '1.2rem', fontSize: '0.9rem', color: '#6B6B8A', lineHeight: 1.8 }}>
                    📬 Reach me at{' '}
                    <a
                        href="mailto:veramshivam620@gmail.com"
                        style={{
                            color: '#A78BFA',
                            fontWeight: 600,
                            textDecoration: 'none',
                            fontFamily: 'Inter, sans-serif',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none'; }}
                    >
                        veramshivam620@gmail.com
                    </a>
                    {' '}&nbsp;·&nbsp;{' '}
                    GitHub:{' '}
                    <a
                        href="https://github.com/SShivam-tech-5"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            color: '#60A5FA',
                            fontWeight: 600,
                            textDecoration: 'none',
                            fontFamily: 'Inter, sans-serif',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline'; }}
                        onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none'; }}
                    >
                        @SShivam-tech-5
                    </a>
                </p>
            </section>

            {/* ══ PERSONAL STORY CARDS ══ */}
            <section style={{
                maxWidth: 780,
                margin: '0 auto',
                padding: '0 1.5rem 2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.2rem',
                ...meAnim,
            }}>
                {creatorSections.map((s, i) => (
                    <SectionCard key={i} icon={s.icon} title={s.title} body={s.body} />
                ))}
            </section>

            {/* ══ FOOTER QUOTE ══ */}
            <section style={{
                textAlign: 'center',
                padding: '3rem 1.5rem 5rem',
                ...footer,
            }}>
                <div style={{
                    display: 'inline-block',
                    padding: '1.4rem 2.4rem',
                    borderRadius: 20,
                    background: 'rgba(124,58,237,0.07)',
                    border: '1px solid rgba(124,58,237,0.2)',
                    maxWidth: 480,
                }}>
                    <p style={{
                        fontSize: '1.15rem',
                        fontWeight: 800,
                        margin: '0 0 6px',
                        background: 'linear-gradient(135deg, #A78BFA, #60A5FA)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        lineHeight: 1.5,
                    }}>
                        Still learning. Still building. Still dreaming. 🚀
                    </p>
                    <p style={{ color: '#6B6B8A', fontSize: '0.82rem', margin: 0, fontWeight: 600 }}>
                        — Shivam Verma
                    </p>
                </div>

                {/* ── CTA buttons ── */}
                <div style={{ marginTop: '1.5rem', display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                        onClick={() => navigate('/')}
                        style={{
                            padding: '0.75rem 1.8rem',
                            borderRadius: 10,
                            border: '1px solid rgba(255,255,255,0.1)',
                            background: 'transparent',
                            color: '#8B8BA8',
                            fontWeight: 600, fontSize: '0.9rem',
                            fontFamily: 'Inter, sans-serif',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#F0F0FF'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#8B8BA8'; }}
                    >
                        ← Back to Home
                    </button>
                    <button
                        onClick={() => navigate('/auth')}
                        style={{
                            padding: '0.75rem 1.8rem',
                            borderRadius: 10,
                            border: 'none',
                            background: 'linear-gradient(135deg,#7C3AED,#3B82F6)',
                            color: 'white',
                            fontWeight: 700, fontSize: '0.9rem',
                            fontFamily: 'Inter, sans-serif',
                            cursor: 'pointer',
                            boxShadow: '0 6px 20px rgba(124,58,237,0.4)',
                            transition: 'all 0.2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(124,58,237,0.55)'; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(124,58,237,0.4)'; }}
                    >
                        Try SyncVerse →
                    </button>
                </div>
            </section>

            <style>{`
                @keyframes spinRing {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
                @media (max-width: 600px) {
                    .aboutPage section { padding-left: 1rem !important; padding-right: 1rem !important; }
                }
            `}</style>
        </div>
    );
}

/* ── Section header component ── */
function SectionHeader({ eyebrow, title, subtitle }) {
    return (
        <div style={{ textAlign: 'center', marginBottom: '1.8rem' }}>
            <span style={{
                display: 'inline-block',
                fontSize: '0.74rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                color: '#A78BFA',
                marginBottom: '0.5rem',
            }}>
                {eyebrow}
            </span>
            <h2 style={{
                fontSize: 'clamp(1.5rem, 3.5vw, 2.1rem)',
                fontWeight: 900,
                letterSpacing: '-0.8px',
                color: '#F0F0FF',
                margin: '0 0 0.5rem',
            }}>
                {title}
            </h2>
            <p style={{
                fontSize: '0.95rem',
                color: '#8B8BA8',
                margin: '0 auto',
                maxWidth: 560,
                lineHeight: 1.65,
            }}>
                {subtitle}
            </p>
        </div>
    );
}

/* ── Compact info tile component ── */
function InfoTile({ icon, title, desc }) {
    const [hov, setHov] = useState(false);
    return (
        <div
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                background: hov ? 'rgba(124,58,237,0.07)' : 'rgba(255,255,255,0.03)',
                border: hov ? '1px solid rgba(124,58,237,0.3)' : '1px solid rgba(255,255,255,0.07)',
                borderRadius: 16,
                padding: '1.4rem',
                transition: 'all 0.22s ease',
                transform: hov ? 'translateY(-3px)' : 'none',
            }}
        >
            <div style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                background: 'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(59,130,246,0.1))',
                border: '1px solid rgba(124,58,237,0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.15rem',
                marginBottom: '0.9rem',
            }}>
                {icon}
            </div>
            <h3 style={{
                fontSize: '0.98rem',
                fontWeight: 800,
                color: '#F0F0FF',
                margin: '0 0 0.45rem',
            }}>
                {title}
            </h3>
            <p style={{
                fontSize: '0.88rem',
                color: '#8B8BA8',
                lineHeight: 1.68,
                margin: 0,
            }}>
                {desc}
            </p>
        </div>
    );
}

/* ── Section card component ── */
function SectionCard({ icon, title, body }) {
    const [hov, setHov] = React.useState(false);
    return (
        <div
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                background: hov ? 'rgba(124,58,237,0.07)' : 'rgba(255,255,255,0.03)',
                border: hov ? '1px solid rgba(124,58,237,0.3)' : '1px solid rgba(255,255,255,0.07)',
                borderRadius: 18,
                padding: '1.8rem 2rem',
                transition: 'all 0.25s ease',
                transform: hov ? 'translateY(-3px)' : 'none',
                boxShadow: hov ? '0 16px 48px rgba(0,0,0,0.35)' : 'none',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                background: 'linear-gradient(90deg,#7C3AED,#3B82F6)',
                opacity: hov ? 1 : 0,
                transition: 'opacity 0.25s',
            }} />

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <div style={{
                    width: 46, height: 46, borderRadius: 13, flexShrink: 0,
                    background: 'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(59,130,246,0.1))',
                    border: '1px solid rgba(124,58,237,0.25)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.3rem',
                }}>
                    {icon}
                </div>
                <div style={{ flex: 1 }}>
                    <h2 style={{
                        fontSize: '1.05rem', fontWeight: 800,
                        margin: '0 0 0.75rem', color: '#F0F0FF',
                        letterSpacing: '-0.3px',
                    }}>
                        {title}
                    </h2>
                    {body.split('\n\n').map((para, i) => (
                        <p key={i} style={{
                            color: '#8B8BA8', fontSize: '0.92rem',
                            lineHeight: 1.78, margin: i === 0 ? 0 : '0.75rem 0 0',
                        }}>
                            {para}
                        </p>
                    ))}
                </div>
            </div>
        </div>
    );
}
