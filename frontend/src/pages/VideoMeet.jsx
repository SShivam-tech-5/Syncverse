import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { Badge, IconButton, TextField, Tooltip } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import CallEndIcon from '@mui/icons-material/CallEnd';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare';
import ChatIcon from '@mui/icons-material/Chat';
import SendIcon from '@mui/icons-material/Send';
import PersonIcon from '@mui/icons-material/Person';
import CloseIcon from '@mui/icons-material/Close';
import PushPinIcon from '@mui/icons-material/PushPin';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import GridViewIcon from '@mui/icons-material/GridView';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import styles from '../styles/videoComponent.module.css';
import server from '../environment';

const server_url = server;

const darkTheme = createTheme({
    palette: { mode: 'dark', primary: { main: '#7C3AED' } },
    typography: { fontFamily: 'Inter, sans-serif' },
    components: {
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.06)',
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(124,58,237,0.5)' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#7C3AED' },
                },
                notchedOutline: { borderColor: 'rgba(255,255,255,0.1)' },
            },
        },
        MuiInputLabel: {
            styleOverrides: { root: { color: '#8B8BA8', '&.Mui-focused': { color: '#9F67FF' } } },
        },
    },
});

var connections = {};

const peerConfigConnections = {
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

/* ─── Reusable StreamVideo (safe across Grid ↔ Spotlight swaps) ──── */
function StreamVideo({ stream, muted = false, mirror = false, className, style, videoRefObj }) {
    const elRef = useRef(null);

    const setRef = React.useCallback((el) => {
        elRef.current = el;
        if (videoRefObj) videoRefObj.current = el;
        if (el && stream && el.srcObject !== stream) {
            el.srcObject = stream;
        }
    }, [stream, videoRefObj]);

    useEffect(() => {
        if (elRef.current && stream && elRef.current.srcObject !== stream) {
            elRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <video
            ref={setRef}
            autoPlay
            muted={muted}
            playsInline
            className={className}
            style={{
                ...style,
                transform: mirror ? 'scaleX(-1)' : 'none',
            }}
        />
    );
}

/* ─── Local Video PiP ────────────────────────────────────────────────
   Floating self-view: drag/swipe anywhere on screen, or tap/click
   to pin yourself fullscreen like Zoom.
─────────────────────────────────────────────────────────────────── */
function LocalVideoPiP({ localVideoref, username, video, audio, screen, onPin, position, setPosition }) {
    const containerRef = useRef(null);
    const dragState = useRef({
        dragging: false,
        moved: false,
        startX: 0,
        startY: 0,
        originLeft: 0,
        originTop: 0,
        width: 160,
        height: 120,
    });
    const [isDragging, setIsDragging] = useState(false);

    // Callback ref: sets srcObject the instant the DOM node is created,
    // avoiding the lobby→room element-swap race condition.
    const handleVideoRef = React.useCallback((el) => {
        if (el) {
            localVideoref.current = el;
            if (window.localStream) el.srcObject = window.localStream;
        }
    }, [localVideoref]);

    const clamp = React.useCallback((x, y, width, height) => {
        const margin = 8;
        const bottomReserve = 90; // keep clear of control bar
        const maxX = Math.max(margin, window.innerWidth - width - margin);
        const maxY = Math.max(margin, window.innerHeight - height - bottomReserve);
        return {
            x: Math.min(Math.max(x, margin), maxX),
            y: Math.min(Math.max(y, margin), maxY),
        };
    }, []);

    // Keep custom position inside viewport on window resize / phone rotate
    useEffect(() => {
        if (!position) return;
        const handleResize = () => {
            const el = containerRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            setPosition((curr) => (curr ? clamp(curr.x, curr.y, rect.width, rect.height) : curr));
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [position, clamp, setPosition]);

    const handlePointerDown = (e) => {
        // Ignore right-click or expand button click
        if (e.button !== undefined && e.button !== 0) return;
        const el = containerRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        dragState.current = {
            dragging: true,
            moved: false,
            startX: e.clientX,
            startY: e.clientY,
            originLeft: rect.left,
            originTop: rect.top,
            width: rect.width,
            height: rect.height,
        };
        try { el.setPointerCapture(e.pointerId); } catch {}
    };

    const handlePointerMove = (e) => {
        const d = dragState.current;
        if (!d.dragging) return;

        const dx = e.clientX - d.startX;
        const dy = e.clientY - d.startY;
        if (!d.moved && Math.hypot(dx, dy) > 6) {
            d.moved = true;
            setIsDragging(true);
        }
        if (!d.moved) return;

        const next = clamp(d.originLeft + dx, d.originTop + dy, d.width, d.height);
        setPosition(next);
    };

    const handlePointerUp = (e) => {
        const d = dragState.current;
        if (!d.dragging) return;
        const wasDrag = d.moved;
        d.dragging = false;
        d.moved = false;
        setIsDragging(false);
        try { containerRef.current?.releasePointerCapture(e.pointerId); } catch {}

        // If user tapped without dragging, open fullscreen spotlight
        if (!wasDrag) {
            onPin?.();
        }
    };

    const showVideo = video || screen;
    const positionStyle = position
        ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' }
        : undefined;

    return (
        <div
            ref={containerRef}
            className={`${styles.localPip} ${isDragging ? styles.localPipDragging : ''}`}
            style={positionStyle}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPin?.()}
            role="button"
            tabIndex={0}
            title="Drag anywhere or tap to view full screen"
        >
            {/* Your mirrored video */}
            <video
                ref={handleVideoRef}
                autoPlay
                muted          /* must be muted — your own audio would echo */
                playsInline
                draggable={false}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    pointerEvents: 'none',
                    transform: screen ? 'none' : 'scaleX(-1)',
                    display: showVideo ? 'block' : 'none',
                }}
            />

            {/* Camera-off avatar */}
            {!showVideo && (
                <div style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    gap: 6, background: '#0D0D20',
                    pointerEvents: 'none',
                }}>
                    <div style={{
                        width: 40, height: 40, borderRadius: '50%',
                        background: 'linear-gradient(135deg,rgba(124,58,237,0.35),rgba(59,130,246,0.2))',
                        border: '2px solid rgba(124,58,237,0.5)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                        <PersonIcon style={{ color: '#7C3AED', fontSize: 22 }} />
                    </div>
                </div>
            )}

            {/* Pin/expand button */}
            <div
                className={styles.tilePinHint}
                style={{ top: 6, right: 6, width: 22, height: 22, borderRadius: 6, cursor: 'pointer' }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                    e.stopPropagation();
                    onPin?.();
                }}
                title="View full screen"
            >
                <OpenInFullIcon style={{ fontSize: 13 }} />
            </div>

            {/* "You" label — bottom */}
            <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                background: 'linear-gradient(to top,rgba(0,0,0,0.75),transparent)',
                padding: '10px 6px 5px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                pointerEvents: 'none',
            }}>
                <span style={{
                    color: '#F0F0FF', fontSize: '0.65rem', fontWeight: 700,
                    fontFamily: 'Inter', background: 'rgba(124,58,237,0.75)',
                    borderRadius: 5, padding: '2px 6px',
                }}>
                    {username ? `${username} (You)` : 'You'}
                </span>
                {/* mic muted indicator */}
                {!audio && (
                    <div style={{
                        background: 'rgba(239,68,68,0.85)',
                        borderRadius: 5, padding: '2px 5px',
                        display: 'flex', alignItems: 'center',
                    }}>
                        <MicOffIcon style={{ fontSize: 11, color: 'white' }} />
                    </div>
                )}
            </div>
        </div>
    );
}

/* ─── Remote Video Tile ──────────────────────────────────────────── */
function RemoteVideoTile({ stream, index, onPin }) {
    return (
        <div
            className={styles.videoTile}
            onClick={onPin}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPin?.()}
            role="button"
            tabIndex={0}
            title="Tap to pin full screen"
        >
            <StreamVideo
                stream={stream}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                }}
            />

            {/* Expand/pin hint icon */}
            <div className={styles.tilePinHint}>
                <OpenInFullIcon style={{ fontSize: 15 }} />
            </div>

            {/* Participant number label */}
            <div style={{
                position: 'absolute', bottom: 10, left: 10,
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(0,0,0,0.65)',
                backdropFilter: 'blur(8px)',
                borderRadius: 8, padding: '4px 10px',
            }}>
                <span style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: '#10B981', boxShadow: '0 0 6px #10B981',
                    flexShrink: 0,
                }} />
                <span style={{ color: '#F0F0FF', fontSize: '0.78rem', fontWeight: 700, fontFamily: 'Inter' }}>
                    Participant {index + 1}
                </span>
            </div>
        </div>
    );
}

export default function VideoMeetComponent() {
    const navigate = useNavigate();
    var socketRef = useRef();
    let socketIdRef = useRef();
    let localVideoref = useRef();

    let [videoAvailable, setVideoAvailable] = useState(true);
    let [audioAvailable, setAudioAvailable] = useState(true);
    let [video, setVideo] = useState(true);
    let [audio, setAudio] = useState(true);
    let [screen, setScreen] = useState();
    let [showModal, setModal] = useState(true);
    let [screenAvailable, setScreenAvailable] = useState();
    let [messages, setMessages] = useState([]);
    let [message, setMessage] = useState('');
    let [newMessages, setNewMessages] = useState(0);
    let [askForUsername, setAskForUsername] = useState(true);
    let [username, setUsername] = useState('');
    const videoRef = useRef([]);
    let [videos, setVideos] = useState([]);
    let [pinnedId, setPinnedId] = useState(null); // null | 'local' | socketId
    let [pipPos, setPipPos] = useState(null); // null = default bottom-right, or { x, y }

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setPinnedId(null);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        getPermissions();
    }, []);

    let getDislayMedia = () => {
        if (screen) {
            if (navigator.mediaDevices.getDisplayMedia) {
                navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
                    .then(getDislayMediaSuccess)
                    .catch((e) => console.log(e));
            }
        }
    };

    const getPermissions = async () => {
        try {
            const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
            setVideoAvailable(!!videoPermission);
            const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
            setAudioAvailable(!!audioPermission);
            setScreenAvailable(!!navigator.mediaDevices.getDisplayMedia);

            if (videoAvailable || audioAvailable) {
                const userMediaStream = await navigator.mediaDevices.getUserMedia({
                    video: videoAvailable,
                    audio: audioAvailable,
                });
                if (userMediaStream) {
                    window.localStream = userMediaStream;
                    if (localVideoref.current) {
                        localVideoref.current.srcObject = userMediaStream;
                    }
                }
            }
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        if (video !== undefined && audio !== undefined) {
            getUserMedia();
        }
    }, [video, audio]);

    let getMedia = () => {
        setVideo(videoAvailable);
        setAudio(audioAvailable);
        connectToSocketServer();
    };

    let getUserMediaSuccess = (stream) => {
        try { window.localStream.getTracks().forEach((track) => track.stop()); }
        catch (e) { console.log(e); }

        window.localStream = stream;
        // Always re-assign — the ref may point to a different DOM element now
        if (localVideoref.current) {
            localVideoref.current.srcObject = stream;
        }

        for (let id in connections) {
            if (id === socketIdRef.current) continue;
            connections[id].addStream(window.localStream);
            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description).then(() => {
                    socketRef.current.emit('signal', id, JSON.stringify({ sdp: connections[id].localDescription }));
                }).catch((e) => console.log(e));
            });
        }

        stream.getTracks().forEach((track) => (track.onended = () => {
            setVideo(false);
            setAudio(false);
            try {
                let tracks = localVideoref.current.srcObject.getTracks();
                tracks.forEach((track) => track.stop());
            } catch (e) { console.log(e); }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            if (localVideoref.current) localVideoref.current.srcObject = window.localStream;

            for (let id in connections) {
                connections[id].addStream(window.localStream);
                connections[id].createOffer().then((description) => {
                    connections[id].setLocalDescription(description).then(() => {
                        socketRef.current.emit('signal', id, JSON.stringify({ sdp: connections[id].localDescription }));
                    }).catch((e) => console.log(e));
                });
            }
        }));
    };

    let getUserMedia = () => {
        if ((video && videoAvailable) || (audio && audioAvailable)) {
            navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
                .then(getUserMediaSuccess)
                .catch((e) => console.log(e));
        } else {
            try {
                let tracks = localVideoref.current.srcObject.getTracks();
                tracks.forEach((track) => track.stop());
            } catch (e) {}
        }
    };

    let getDislayMediaSuccess = (stream) => {
        try { window.localStream.getTracks().forEach((track) => track.stop()); }
        catch (e) { console.log(e); }

        window.localStream = stream;
        if (localVideoref.current) localVideoref.current.srcObject = stream;

        for (let id in connections) {
            if (id === socketIdRef.current) continue;
            connections[id].addStream(window.localStream);
            connections[id].createOffer().then((description) => {
                connections[id].setLocalDescription(description).then(() => {
                    socketRef.current.emit('signal', id, JSON.stringify({ sdp: connections[id].localDescription }));
                }).catch((e) => console.log(e));
            });
        }

        stream.getTracks().forEach((track) => (track.onended = () => {
            setScreen(false);
            try {
                let tracks = localVideoref.current.srcObject.getTracks();
                tracks.forEach((track) => track.stop());
            } catch (e) { console.log(e); }

            let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            if (localVideoref.current) localVideoref.current.srcObject = window.localStream;
            getUserMedia();
        }));
    };

    let gotMessageFromServer = (fromId, message) => {
        var signal = JSON.parse(message);
        if (fromId !== socketIdRef.current) {
            if (signal.sdp) {
                connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
                    if (signal.sdp.type === 'offer') {
                        connections[fromId].createAnswer().then((description) => {
                            connections[fromId].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', fromId, JSON.stringify({ sdp: connections[fromId].localDescription }));
                            }).catch((e) => console.log(e));
                        }).catch((e) => console.log(e));
                    }
                }).catch((e) => console.log(e));
            }
            if (signal.ice) {
                connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch((e) => console.log(e));
            }
        }
    };

    let connectToSocketServer = () => {
        socketRef.current = io.connect(server_url, { secure: false });
        socketRef.current.on('signal', gotMessageFromServer);
        socketRef.current.on('connect', () => {
            socketRef.current.emit('join-call', window.location.href);
            socketIdRef.current = socketRef.current.id;
            socketRef.current.on('chat-message', addMessage);
            socketRef.current.on('user-left', (id) => {
                setVideos((prev) => {
                    const updated = prev.filter((video) => video.socketId !== id);
                    videoRef.current = updated;
                    return updated;
                });
                setPinnedId((curr) => (curr === id ? null : curr));
            });
            socketRef.current.on('user-joined', (id, clients) => {
                clients.forEach((socketListId) => {
                    connections[socketListId] = new RTCPeerConnection(peerConfigConnections);
                    connections[socketListId].onicecandidate = (event) => {
                        if (event.candidate != null) {
                            socketRef.current.emit('signal', socketListId, JSON.stringify({ ice: event.candidate }));
                        }
                    };
                    connections[socketListId].onaddstream = (event) => {
                        let videoExists = videoRef.current.find((v) => v.socketId === socketListId);
                        if (videoExists) {
                            setVideos((videos) => {
                                const updated = videos.map((v) =>
                                    v.socketId === socketListId ? { ...v, stream: event.stream } : v
                                );
                                videoRef.current = updated;
                                return updated;
                            });
                        } else {
                            let newVideo = { socketId: socketListId, stream: event.stream, autoplay: true, playsinline: true };
                            setVideos((videos) => {
                                const updated = [...videos, newVideo];
                                videoRef.current = updated;
                                return updated;
                            });
                        }
                    };
                    if (window.localStream !== undefined && window.localStream !== null) {
                        connections[socketListId].addStream(window.localStream);
                    } else {
                        let blackSilence = (...args) => new MediaStream([black(...args), silence()]);
                        window.localStream = blackSilence();
                        connections[socketListId].addStream(window.localStream);
                    }
                });
                if (id === socketIdRef.current) {
                    for (let id2 in connections) {
                        if (id2 === socketIdRef.current) continue;
                        try { connections[id2].addStream(window.localStream); } catch (e) {}
                        connections[id2].createOffer().then((description) => {
                            connections[id2].setLocalDescription(description).then(() => {
                                socketRef.current.emit('signal', id2, JSON.stringify({ sdp: connections[id2].localDescription }));
                            }).catch((e) => console.log(e));
                        });
                    }
                }
            });
        });
    };

    let silence = () => {
        let ctx = new AudioContext();
        let oscillator = ctx.createOscillator();
        let dst = oscillator.connect(ctx.createMediaStreamDestination());
        oscillator.start();
        ctx.resume();
        return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false });
    };

    let black = ({ width = 640, height = 480 } = {}) => {
        let canvas = Object.assign(document.createElement('canvas'), { width, height });
        canvas.getContext('2d').fillRect(0, 0, width, height);
        let stream = canvas.captureStream();
        return Object.assign(stream.getVideoTracks()[0], { enabled: false });
    };

    let handleVideo = () => setVideo(!video);
    let handleAudio = () => setAudio(!audio);

    useEffect(() => {
        if (screen !== undefined) getDislayMedia();
    }, [screen]);

    let handleScreen = () => setScreen(!screen);

    let handleEndCall = () => {
        try {
            let tracks = localVideoref.current.srcObject.getTracks();
            tracks.forEach((track) => track.stop());
        } catch (e) {}
        if (socketRef.current) socketRef.current.disconnect();
        navigate('/home');
    };

    let handleMessage = (e) => setMessage(e.target.value);

    const addMessage = (data, sender, socketIdSender) => {
        setMessages((prev) => [...prev, { sender, data }]);
        if (socketIdSender !== socketIdRef.current) {
            setNewMessages((prev) => prev + 1);
        }
    };

    let sendMessage = () => {
        if (!message.trim()) return;
        socketRef.current.emit('chat-message', message, username);
        setMessage('');
    };

    let connect = () => {
        setAskForUsername(false);
        getMedia();
    };

    const meetingCode = window.location.pathname.replace('/', '');

    /* ── grid columns based on remote participants only ── */
    const remoteCount = videos.length;
    const gridCols = remoteCount === 0 ? '1fr'
        : remoteCount === 1 ? 'repeat(2, 1fr)'
        : remoteCount <= 3  ? 'repeat(2, 1fr)'
        : 'repeat(3, 1fr)';

    return (
        <ThemeProvider theme={darkTheme}>
            {askForUsername ? (
                /* ══ LOBBY ══ */
                <div className={styles.lobbyContainer}>
                    <div className={styles.lobbyCard}>
                        {/* Logo */}
                        <div className={styles.lobbyLogo}>
                            <img
                                src="/logo.png"
                                alt="SyncVerse"
                                style={{
                                    width: 42, height: 42, borderRadius: 11,
                                    objectFit: 'cover',
                                    boxShadow: '0 4px 16px rgba(124,58,237,0.5)',
                                }}
                            />
                            <span className={styles.lobbyTitle}>SyncVerse</span>
                        </div>

                        <h2 className={styles.lobbyHeading}>Ready to join?</h2>
                        <p className={styles.lobbySubtext}>
                            Set your name and check your camera before entering.
                        </p>

                        {/* Camera preview */}
                        <div className={styles.lobbyPreview}>
                            <video ref={localVideoref} autoPlay muted />
                            {!videoAvailable && (
                                <div className={styles.lobbyPreviewPlaceholder}>
                                    <PersonIcon style={{ fontSize: 48, color: '#333355' }} />
                                    <span>Camera not available</span>
                                </div>
                            )}
                        </div>

                        {/* Name input */}
                        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                            <TextField
                                fullWidth
                                label="Your name"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && username.trim() && connect()}
                                variant="outlined"
                                size="medium"
                            />
                        </div>

                        {/* Meeting badge */}
                        <div style={{
                            padding: '8px 12px', borderRadius: 10, marginBottom: '1.2rem',
                            background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)',
                            display: 'flex', alignItems: 'center', gap: 8,
                        }}>
                            <span style={{ fontSize: '0.78rem', color: '#8B8BA8', fontFamily: 'Inter' }}>Meeting code:</span>
                            <span style={{ fontFamily: 'monospace', color: '#9F67FF', fontWeight: 700, fontSize: '0.88rem' }}>
                                {meetingCode}
                            </span>
                        </div>

                        {/* Join button */}
                        <button
                            disabled={!username.trim()}
                            onClick={connect}
                            style={{
                                width: '100%', padding: '0.9rem',
                                borderRadius: 12, border: 'none', cursor: 'pointer',
                                background: username.trim()
                                    ? 'linear-gradient(135deg, #7C3AED, #3B82F6)'
                                    : 'rgba(255,255,255,0.06)',
                                color: username.trim() ? 'white' : '#555570',
                                fontWeight: 800, fontSize: '1rem',
                                fontFamily: 'Inter, sans-serif',
                                transition: 'all 0.2s ease',
                                boxShadow: username.trim() ? '0 8px 30px rgba(124,58,237,0.4)' : 'none',
                            }}
                        >
                            Join Meeting →
                        </button>
                    </div>
                </div>
            ) : (
                /* ══ MEETING ROOM ══ */
                <div className={styles.meetVideoContainer}>

                    {/* Room info badge */}
                    <div className={styles.roomInfoBadge}>
                        <img src="/logo.png" alt="SyncVerse" style={{ width: 18, height: 18, borderRadius: 4, objectFit: 'cover' }} />
                        <span className={styles.logoText}>SyncVerse</span>
                        <span className={styles.roomCode}>{meetingCode}</span>
                    </div>

                    {/* ── SPOTLIGHT (ZOOM-LIKE PIN) OR GALLERY GRID ── */}
                    {pinnedId !== null ? (() => {
                        const isLocalPinned = pinnedId === 'local';
                        const pinnedIndex = videos.findIndex((v) => v.socketId === pinnedId);
                        const pinnedRemote = !isLocalPinned && pinnedIndex !== -1 ? videos[pinnedIndex] : null;
                        const pinnedLabel = isLocalPinned
                            ? (username ? `${username} (You)` : 'You')
                            : pinnedRemote
                                ? `Participant ${pinnedIndex + 1}`
                                : 'Participant';
                        const showLocalStream = video || screen;
                        const filmstripRemotes = videos
                            .map((v, idx) => ({ ...v, displayIndex: idx }))
                            .filter((v) => v.socketId !== pinnedId);
                        const hasFilmstrip = !isLocalPinned || filmstripRemotes.length > 0;

                        return (
                            <div
                                className={`${styles.spotlightContainer} ${showModal ? styles.spotlightContainerChatOpen : ''}`}
                            >
                                {/* Fullscreen pinned participant */}
                                <div
                                    className={styles.spotlightMain}
                                    onClick={() => setPinnedId(null)}
                                    title="Tap to return to grid view"
                                >
                                    {isLocalPinned ? (
                                        showLocalStream ? (
                                            <StreamVideo
                                                stream={window.localStream}
                                                muted
                                                mirror={!screen}
                                                videoRefObj={localVideoref}
                                                className={styles.spotlightVideo}
                                            />
                                        ) : (
                                            <>
                                                {/* Hidden ref sink so tracks stay accessible if camera off */}
                                                <StreamVideo
                                                    stream={window.localStream}
                                                    muted
                                                    videoRefObj={localVideoref}
                                                    style={{ display: 'none' }}
                                                />
                                                <div className={styles.spotlightAvatarWrap}>
                                                    <div className={styles.spotlightAvatar}>
                                                        <PersonIcon style={{ fontSize: 68, color: '#A78BFA' }} />
                                                    </div>
                                                    <span style={{ color: '#F0F0FF', fontSize: '1.15rem', fontWeight: 800 }}>
                                                        {pinnedLabel}
                                                    </span>
                                                    <span style={{ color: '#8B8BA8', fontSize: '0.82rem' }}>
                                                        Camera is turned off
                                                    </span>
                                                </div>
                                            </>
                                        )
                                    ) : pinnedRemote ? (
                                        <StreamVideo
                                            stream={pinnedRemote.stream}
                                            className={styles.spotlightVideo}
                                        />
                                    ) : null}

                                    {/* Top bar: pinned badge + back to grid button */}
                                    <div className={styles.spotlightTopBar}>
                                        <div className={styles.pinnedBadge}>
                                            <PushPinIcon style={{ fontSize: 15, color: '#A78BFA' }} />
                                            <span>{pinnedLabel}</span>
                                        </div>
                                        <button
                                            type="button"
                                            className={styles.unpinBtn}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setPinnedId(null);
                                            }}
                                        >
                                            <GridViewIcon style={{ fontSize: 16 }} />
                                            <span>Grid View</span>
                                        </button>
                                    </div>

                                    <div className={styles.spotlightBottomHint}>
                                        Tap screen or press Esc to exit full view
                                    </div>
                                </div>

                                {/* Filmstrip of other participants */}
                                {hasFilmstrip && (
                                    <div className={styles.filmstrip}>
                                        {!isLocalPinned && (
                                            <div
                                                className={styles.filmstripTile}
                                                onClick={() => setPinnedId('local')}
                                                title="Tap to pin You"
                                            >
                                                {showLocalStream ? (
                                                    <StreamVideo
                                                        stream={window.localStream}
                                                        muted
                                                        mirror={!screen}
                                                        videoRefObj={localVideoref}
                                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                    />
                                                ) : (
                                                    <>
                                                        <StreamVideo
                                                            stream={window.localStream}
                                                            muted
                                                            videoRefObj={localVideoref}
                                                            style={{ display: 'none' }}
                                                        />
                                                        <div style={{
                                                            width: '100%', height: '100%',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            background: '#0D0D20',
                                                        }}>
                                                            <PersonIcon style={{ color: '#7C3AED', fontSize: 28 }} />
                                                        </div>
                                                    </>
                                                )}
                                                <span style={{
                                                    position: 'absolute', bottom: 4, left: 6,
                                                    fontSize: '0.62rem', fontWeight: 700, color: '#F0F0FF',
                                                    background: 'rgba(124,58,237,0.8)', borderRadius: 4, padding: '1px 5px',
                                                }}>
                                                    You
                                                </span>
                                            </div>
                                        )}

                                        {filmstripRemotes.map((rv) => (
                                            <div
                                                key={rv.socketId}
                                                className={styles.filmstripTile}
                                                onClick={() => setPinnedId(rv.socketId)}
                                                title={`Tap to pin Participant ${rv.displayIndex + 1}`}
                                            >
                                                <StreamVideo
                                                    stream={rv.stream}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                />
                                                <span style={{
                                                    position: 'absolute', bottom: 4, left: 6,
                                                    fontSize: '0.62rem', fontWeight: 700, color: '#F0F0FF',
                                                    background: 'rgba(0,0,0,0.7)', borderRadius: 4, padding: '1px 5px',
                                                }}>
                                                    P{rv.displayIndex + 1}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })() : (
                        <>
                            {/* ── CONFERENCE GRID — remote participants only ── */}
                            <div
                                className={`${styles.conferenceStage} ${showModal ? styles.conferenceStageChatOpen : ''}`}
                            >
                                {/* REMOTE PARTICIPANT TILES — tap any tile to pin full screen */}
                                {videos.map((v, i) => (
                                    <RemoteVideoTile
                                        key={v.socketId}
                                        stream={v.stream}
                                        index={i}
                                        onPin={() => setPinnedId(v.socketId)}
                                    />
                                ))}

                                {/* Waiting message when alone */}
                                {videos.length === 0 && (
                                    <div style={{
                                        display: 'flex', flexDirection: 'column',
                                        alignItems: 'center', justifyContent: 'center',
                                        gap: 14, padding: '3rem 2rem',
                                        borderRadius: 20,
                                        background: 'rgba(255,255,255,0.02)',
                                        border: '1px dashed rgba(255,255,255,0.08)',
                                        width: '100%', maxWidth: 420,
                                    }}>
                                        {/* Pulsing ring */}
                                        <div style={{
                                            width: 64, height: 64, borderRadius: '50%',
                                            background: 'rgba(124,58,237,0.1)',
                                            border: '1px solid rgba(124,58,237,0.25)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            animation: 'waitPulse 2s ease-in-out infinite',
                                        }}>
                                            <PersonIcon style={{ fontSize: 32, color: '#555570' }} />
                                        </div>

                                        <div style={{ textAlign: 'center' }}>
                                            <p style={{
                                                fontFamily: 'Inter', fontSize: '1rem',
                                                color: '#8B8BA8', fontWeight: 700,
                                                margin: '0 0 6px',
                                            }}>
                                                You're the only one here
                                            </p>
                                            <p style={{
                                                fontFamily: 'Inter', fontSize: '0.82rem',
                                                color: '#444460', margin: '0 0 12px', lineHeight: 1.6,
                                            }}>
                                                This room is fresh — no one else has joined yet.
                                                <br />Share the code to invite others:
                                            </p>
                                            {/* Copyable meeting code */}
                                            <div
                                                onClick={() => navigator.clipboard?.writeText(meetingCode)}
                                                title="Click to copy"
                                                style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: 8,
                                                    background: 'rgba(124,58,237,0.12)',
                                                    border: '1px solid rgba(124,58,237,0.3)',
                                                    borderRadius: 8, padding: '6px 14px',
                                                    cursor: 'pointer',
                                                }}>
                                                <span style={{
                                                    fontFamily: 'monospace', fontSize: '1rem',
                                                    color: '#A78BFA', fontWeight: 700, letterSpacing: '1px',
                                                }}>
                                                    {meetingCode}
                                                </span>
                                                <span style={{ fontSize: '0.7rem', color: '#555570' }}>📋 copy</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* ── YOUR OWN VIDEO — draggable & clickable PiP ── */}
                            <LocalVideoPiP
                                localVideoref={localVideoref}
                                username={username}
                                video={video}
                                audio={audio}
                                screen={screen}
                                onPin={() => setPinnedId('local')}
                                position={pipPos}
                                setPosition={setPipPos}
                            />
                        </>
                    )}

                    {/* Chat Panel */}
                    {showModal && (
                        <div className={styles.chatRoom}>
                            <div className={styles.chatHeader}>
                                <h3>💬 Chat</h3>
                                <Tooltip title="Close chat" arrow>
                                    <IconButton size="small" onClick={() => setModal(false)} style={{ color: '#8B8BA8' }}>
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </div>
                            <div className={styles.chatContainer}>
                                <div className={styles.chattingDisplay}>
                                    {messages.length !== 0 ? (
                                        messages.map((item, index) => (
                                            <div key={index} className={styles.chatMessage}>
                                                <p className={styles.sender}>{item.sender}</p>
                                                <p className={styles.msgText}>{item.data}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <div className={styles.chatEmpty}>
                                            <ChatIcon style={{ fontSize: 32, color: '#333355' }} />
                                            <span>No messages yet</span>
                                        </div>
                                    )}
                                </div>
                                <div className={styles.chattingArea}>
                                    <TextField
                                        fullWidth size="small"
                                        value={message}
                                        onChange={handleMessage}
                                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                                        placeholder="Type a message..."
                                        variant="outlined"
                                    />
                                    <Tooltip title="Send" arrow>
                                        <span>
                                            <IconButton
                                                onClick={sendMessage}
                                                disabled={!message.trim()}
                                                style={{
                                                    background: message.trim()
                                                        ? 'linear-gradient(135deg, #7C3AED, #3B82F6)'
                                                        : 'rgba(255,255,255,0.05)',
                                                    borderRadius: 10, padding: 10,
                                                    color: 'white',
                                                }}
                                            >
                                                <SendIcon fontSize="small" />
                                            </IconButton>
                                        </span>
                                    </Tooltip>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Control bar */}
                    <div className={styles.buttonContainers}>
                        <Tooltip title={video ? 'Turn off camera' : 'Turn on camera'} arrow>
                            <div
                                className={`${styles.controlBtn} ${video ? styles.active : ''}`}
                                onClick={handleVideo}
                            >
                                {video ? <VideocamIcon /> : <VideocamOffIcon />}
                            </div>
                        </Tooltip>

                        <Tooltip title={audio ? 'Mute mic' : 'Unmute mic'} arrow>
                            <div
                                className={`${styles.controlBtn} ${audio ? styles.active : ''}`}
                                onClick={handleAudio}
                            >
                                {audio ? <MicIcon /> : <MicOffIcon />}
                            </div>
                        </Tooltip>

                        {screenAvailable && (
                            <Tooltip title={screen ? 'Stop sharing' : 'Share screen'} arrow>
                                <div
                                    className={`${styles.controlBtn} ${screen ? styles.active : ''}`}
                                    onClick={handleScreen}
                                >
                                    {screen ? <ScreenShareIcon /> : <StopScreenShareIcon />}
                                </div>
                            </Tooltip>
                        )}

                        <Tooltip title={showModal ? 'Close chat' : 'Open chat'} arrow>
                            <div>
                                <Badge badgeContent={newMessages} max={99} color="error">
                                    <div
                                        className={`${styles.controlBtn} ${showModal ? styles.active : ''}`}
                                        onClick={() => { setModal(!showModal); setNewMessages(0); }}
                                    >
                                        <ChatIcon />
                                    </div>
                                </Badge>
                            </div>
                        </Tooltip>

                        <Tooltip title="Leave meeting" arrow>
                            <div className={`${styles.controlBtn} ${styles.danger}`} onClick={handleEndCall}>
                                <CallEndIcon />
                            </div>
                        </Tooltip>
                    </div>
                </div>
            )}
        </ThemeProvider>
    );
}

/* ── inject waitPulse animation globally (only once) ── */
const styleTag = document.createElement('style');
styleTag.textContent = `
    @keyframes waitPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(124,58,237,0.3); }
        50%       { box-shadow: 0 0 0 12px rgba(124,58,237,0); }
    }
`;
document.head.appendChild(styleTag);
