import { useEffect, useRef } from "react";
import { parseNet, setNetListener } from "@/game/net";
import { useGame } from "@/game/store";
import { P2PRoom } from "@/lib/multiplayer";

export function PartyBridge() {
  const code = useGame((s) => s.roomCode);
  const name = useGame((s) => s.profile.name);
  const selfId = useGame((s) => s.selfId);
  if (!code || !selfId) return null;
  return <PartyLive key={code} code={code} name={name.trim() || "You"} selfId={selfId} />;
}

function PartyLive({ code, name, selfId }: { code: string; name: string; selfId: string }) {
  const amHost = useGame((s) => s.amHost);
  const party = useGame((s) => s.party);
  const roomRef = useRef<P2PRoom | null>(null);

  useEffect(() => {
    let alive = true;
    const p2p = new P2PRoom({
      room: `hm${code}`,
      selfId,
      name,
      onConnected: () => {
        if (alive) useGame.getState().setRoomLive(true);
      },
      onPeersChanged: (peers) => {
        if (!alive) return;
        useGame.getState().setPeers(
          peers.map((p) => ({
            id: p.id,
            name: p.name,
            connectionState: p.connectionState,
            candidateType: p.candidateType,
            rttMs: p.rttMs,
          })),
        );
        if (!useGame.getState().amHost || !useGame.getState().party) return;
        if (!peers.some((peer) => peer.connectionState === "connected")) return;
        const send = () => {
          if (!alive) return;
          const snap = useGame.getState().party;
          if (snap) p2p.send({ t: "state", snap });
        };
        send();
        window.setTimeout(send, 450);
      },
      onMessage: (from, data) => {
        if (!alive) return;
        const msg = parseNet(data);
        if (!msg) return;
        const g = useGame.getState();
        if (msg.t === "state" && !g.amHost) g.ingestState(msg.snap);
        if (!g.amHost || !g.party) return;
        if (msg.t === "hello") p2p.send({ t: "state", snap: g.party }, from);
        if (msg.t === "progress") g.ingestProgress(from, msg.roundId, msg.count);
        if (msg.t === "claim") g.ingestClaim(from, msg.roundId);
        if (msg.t === "request") g.ingestRequest(msg.action);
      },
    });
    roomRef.current = p2p;
    setNetListener((msg) => {
      const hostId = useGame.getState().party?.hostId;
      if (hostId) p2p.send(msg, hostId);
    });
    void p2p.join();
    return () => {
      alive = false;
      roomRef.current = null;
      setNetListener(null);
      p2p.close();
      useGame.getState().setRoomLive(false);
      useGame.getState().setPeers([]);
    };
  }, [code, name, selfId]);

  useEffect(() => {
    if (!amHost || !party) return;
    roomRef.current?.send({ t: "state", snap: party });
  }, [amHost, party]);

  useEffect(() => {
    if (amHost || party) return;
    const timer = window.setInterval(() => {
      roomRef.current?.send({ t: "hello" });
    }, 900);
    return () => window.clearInterval(timer);
  }, [amHost, party]);

  return null;
}
