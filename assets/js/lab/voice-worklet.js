// Pitch shifter for the voice changer: two overlapping read heads on a delay line, cross-faded (granular pitch shift).
class PitchShift extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{ name: 'pitch', defaultValue: 1, minValue: .25, maxValue: 4 }]; }
  constructor() { super(); this.size = 4096; this.buf = new Float32Array(this.size); this.w = 0; this.phase = 0; this.grain = 1600; }
  process(inputs, outputs, params) {
    const inp = inputs[0][0], out = outputs[0][0]; if (!out) return true;
    const p = params.pitch.length > 1 ? params.pitch : null, base = params.pitch[0], G = this.grain, N = this.size;
    for (let i = 0; i < out.length; i++) {
      this.buf[this.w] = inp ? inp[i] : 0;
      const ratio = p ? p[i] : base; this.phase = (this.phase + (1 - ratio) + G) % G;
      const d1 = this.phase, d2 = (this.phase + G / 2) % G;
      const read = (d) => { const pos = (this.w - d - 1 + N * 2) % N, i0 = Math.floor(pos), f = pos - i0; return this.buf[i0] * (1 - f) + this.buf[(i0 + 1) % N] * f; };
      const w1 = Math.sin(Math.PI * d1 / G), w2 = Math.sin(Math.PI * d2 / G);
      out[i] = read(d1) * w1 + read(d2) * w2;
      this.w = (this.w + 1) % N;
    }
    for (let ch = 1; ch < outputs[0].length; ch++) outputs[0][ch].set(out);
    return true;
  }
}
registerProcessor('agints-pitch', PitchShift);
