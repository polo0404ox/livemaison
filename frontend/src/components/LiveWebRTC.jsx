import { Video, VideoOff } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { socket } from "../services/socket";

const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

function createPeerConnection(targetSocketId, onTrack) {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  pc.onicecandidate = (event) => {
    if (!event.candidate) return;
    socket.emit("webrtc:ice-candidate", {
      targetSocketId,
      candidate: event.candidate
    });
  };
  if (onTrack) pc.ontrack = onTrack;
  return pc;
}

export default function LiveWebRTC({ role }) {
  const [isLive, setIsLive] = useState(false);
  const [status, setStatus] = useState("Hors ligne");
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const streamerPeerMapRef = useRef(new Map());
  const viewerPeerRef = useRef(null);

  const isAdmin = useMemo(() => role === "admin", [role]);

  useEffect(() => {
    socket.on("live:stream-online", () => {
      setIsLive(true);
      setStatus("Live en cours");
      if (!isAdmin) {
        socket.emit("viewer:want-stream");
      }
    });

    socket.on("live:stream-offline", () => {
      setIsLive(false);
      setStatus("Hors ligne");
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      if (viewerPeerRef.current) {
        viewerPeerRef.current.close();
        viewerPeerRef.current = null;
      }
    });

    socket.on("webrtc:viewer-joined", async ({ viewerSocketId }) => {
      if (!isAdmin || !localStreamRef.current) return;

      const pc = createPeerConnection(viewerSocketId);
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      streamerPeerMapRef.current.set(viewerSocketId, pc);

      socket.emit("webrtc:offer", {
        targetSocketId: viewerSocketId,
        sdp: pc.localDescription
      });
    });

    socket.on("webrtc:offer", async ({ fromSocketId, sdp }) => {
      if (isAdmin) return;

      if (viewerPeerRef.current) {
        viewerPeerRef.current.close();
      }

      const pc = createPeerConnection(fromSocketId, (event) => {
        const [stream] = event.streams;
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = stream;
          remoteVideoRef.current
            .play()
            .catch(() => setStatus("Clique pour activer le son"));
        }
      });
      viewerPeerRef.current = pc;

      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("webrtc:answer", {
        targetSocketId: fromSocketId,
        sdp: pc.localDescription
      });
    });

    socket.on("webrtc:answer", async ({ fromSocketId, sdp }) => {
      const pc = streamerPeerMapRef.current.get(fromSocketId);
      if (!pc) return;
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    });

    socket.on("webrtc:ice-candidate", async ({ fromSocketId, candidate }) => {
      if (isAdmin) {
        const pc = streamerPeerMapRef.current.get(fromSocketId);
        if (!pc) return;
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
        return;
      }

      if (!viewerPeerRef.current) return;
      await viewerPeerRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    });

    return () => {
      socket.off("live:stream-online");
      socket.off("live:stream-offline");
      socket.off("webrtc:viewer-joined");
      socket.off("webrtc:offer");
      socket.off("webrtc:answer");
      socket.off("webrtc:ice-candidate");
    };
  }, [isAdmin]);

  async function startLiveFromBrowser() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 } },
        audio: true
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        await localVideoRef.current.play();
      }
      socket.emit("streamer:start", {}, (res) => {
        if (res?.ok) {
          setStatus("Vous êtes en direct");
          setIsLive(true);
        } else {
          setStatus(res?.message || "Impossible de lancer le live");
        }
      });
    } catch {
      setStatus("Autorisez caméra + micro pour lancer le live");
    }
  }

  function stopLiveFromBrowser() {
    socket.emit("streamer:stop");
    setIsLive(false);
    setStatus("Hors ligne");
    for (const pc of streamerPeerMapRef.current.values()) pc.close();
    streamerPeerMapRef.current.clear();
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
  }

  if (isAdmin) {
    return (
      <div className="absolute inset-0">
        <video
          ref={localVideoRef}
          className="h-full w-full object-cover"
          muted
          playsInline
          autoPlay
        />
        <div className="absolute bottom-36 right-4 z-40 flex flex-col gap-2">
          {!isLive ? (
            <button
              type="button"
              onClick={startLiveFromBrowser}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-bold text-white"
            >
              <Video className="size-4" />
              Démarrer le live
            </button>
          ) : (
            <button
              type="button"
              onClick={stopLiveFromBrowser}
              className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-4 py-2 text-sm font-bold text-white"
            >
              <VideoOff className="size-4" />
              Arrêter le live
            </button>
          )}
          <p className="rounded-full bg-black/45 px-3 py-1 text-xs text-white">{status}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      <video
        ref={remoteVideoRef}
        className="h-full w-full object-cover"
        playsInline
        autoPlay
        controls={false}
      />
      {!isLive ? (
        <div className="absolute inset-0 grid place-items-center bg-black/40">
          <p className="rounded-full bg-black/50 px-4 py-2 text-sm text-white">
            La voyante est hors ligne pour le moment
          </p>
        </div>
      ) : null}
    </div>
  );
}
