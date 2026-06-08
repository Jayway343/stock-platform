import { useCallback, useEffect, useRef, useState } from "react";
import type { WsMessage } from "../types/stock";

export interface WsHandlers {
  onTick?: (data: any[], updatedAt: number) => void;
  onIndices?: (data: any[], updatedAt: number) => void;
}

export function useWebSocket(handlers: WsHandlers) {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectDelay = useRef(1000);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const connect = useCallback(() => {
    const proto = location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${location.host}/ws/realtime`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      reconnectDelay.current = 1000;
    };

    ws.onmessage = (event) => {
      try {
        const msg: WsMessage = JSON.parse(event.data);
        const h = handlersRef.current;
        switch (msg.type) {
          case "snapshot":
          case "tick":
            h.onTick?.(msg.data, msg.updated_at);
            break;
          case "indices":
            h.onIndices?.(msg.data, msg.updated_at);
            break;
        }
      } catch {
        // ignore parse errors
      }
    };

    ws.onclose = () => {
      setConnected(false);
      setTimeout(connect, reconnectDelay.current);
      reconnectDelay.current = Math.min(reconnectDelay.current * 2, 30000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
    };
  }, [connect]);

  return { connected };
}
