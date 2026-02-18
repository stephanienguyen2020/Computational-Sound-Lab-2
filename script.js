document.addEventListener("DOMContentLoaded", function (event) {
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  // Compressor / Limiter node
  const compressor = audioCtx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-6, audioCtx.currentTime);
  compressor.knee.setValueAtTime(3, audioCtx.currentTime);
  compressor.ratio.setValueAtTime(20, audioCtx.currentTime);
  compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
  compressor.release.setValueAtTime(0.1, audioCtx.currentTime);

  const globalGain = audioCtx.createGain();
  globalGain.gain.setValueAtTime(0.2, audioCtx.currentTime);

  // Limiter is on by default — route through compressor
  globalGain.connect(compressor);
  compressor.connect(audioCtx.destination);

  // UI Elements
  const synthModeSelect = document.getElementById("synth-mode");
  const lfoRateInput = document.getElementById("lfo-rate");
  const lfoDepthInput = document.getElementById("lfo-depth");
  const modFreqInput = document.getElementById("mod-freq");
  const modParamInput = document.getElementById("mod-param");
  const numPartialsInput = document.getElementById("num-partials");
  const attackInput = document.getElementById("attack");
  const decayInput = document.getElementById("decay");
  const sustainInput = document.getElementById("sustain");
  const releaseInput = document.getElementById("release");
  const limiterToggle = document.getElementById("limiter-toggle");
  const visualKeyboard = document.getElementById("visual-keyboard");
  const partialsRow = document.getElementById("partials-row");

  // UI Value Displays
  const lfoRateVal = document.getElementById("lfo-rate-val");
  const lfoDepthVal = document.getElementById("lfo-depth-val");
  const modFreqVal = document.getElementById("mod-freq-val");
  const modParamVal = document.getElementById("mod-param-val");
  const numPartialsVal = document.getElementById("num-partials-val");
  const attackVal = document.getElementById("attack-val");
  const decayVal = document.getElementById("decay-val");
  const sustainVal = document.getElementById("sustain-val");
  const releaseVal = document.getElementById("release-val");

  // Update displays on input
  lfoRateInput.addEventListener("input", (e) => (lfoRateVal.textContent = e.target.value));
  lfoDepthInput.addEventListener("input", (e) => (lfoDepthVal.textContent = e.target.value));
  modFreqInput.addEventListener("input", (e) => (modFreqVal.textContent = e.target.value));
  modParamInput.addEventListener("input", (e) => (modParamVal.textContent = e.target.value));
  numPartialsInput.addEventListener("input", (e) => (numPartialsVal.textContent = e.target.value));
  attackInput.addEventListener("input", (e) => (attackVal.textContent = parseFloat(e.target.value).toFixed(2)));
  decayInput.addEventListener("input", (e) => (decayVal.textContent = parseFloat(e.target.value).toFixed(2)));
  sustainInput.addEventListener("input", (e) => (sustainVal.textContent = parseFloat(e.target.value).toFixed(2)));
  releaseInput.addEventListener("input", (e) => (releaseVal.textContent = parseFloat(e.target.value).toFixed(2)));

  // Limiter toggle
  limiterToggle.addEventListener("change", () => {
    globalGain.disconnect();
    if (limiterToggle.checked) {
      globalGain.connect(compressor);
      compressor.connect(audioCtx.destination);
    } else {
      globalGain.connect(audioCtx.destination);
    }
  });

  // Update label based on mode
  synthModeSelect.addEventListener("change", updateLabels);

  function updateLabels() {
    const mode = synthModeSelect.value;
    const paramLabel = document.querySelector('label[for="mod-param"]');
    if (mode === "additive") {
      paramLabel.childNodes[0].textContent = "Partial Falloff: ";
      partialsRow.style.display = "flex";
    } else if (mode === "am") {
      paramLabel.childNodes[0].textContent = "Mod Depth: ";
      partialsRow.style.display = "none";
    } else if (mode === "fm") {
      paramLabel.childNodes[0].textContent = "Mod Index: ";
      partialsRow.style.display = "none";
    }
  }

  // Initialize labels
  updateLabels();

  // Keys => Frequencies Map
  const keyData = [
    { code: "90", label: "Z", note: "C", freq: 261.63, type: "white" },
    { code: "83", label: "S", note: "C#", freq: 277.18, type: "black" },
    { code: "88", label: "X", note: "D", freq: 293.66, type: "white" },
    { code: "68", label: "D", note: "D#", freq: 311.13, type: "black" },
    { code: "67", label: "C", note: "E", freq: 329.63, type: "white" },
    { code: "86", label: "V", note: "F", freq: 349.23, type: "white" },
    { code: "71", label: "G", note: "F#", freq: 370.0, type: "black" },
    { code: "66", label: "B", note: "G", freq: 392.0, type: "white" },
    { code: "72", label: "H", note: "G#", freq: 415.3, type: "black" },
    { code: "78", label: "N", note: "A", freq: 440.0, type: "white" },
    { code: "74", label: "J", note: "A#", freq: 466.16, type: "black" },
    { code: "77", label: "M", note: "B", freq: 493.88, type: "white" },
    { code: "81", label: "Q", note: "C", freq: 523.25, type: "white" },
    { code: "50", label: "2", note: "C#", freq: 554.37, type: "black" },
    { code: "87", label: "W", note: "D", freq: 587.33, type: "white" },
    { code: "51", label: "3", note: "D#", freq: 622.25, type: "black" },
    { code: "69", label: "E", note: "E", freq: 659.26, type: "white" },
    { code: "82", label: "R", note: "F", freq: 698.46, type: "white" },
    { code: "53", label: "5", note: "F#", freq: 740.0, type: "black" },
    { code: "84", label: "T", note: "G", freq: 784.0, type: "white" },
    { code: "54", label: "6", note: "G#", freq: 830.61, type: "black" },
    { code: "89", label: "Y", note: "A", freq: 880.0, type: "white" },
    { code: "55", label: "7", note: "A#", freq: 932.33, type: "black" },
    { code: "85", label: "U", note: "B", freq: 987.77, type: "white" },
  ];

  // Build the frequency map
  const keyboardFrequencyMap = {};
  keyData.forEach((k) => {
    keyboardFrequencyMap[k.code] = k.freq;
  });

  // Visual keyboard
  function generateKeyboard() {
    visualKeyboard.innerHTML = "";
    keyData.forEach((key) => {
      const keyEl = document.createElement("div");
      keyEl.className = `key ${key.type}`;
      keyEl.dataset.key = key.code;
      keyEl.innerHTML = `<span>${key.note}</span><span class="key-label">${key.label}</span>`;

      keyEl.addEventListener("mousedown", () => {
        if (audioCtx.state === "suspended") audioCtx.resume();
        if (!activeOscillators[key.code]) {
          playNote(key.code);
          triggerVisual(key.code, true);
        }
      });
      keyEl.addEventListener("mouseup", () => stopNoteWithVisual(key.code));
      keyEl.addEventListener("mouseleave", () => stopNoteWithVisual(key.code));

      visualKeyboard.appendChild(keyEl);
    });
  }

  function stopNoteWithVisual(keyCode) {
    if (activeOscillators[keyCode]) {
      stopNote(keyCode);
      triggerVisual(keyCode, false);
    }
  }

  generateKeyboard();

  // Store active notes
  // Structure: { key: { oscs: [OscillatorNode], gain: GainNode } }
  const activeOscillators = {};

  window.addEventListener("keydown", keyDown, false);
  window.addEventListener("keyup", keyUp, false);

  function keyDown(event) {
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const key = (event.detail || event.which).toString();
    if (keyboardFrequencyMap[key] && !activeOscillators[key]) {
      playNote(key);
      triggerVisual(key, true);
    }
  }

  function keyUp(event) {
    const key = (event.detail || event.which).toString();
    if (keyboardFrequencyMap[key] && activeOscillators[key]) {
      stopNote(key);
      triggerVisual(key, false);
    }
  }

  function playNote(key) {
    const frequency = keyboardFrequencyMap[key];
    const mode = synthModeSelect.value;

    // Master gain for this note (ADSR applied here)
    const noteGain = audioCtx.createGain();
    noteGain.connect(globalGain);

    // Read ADSR values from sliders
    const now = audioCtx.currentTime;
    const attack = parseFloat(attackInput.value);
    const decay = parseFloat(decayInput.value);
    const sustain = parseFloat(sustainInput.value);

    noteGain.gain.setValueAtTime(0, now);
    noteGain.gain.linearRampToValueAtTime(1.0, now + attack);
    noteGain.gain.exponentialRampToValueAtTime(Math.max(sustain, 0.001), now + attack + decay);

    let oscillators = [];

    if (mode === "additive") {
      // Additive Synthesis: variable number of partials
      const numPartials = parseInt(numPartialsInput.value);
      const falloff = parseFloat(modParamInput.value) / 1000;

      for (let i = 0; i < numPartials; i++) {
        const p = i + 1;
        const osc = audioCtx.createOscillator();
        osc.frequency.setValueAtTime(frequency * p, now);
        osc.type = "sine";

        const partialGain = audioCtx.createGain();
        // Amplitude falls off for higher harmonics
        const amp = 1 / (1 + i * falloff * 20);
        partialGain.gain.value = amp;

        osc.connect(partialGain);
        partialGain.connect(noteGain);
        osc.start(now);
        oscillators.push(osc);
      }
    } else if (mode === "am") {
      // AM Synthesis
      const carrier = audioCtx.createOscillator();
      carrier.frequency.setValueAtTime(frequency, now);
      carrier.type = "sine";

      const modulator = audioCtx.createOscillator();
      modulator.frequency.setValueAtTime(parseFloat(modFreqInput.value), now);
      modulator.type = "sine";

      const modGain = audioCtx.createGain();
      // Map param to depth (0-1)
      const depth = parseFloat(modParamInput.value) / 1000;

      const carrierGain = audioCtx.createGain();
      carrierGain.gain.value = 1 - depth / 2;
      modGain.gain.value = depth / 2;

      modulator.connect(modGain);
      modGain.connect(carrierGain.gain);

      carrier.connect(carrierGain);
      carrierGain.connect(noteGain);

      carrier.start(now);
      modulator.start(now);

      oscillators.push(carrier, modulator);
    } else if (mode === "fm") {
      // FM Synthesis
      const carrier = audioCtx.createOscillator();
      carrier.frequency.setValueAtTime(frequency, now);
      carrier.type = "sine";

      const modulator = audioCtx.createOscillator();
      modulator.frequency.setValueAtTime(parseFloat(modFreqInput.value), now);
      modulator.type = "sine";

      const modGain = audioCtx.createGain();
      // Map param to index
      const modIndex = parseFloat(modParamInput.value);
      modGain.gain.value = modIndex;

      modulator.connect(modGain);
      modGain.connect(carrier.frequency);

      carrier.connect(noteGain);

      carrier.start(now);
      modulator.start(now);

      oscillators.push(carrier, modulator);
    }

    // LFO Implementation (Vibrato)
    const lfo = audioCtx.createOscillator();
    lfo.frequency.setValueAtTime(parseFloat(lfoRateInput.value), now);

    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = parseFloat(lfoDepthInput.value);

    lfo.connect(lfoGain);

    // Apply LFO to relevant oscillators' frequency
    if (mode === "additive") {
      oscillators.forEach((osc) => lfoGain.connect(osc.frequency));
    } else {
      // For AM/FM, apply to the first oscillator (Carrier)
      if (oscillators.length > 0) {
        lfoGain.connect(oscillators[0].frequency);
      }
    }

    lfo.start(now);
    oscillators.push(lfo);

    activeOscillators[key] = { oscs: oscillators, gain: noteGain };
    document.body.style.backgroundColor = getFrequencyColor(frequency);
  }

  function stopNote(key) {
    const activeNote = activeOscillators[key];
    if (activeNote) {
      const { oscs, gain } = activeNote;
      const releaseTime = parseFloat(releaseInput.value);
      const now = audioCtx.currentTime;

      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + releaseTime);

      oscs.forEach((osc) => {
        try {
          osc.stop(now + releaseTime);
        } catch (e) {
          // ignore
        }
      });

      delete activeOscillators[key];
    }
  }

  function triggerVisual(key, isActive) {
    const keyEl = document.querySelector(`.key[data-key="${key}"]`);
    if (keyEl) {
      if (isActive) {
        keyEl.classList.add("key-active");
      } else {
        keyEl.classList.remove("key-active");
      }
    }
  }

  function getFrequencyColor(freq) {
    const minFreq = 260;
    const maxFreq = 1000;
    const hue = ((freq - minFreq) / (maxFreq - minFreq)) * 360;
    return `hsl(${hue}, 20%, 15%)`;
  }
});
