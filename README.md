# Peeplu Nagarpalika
Playable 3D browser prototype. Four selectable characters, village, tractor, private rooms (up to 8), WebRTC voice, touch joystick and WASD.
## Run
Install Node.js 20+, extract the project, open a terminal in this folder, run `npm install` then `npm start`. Open http://localhost:3000. For a local network use the host computer's LAN IP and port 3000. All players join the same room code. Microphone requires HTTPS (or localhost); for phones/remote players deploy behind HTTPS with WebSocket upgrade support. Set PORT if needed. Use a hosting provider with persistent Node processes and HTTPS; the server is not deployed by this package.
## Voice
Join the room, then enable the mic with permission. Voice uses peer-to-peer WebRTC and public STUN; some networks need a TURN relay (not included). Use private room codes with trusted friends; this prototype has no accounts, moderation, persistent storage, or production security. Anyone with the room code can join. For public release add authentication, access controls, moderation, TURN and abuse protection. The demo is not a native Android APK.
