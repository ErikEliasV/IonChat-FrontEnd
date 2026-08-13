import { Client, type StompSubscription, type IMessage } from "@stomp/stompjs";
import { getAccessToken } from "@/lib/api/client";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080/ws";

class WebSocketManager {
  private client: Client | null = null;
  private isConnected = false;
  private subscriptions: Map<string, StompSubscription> = new Map();
  private pendingSubscriptions: Map<string, (msg: IMessage) => void> = new Map();

  constructor() {
    if (typeof window !== "undefined") {
      this.initClient();
    }
  }

  private initClient() {
    this.client = new Client({
      brokerURL: WS_URL,
      connectHeaders: {
        Authorization: `Bearer ${getAccessToken() || ""}`,
      },
      debug: (str) => {
        if (process.env.NODE_ENV === "development") {
          // console.log("[STOMP]", str);
        }
      },
      reconnectDelay: 3000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        this.isConnected = true;
        // Subscribe to any pending topics
        this.pendingSubscriptions.forEach((callback, topic) => {
          this.doSubscribe(topic, callback);
        });
        this.pendingSubscriptions.clear();
      },
      onDisconnect: () => {
        this.isConnected = false;
        this.subscriptions.clear();
      },
      onStompError: (frame) => {
        console.error("STOMP Error:", frame.headers["message"], frame.body);
      },
    });
  }

  public activate() {
    if (!this.client) {
      this.initClient();
    }
    if (this.client && !this.client.active) {
      const token = getAccessToken();
      this.client.connectHeaders = {
        Authorization: `Bearer ${token || ""}`,
      };
      this.client.activate();
    }
  }

  public deactivate() {
    if (this.client && this.client.active) {
      this.client.deactivate();
      this.isConnected = false;
      this.subscriptions.clear();
    }
  }

  public subscribe(topic: string, callback: (payload: any) => void): () => void {
    const wrappedCallback = (message: IMessage) => {
      try {
        const parsed = JSON.parse(message.body);
        callback(parsed);
      } catch {
        callback(message.body);
      }
    };

    if (this.isConnected && this.client) {
      const sub = this.doSubscribe(topic, wrappedCallback);
      return () => {
        sub?.unsubscribe();
        this.subscriptions.delete(topic);
      };
    } else {
      this.pendingSubscriptions.set(topic, wrappedCallback);
      this.activate();
      return () => {
        this.pendingSubscriptions.delete(topic);
        const sub = this.subscriptions.get(topic);
        sub?.unsubscribe();
        this.subscriptions.delete(topic);
      };
    }
  }

  private doSubscribe(
    topic: string,
    callback: (msg: IMessage) => void
  ): StompSubscription | null {
    if (!this.client || !this.isConnected) return null;
    const existing = this.subscriptions.get(topic);
    if (existing) existing.unsubscribe();

    const sub = this.client.subscribe(topic, callback);
    this.subscriptions.set(topic, sub);
    return sub;
  }

  public publish(destination: string, body: any = {}) {
    if (this.client && this.isConnected) {
      this.client.publish({
        destination,
        body: typeof body === "string" ? body : JSON.stringify(body),
      });
    }
  }

  public getConnected(): boolean {
    return this.isConnected;
  }
}

export const wsManager = new WebSocketManager();
