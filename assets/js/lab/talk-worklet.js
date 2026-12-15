// Talk to Aggie: passes microphone samples to the page in small blocks. Nothing leaves the device.
class Tap extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(1024); this.n = 0; }
  process(inputs, outputs) {
    const inp = inputs[0] && inputs[0][0];
    if (inp) {
      for (let i = 0; i < inp.length; i++) {
        this.buf[this.n++] = inp[i];
        if (this.n === this.buf.length) { this.port.postMessage(this.buf, [this.buf.buffer]); this.buf = new Float32Array(1024); this.n = 0; }
      }
    }
    const out = outputs[0] && outputs[0][0]; if (out) out.fill(0);
    return true;
  }
}
registerProcessor('agints-tap', Tap);
