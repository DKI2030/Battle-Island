class SocketClient {
  constructor(url) {
    this.url = url;
    this.ws = null;
    this.connected = false;
  }
  connect(onMessage) {
    if (!this.url) return;
    this.ws = new WebSocket(this.url);
    this.ws.onopen = () => { this.connected = true; };
    this.ws.onclose = () => { this.connected = false; };
    this.ws.onmessage = (event) => {
      if (onMessage) onMessage(JSON.parse(event.data));
    };
  }
  send(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }
}
