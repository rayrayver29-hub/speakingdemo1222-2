/* Local audio cues for the continuous Compatible lessons and individual clips. */
(function () {
  'use strict';

  // Relative speaking times for ten answer stops and the closing line.
  const step = 0.02;
  const sum = list => list.reduce((x, y) => x + y, 0);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  async function envelope(file) {
    const data = await (file.arrayBuffer ? file.arrayBuffer() : new Promise((ok, fail) => {
      const reader = new FileReader();
      reader.onload = () => ok(reader.result);
      reader.onerror = () => fail(reader.error);
      reader.readAsArrayBuffer(file);
    }));
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = Offline ? new Offline(1, 1, 16000)
                        : new (window.AudioContext || window.webkitAudioContext)();
    let audio;
    try {
      // Old Safari only accepts the callback form.
      audio = await new Promise((ok, fail) => {
        const p = ctx.decodeAudioData(data, ok, fail);
        if (p && p.then) p.then(ok, fail);
      });
    } finally {
      if (!Offline && ctx.close) ctx.close().catch(() => {});
    }
    const dur = audio.duration;
    if (!Number.isFinite(dur) || dur <= 0 || !audio.numberOfChannels) {
      throw new Error('没有可分析的音轨');
    }
    const hop = Math.round(audio.sampleRate * step);
    const power = new Float32Array(Math.ceil(audio.length / hop));
    for (let c = 0; c < Math.min(2, audio.numberOfChannels); c++) {
      const wave = audio.getChannelData(c);
      for (let j = 0, pos = 0; j < power.length; j++, pos += hop) {
        let energy = 0;
        const stop = Math.min(wave.length, pos + hop);
        for (let k = pos; k < stop; k++) energy += wave[k] * wave[k];
        power[j] = Math.max(power[j], energy / (stop - pos));
      }
    }
    const db = power.map(p => 10 * Math.log10(Math.max(1e-12, p)));
    const sorted = db.slice().sort();
    const q = x => sorted[Math.floor(x * (sorted.length - 1))];
    const top = q(.965), base = q(.09);
    if (top < -85 || top - base < 10) return {dur, spans: []};
    // Re-estimate the noise floor when temporary edits create absolute silence.
    const noise = Math.max(base, Math.min(q(.22), top - 22));
    const cut = Math.min(top - 14, Math.max(noise + 7, top - 34));
    const spans = [];
    let i = 0;
    while (i < db.length) {
      if (db[i] > cut) { i++; continue; }
      const from = i++;
      while (i < db.length) {
        if (db[i] <= cut) { i++; continue; }
        // Ignore a single click, never bridge a sustained syllable.
        if (db[i + 1] <= cut && db[i + 2] <= cut) { i++; continue; }
        break;
      }
      const a = from * step;
      const b = i === db.length ? dur : i * step;
      if (b - a >= .12) spans.push({a, b, length: b - a});
    }
    return {dur, spans};
  }

  // Match pauses in chronological order. A missing pause costs less than shifting
  // all following questions. Preferences only guide ambiguous, incomplete takes.
  function align(rows, n, candidates, dur) {
    if (candidates.length === n) {
      const lengths = candidates.map(p => p.length);
      const min = Math.min(...lengths);
      // Trust a complete series of consistent holds over estimated dialogue times.
      if (min >= 2.1 || (min >= 1.35 && Math.max(...lengths) < 1.25 * min)) {
        return candidates.slice();
      }
    }
    const slots = Array(n).fill(null);
    const states = [{k:-1, j:-1, x:0, t:0, cost:0}];
    for (let k = 0; k <= n; k++) {
      const items = k === n ? [{a:dur, b:dur, length:0}] : candidates;
      const batch = [];
      for (let j = 0; j < items.length; j++) {
        const p = items[j];
        const node = {k, j, t:p.b, x:rows[k].b, cost:Infinity, p};
        const lenPenalty = k === n ? 0 : Math.min(2.7, Math.max(0, 2.1 - p.length) * 2.5);
        for (const prev of states) {
          if (k !== n && prev.j >= j) continue;
          const available = p.a - prev.t;
          const nominal = rows[k].a - prev.x;
          if (available < .15 * nominal) continue;
          const ratio = available / nominal;
          const timing = Math.min(9, 2.8 * Math.pow(Math.log(ratio), 2));
          const cost = prev.cost + timing + 3.9 * (k - prev.k - 1) + lenPenalty;
          if (cost < node.cost) { node.prev = prev; node.cost = cost; }
        }
        if (node.prev) batch.push(node);
      }
      if (k === n) {
        for (let node = batch[0] && batch[0].prev; node && node.k >= 0; node = node.prev) {
          slots[node.k] = node.p;
        }
      }
      states.push(...batch);
    }
    return slots;
  }

  function build(duration, level, spans) {
    const dur = Number(duration);
    if (!Number.isFinite(dur) || dur <= 0) throw new Error('无法读取视频时长');
    const lengths = fileMap[0].map(group=>group.reduce((sum,k)=>sum+timeOf(k),0));
    const n = lengths.length - 1;
    const base = sum(lengths);
    const scale = dur / (base + n * 3);
    const gap = 3 * clamp(1, scale * .8, scale * 1.12);
    const tempo = (dur - n * gap) / base;
    let cursor = 0;
    const rows = lengths.map((s, i) => {
      const a = cursor + tempo * s;
      cursor = i === n ? dur : a + gap;
      return {a, b:cursor};
    });
    let candidates = spans.filter(p => p.a > .45 && p.b < dur - .35 && p.length >= 1.05);
    // Some masters end in a hold after the final exercise. Preserve that
    // hold when it completes an otherwise regular series of pauses.
    const tail = spans.at(-1);
    const long = candidates.filter(p => p.length >= 2.0);
    const terminal = !!(tail && tail.b >= dur-.07 && tail.length >= 1.8
                       && tail.a > dur*.68 && long.length === n-1
                       && tail.a-long.at(-1).b < lengths[n-1]+.5);
    if(terminal) candidates = long.concat(tail);
    else if(long.length === n) candidates = long;
    if (candidates.length > 4 * n) {
      candidates = candidates.sort((a,b) => b.length - a.length)
                       .slice(0, 4*n).sort((a,b) => a.a - b.a);
    }
    const slots = terminal ? candidates.slice() : align(rows, n, candidates, dur);
    const found = slots.filter(Boolean).length;
    const reliable = found === n && slots.every(s => s.length >= 1.35);
    // Fill only the unobserved intervals. All measured anchors stay in place.
    let x = 0, t = 0, next = 0;
    for (let k = 0; k <= n; k++) {
      if (k < n && !slots[k]) continue;
      const right = k < n ? slots[k].a : dur;
      const factor = (right - t) / (rows[k].a - x);
      for (let i = next; i < k; i++) {
        const a = t + (rows[i].a - x) * factor;
        slots[i] = {a, b:a + gap * factor, length:gap * factor};
      }
      next = k + 1;
      x = rows[k].b;
      t = k < n ? slots[k].b : dur;
    }
    const cues = [];
    let start = 0;
    function add(wait, end) {
      cues.push({start, wait, end});
      start = end;
    }
    slots.forEach(s => {
      // Preserve the last consonant and the next onset at either side of the loop.
      add(s.a + Math.min(.16, s.length * .16), s.b - Math.min(.22, s.length * .18));
    });
    add(dur, dur);
    return {reliable, cues, found, terminal};
  }

  window.guessPauses = (duration, level) => build(duration, level, []);
  window.analysePauses = async function (file, level) {
    const {dur, spans} = await envelope(file);
    return build(dur, level, spans);
  };
  window.analyseClip = async function (file) {
    const {dur, spans} = await envelope(file);
    const tail = spans[spans.length - 1];
    if (!tail || tail.b < dur - .05 || tail.a < .3 || tail.length < .65) {
      return {wait:dur, end:dur, reliable:false};
    }
    return {wait:tail.a + Math.min(.16, tail.length * .16), end:dur, reliable:true};
  };
})();
