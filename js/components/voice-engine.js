/**
 * EzBookNow Shop Portal — Google Gemini Voice AI Engine
 * Audio Capture, Real-Time Waveform Visualizer & Multimodal Reservation Extraction
 * Adheres to Kinetic Glass design system tokens and enterprise UI standards.
 */

(function() {
  const STORAGE_KEY = 'shop_gemini_api_key';
  const FALLBACK_KEY = 'shop_fresh_gemini_api_key';
  const MODEL_KEY = 'shop_gemini_model';
  const DEFAULT_MODEL = 'gemini-3.5-flash';

  let mediaStream = null;
  let mediaRecorder = null;
  let audioContext = null;
  let analyserNode = null;
  let audioChunks = [];
  let animFrameId = null;
  let speechRecognition = null;
  let currentLiveTranscript = '';

  function normalizeReservationData(data) {
    if (!data) return data;
    const guestName = data.guestName || data.name || 'Guest';
    const pax = Number(data.pax || data.partySize || 2);
    const preferredZone = data.preferredZone || data.preferredTag || data.seatType || 'main';
    const specialNotes = data.specialNotes || data.notes || '';
    return {
      ...data,
      guestName,
      name: guestName,
      pax,
      partySize: pax,
      preferredZone,
      preferredTag: data.preferredTag || preferredZone,
      seatType: data.seatType || preferredZone,
      specialNotes,
      notes: specialNotes
    };
  }

  const DEMO_PRESETS = {
    burmese_vip: {
      id: 'burmese_vip',
      badge: 'VIP',
      icon: 'sparkles',
      label: 'Burmese VIP (U Tin Maung Win)',
      guestName: 'U Tin Maung Win',
      name: 'U Tin Maung Win',
      pax: 4,
      partySize: 4,
      date: '2026-07-20',
      time: '19:30',
      preferredZone: 'private_room',
      preferredTag: 'private_room',
      seatType: 'private_room',
      allergies: ['Peanuts'],
      occasion: 'Business Dinner',
      isVip: true,
      phone: '09790123456',
      specialNotes: 'Founding Patron VIP. Preferred table with quiet garden view. No peanuts in any dishes.',
      notes: 'Founding Patron VIP. Preferred table with quiet garden view. No peanuts in any dishes.',
      rawTranscript: 'ဦးတင်မောင်ဝင်း နာမည်နဲ့ လူ ၄ ယောက် VIP ဝိုင်း၊ ည ၇ နာရီခွဲ သီးသန့်ခန်းမှာ စားမယ်။ မြေပဲမစားပါဘူး။'
    },
    english_terrace: {
      id: 'english_terrace',
      badge: '2 Pax',
      icon: 'coffee',
      label: 'Terrace Celebration (Sophia)',
      guestName: 'Sophia Laurent',
      name: 'Sophia Laurent',
      pax: 2,
      partySize: 2,
      date: '2026-07-21',
      time: '20:00',
      preferredZone: 'outdoor',
      preferredTag: 'outdoor',
      seatType: 'outdoor',
      allergies: ['Gluten-Free'],
      occasion: 'Anniversary',
      isVip: false,
      phone: '09250888999',
      specialNotes: 'Anniversary celebration on outdoor terrace. Strict gluten-free menu.',
      notes: 'Anniversary celebration on outdoor terrace. Strict gluten-free menu.',
      rawTranscript: 'Table for two on the terrace under Sophia Laurent, 8:00 PM tomorrow, celebrating our anniversary, gluten-free please.'
    },
    allergen_rush: {
      id: 'allergen_rush',
      badge: 'Walk-in',
      icon: 'alertTriangle',
      label: 'Walk-In / Allergen Alert (Arthur)',
      guestName: 'Arthur Pendelton',
      name: 'Arthur Pendelton',
      pax: 3,
      partySize: 3,
      date: '2026-07-20',
      time: '19:00',
      preferredZone: 'counter',
      preferredTag: 'counter',
      seatType: 'counter',
      allergies: ['Shellfish', 'Peanuts'],
      occasion: 'Casual Dinner',
      isVip: false,
      phone: '09444555666',
      specialNotes: 'Immediate walk-in seating at the bar counter. Severe shellfish and peanut allergy alert for kitchen.',
      notes: 'Immediate walk-in seating at the bar counter. Severe shellfish and peanut allergy alert for kitchen.',
      rawTranscript: 'Walk-in right now, 3 guests under Arthur, casual dinner at the bar counter, severe shellfish and peanut allergy.'
    }
  };

  const VoiceEngine = {
    // API Key Storage with cross-app fallback
    getApiKey: function() {
      return localStorage.getItem(STORAGE_KEY) || localStorage.getItem(FALLBACK_KEY) || '';
    },
    setApiKey: function(key) {
      if (key && key.trim()) {
        localStorage.setItem(STORAGE_KEY, key.trim());
        localStorage.setItem(FALLBACK_KEY, key.trim());
      } else {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(FALLBACK_KEY);
      }
    },
    hasApiKey: function() {
      return Boolean(this.getApiKey());
    },
    getModel: function() {
      return localStorage.getItem(MODEL_KEY) || DEFAULT_MODEL;
    },
    setModel: function(model) {
      localStorage.setItem(MODEL_KEY, model);
    },

    getPresets: function() {
      return Object.values(DEMO_PRESETS);
    },
    getPreset: function(key) {
      return DEMO_PRESETS[key] || null;
    },

    isRecording: false,

    /**
     * Start live audio capture + AudioContext analysis + Web Speech API stream
     */
    startRecording: async function(callbacks = {}) {
      const { onWaveformData, onStateChange, onLiveTranscript } = callbacks;
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Microphone access is not supported in this browser environment.');
        }

        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.isRecording = true;
        currentLiveTranscript = '';
        onStateChange?.('recording');

        // AudioContext for live frequency visualization
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        audioContext = new AudioCtx();
        const source = audioContext.createMediaStreamSource(mediaStream);
        analyserNode = audioContext.createAnalyser();
        analyserNode.fftSize = 64;
        source.connect(analyserNode);

        const dataArray = new Uint8Array(analyserNode.frequencyBinCount);

        const renderAudioTick = () => {
          if (!VoiceEngine.isRecording) return;
          analyserNode.getByteFrequencyData(dataArray);
          onWaveformData?.(dataArray);
          animFrameId = requestAnimationFrame(renderAudioTick);
        };
        renderAudioTick();

        // Live Speech-to-Text via Web Speech API (interim preview)
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRec) {
          try {
            speechRecognition = new SpeechRec();
            speechRecognition.continuous = true;
            speechRecognition.interimResults = true;
            speechRecognition.lang = navigator.language || 'en-US';

            speechRecognition.onresult = (event) => {
              let interim = '';
              for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                  currentLiveTranscript += event.results[i][0].transcript + ' ';
                } else {
                  interim += event.results[i][0].transcript;
                }
              }
              const fullText = (currentLiveTranscript + interim).trim();
              onLiveTranscript?.(fullText);
            };

            speechRecognition.onerror = (err) => {
              console.warn('SpeechRecognition interim event:', err.error);
            };

            speechRecognition.start();
          } catch (e) {
            console.warn('SpeechRecognition start skipped:', e);
          }
        }

        // MediaRecorder setup
        audioChunks = [];
        const mimeType = MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');

        mediaRecorder = mimeType ? new MediaRecorder(mediaStream, { mimeType }) : new MediaRecorder(mediaStream);

        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunks.push(event.data);
          }
        };

        mediaRecorder.start(250);
        return true;
      } catch (err) {
        this.isRecording = false;
        onStateChange?.('error', err.message);
        throw err;
      }
    },

    /**
     * Stop recording and return audio Blob + transcribed text
     */
    stopRecording: function() {
      return new Promise((resolve) => {
        const finalRecordedText = currentLiveTranscript.trim();

        if (speechRecognition) {
          try {
            speechRecognition.stop();
          } catch (e) {}
          speechRecognition = null;
        }

        if (!mediaRecorder || mediaRecorder.state === 'inactive') {
          this.cleanupMedia();
          resolve({ blob: null, liveText: finalRecordedText });
          return;
        }

        mediaRecorder.onstop = () => {
          const mimeType = mediaRecorder.mimeType || 'audio/webm';
          const audioBlob = new Blob(audioChunks, { type: mimeType });
          this.cleanupMedia();
          resolve({ blob: audioBlob, liveText: finalRecordedText });
        };

        mediaRecorder.stop();
      });
    },

    cleanupMedia: function() {
      this.isRecording = false;
      if (speechRecognition) {
        try { speechRecognition.stop(); } catch (e) {}
        speechRecognition = null;
      }
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      if (mediaStream) {
        mediaStream.getTracks().forEach(t => t.stop());
        mediaStream = null;
      }
      if (audioContext && audioContext.state !== 'closed') {
        audioContext.close().catch(() => {});
        audioContext = null;
      }
      analyserNode = null;
    },

    blobToBase64: function(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    },

    /**
     * Extract structured booking details using Google Gemini Multimodal Audio API
     */
    extractReservationFromAudio: async function(audioBlob, spokenText = '') {
      const apiKey = this.getApiKey();

      // If no API key is set, fall back to high-fidelity simulated preset
      if (!apiKey) {
        await new Promise(r => setTimeout(r, 900));
        return normalizeReservationData({
          ...DEMO_PRESETS.burmese_vip,
          isSimulated: true
        });
      }

      const base64Data = audioBlob ? await this.blobToBase64(audioBlob) : null;
      const rawMime = audioBlob?.type || 'audio/webm';
      const cleanMimeType = rawMime.split(';')[0].trim() || 'audio/webm';
      const preferredModel = this.getModel() || DEFAULT_MODEL;

      const candidateModels = [
        preferredModel,
        'gemini-3.5-flash',
        'gemini-3.6-flash',
        'gemini-3.5-flash-lite',
        'gemini-flash-latest'
      ].filter((m, i, arr) => arr.indexOf(m) === i);

      const systemInstruction = `You are a bilingual (Burmese & English) luxury restaurant Maître d' AI Host assistant for EzBookNow. Listen to this host-guest reservation call or voice note for walk-in / phone booking intake.
${spokenText ? `Live speech recognition preview text detected: "${spokenText}". Cross-reference this text with the audio for highest accuracy.` : ''}
Today's date is 2026-07-20. If relative dates like 'today', 'tomorrow', or specific days like 'Friday' are mentioned, convert to YYYY-MM-DD format (today: 2026-07-20, tomorrow: 2026-07-21).
Extract structured reservation details in JSON strictly conforming to this schema:
{
  "guestName": "string (e.g. 'U Tin Maung Win' or 'John Smith')",
  "pax": number (1 to 16, default 2),
  "date": "string (format 'YYYY-MM-DD', e.g. '2026-07-20')",
  "time": "string (format 'HH:MM' e.g. '19:00', '19:30', '20:00')",
  "preferredZone": "string ('main' | 'window' | 'quiet' | 'private_room' | 'outdoor' | 'counter')",
  "allergies": ["string (e.g. 'Shellfish', 'Peanuts', 'Gluten-Free', 'Dairy-Free', 'Vegetarian', 'Halal')"],
  "occasion": "string ('Casual Dinner' | 'Birthday' | 'Anniversary' | 'Business Dinner' | 'Date Night')",
  "isVip": boolean (true if mentioned as VIP, Regular, Patron, or prestigious guest),
  "phone": "string (phone number digits if spoken, e.g. '09790123456')",
  "specialNotes": "string (culinary preferences, table requests)",
  "rawTranscript": "string (exact transcript in Burmese or English, cleaning any phonetic typos)"
}`;

      const parts = [{ text: systemInstruction }];
      if (base64Data) {
        parts.push({
          inlineData: {
            mimeType: cleanMimeType,
            data: base64Data
          }
        });
      } else if (spokenText) {
        parts.push({ text: `Transcript to parse: "${spokenText}"` });
      }

      const payload = {
        contents: [{ parts }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1
        }
      };

      let lastError = null;
      for (const model of candidateModels) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          if (response.ok) {
            const jsonResult = await response.json();
            const rawText = jsonResult.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!rawText) {
              throw new Error('No transcription text returned from Gemini API.');
            }
            return normalizeReservationData(JSON.parse(rawText));
          } else {
            const errText = await response.text();
            lastError = new Error(`Gemini API [${model}] error (${response.status}): ${errText}`);
            console.warn(`Attempt with ${model} failed, trying next candidate...`, lastError);
          }
        } catch (callErr) {
          lastError = callErr;
        }
      }

      // If Gemini network or quota fails, fall back to simulated preset matching spoken keywords
      console.warn('Gemini API call failed, falling back to simulated preset:', lastError);
      const lowerSpoken = (spokenText || '').toLowerCase();
      if (lowerSpoken.includes('terrace') || lowerSpoken.includes('sophia')) {
        return normalizeReservationData({ ...DEMO_PRESETS.english_terrace, isSimulated: true });
      }
      if (lowerSpoken.includes('arthur') || lowerSpoken.includes('shellfish') || lowerSpoken.includes('rush')) {
        return normalizeReservationData({ ...DEMO_PRESETS.allergen_rush, isSimulated: true });
      }
      return normalizeReservationData({ ...DEMO_PRESETS.burmese_vip, isSimulated: true });
    },

    /**
     * Canvas waveform helper for drawing ambient sine and live frequency bars
     */
    initWaveformVisualizer: function(canvasEl) {
      if (!canvasEl) return null;
      const ctx = canvasEl.getContext('2d');
      let ambientId = null;
      let step = 0;

      const getCssToken = (name, fallback) => {
        try {
          const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
          return val || fallback;
        } catch (e) {
          return fallback;
        }
      };
      const primaryColor = getCssToken('--color-primary', 'currentColor');
      const accentColor = getCssToken('--color-accent', primaryColor);
      const successColor = getCssToken('--color-success', primaryColor);

      const drawAmbient = () => {
        if (!ctx || VoiceEngine.isRecording) return;
        ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
        ctx.beginPath();
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = primaryColor;

        const width = canvasEl.width;
        const height = canvasEl.height;
        const mid = height / 2;

        for (let x = 0; x < width; x++) {
          const y = mid + Math.sin((x * 0.05) + step) * 3.5;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
        step += 0.04;
        ambientId = requestAnimationFrame(drawAmbient);
      };

      drawAmbient();

      return {
        drawLive: function(dataArray) {
          if (!ctx || !canvasEl) return;
          if (ambientId) {
            cancelAnimationFrame(ambientId);
            ambientId = null;
          }

          ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
          const barWidth = (canvasEl.width / dataArray.length) * 2.2;
          let x = 0;

          for (let i = 0; i < dataArray.length; i++) {
            const barHeight = (dataArray[i] / 255) * (canvasEl.height - 4);
            const gradient = ctx.createLinearGradient(0, canvasEl.height, 0, 0);
            gradient.addColorStop(0, primaryColor);
            gradient.addColorStop(0.5, accentColor);
            gradient.addColorStop(1, successColor);

            ctx.fillStyle = gradient;
            ctx.fillRect(x, canvasEl.height - barHeight, Math.max(1, barWidth - 1), barHeight);
            x += barWidth;
          }
        },
        draw: function(dataArray) {
          if (Array.isArray(dataArray) && typeof dataArray[0] === 'number' && dataArray[0] <= 1) {
            const u8 = new Uint8Array(dataArray.map(v => Math.floor(v * 255)));
            this.drawLive(u8);
          } else if (dataArray) {
            this.drawLive(dataArray);
          }
        },
        triggerPulse: function() {
          if (!ctx || !canvasEl) return;
          const fakeU8 = new Uint8Array(32).map(() => Math.floor(Math.random() * 180 + 50));
          this.drawLive(fakeU8);
          setTimeout(() => this.resetToAmbient(), 350);
        },
        resetToAmbient: function() {
          if (ambientId) {
            cancelAnimationFrame(ambientId);
          }
          drawAmbient();
        },
        stop: function() {
          if (ambientId) {
            cancelAnimationFrame(ambientId);
            ambientId = null;
          }
        }
      };
    },

    /**
     * API Key Configuration Modal
     */
    openApiKeyModal: function(onSavedCallback) {
      let modalEl = document.getElementById('s-voice-key-modal');
      if (modalEl) modalEl.remove();

      modalEl = document.createElement('div');
      modalEl.id = 's-voice-key-modal';
      modalEl.className = 's-voice-modal-backdrop';

      const currentKey = this.getApiKey() || '';
      const currentModel = this.getModel() || DEFAULT_MODEL;

      modalEl.innerHTML = `
        <div class="s-voice-modal-card">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid color-mix(in srgb, var(--color-primary) 12%, transparent); padding-bottom: 12px; margin-bottom: 16px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <div style="width: 32px; height: 32px; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 8%, transparent); display: flex; align-items: center; justify-content: center; color: var(--color-primary);">
                ${typeof Components !== 'undefined' ? Components.icon('key', 16) : ''}
              </div>
              <div>
                <h4 style="font-family: var(--font-headline); font-size: 15px; font-weight: 700; color: var(--color-primary); margin: 0;">Google Gemini Voice AI Configuration</h4>
                <p style="font-size: 11.5px; color: var(--color-on-surface-variant); margin: 0;">Bilingual audio transcription & structured extraction</p>
              </div>
            </div>
            <button type="button" id="btn-close-key-modal" style="background: none; border: none; cursor: pointer; color: var(--color-on-surface-variant); padding: 4px;">
              ${typeof Components !== 'undefined' ? Components.icon('x', 18) : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'}
            </button>
          </div>

          <div style="display: flex; flex-direction: column; gap: 14px; font-size: 13px;">
            <div style="background: var(--color-bg); border: 1px solid var(--color-outline-variant); border-radius: var(--radius-lg); padding: 12px;">
              <label style="font-size: 12px; font-weight: 600; color: var(--color-secondary); display: block; margin-bottom: 6px;">Gemini API Key</label>
              <div style="display: flex; gap: 8px;">
                <input type="password" id="input-shop-gemini-key" placeholder="AIzaSy..." value="${currentKey}" style="flex: 1; height: 38px; border: 1px solid var(--color-surface-container-highest); border-radius: var(--radius-md); padding: 0 12px; font-family: var(--font-mono); font-size: 12.5px; background: var(--color-surface); outline: none;" />
                <button type="button" id="btn-toggle-key-view" class="btn btn-secondary btn-sm" style="height: 38px; padding: 0 12px; font-size: 12px;">Show</button>
              </div>
              <p style="font-size: 11px; color: var(--color-on-surface-variant); margin: 6px 0 0 0; line-height: 1.55;">Keys are securely stored in your local browser storage and shared with Shop Fresh.</p>
            </div>

            <div style="background: var(--color-bg); border: 1px solid var(--color-outline-variant); border-radius: var(--radius-lg); padding: 12px;">
              <label style="font-size: 12px; font-weight: 600; color: var(--color-secondary); display: block; margin-bottom: 6px;">Extraction Model</label>
              ${Components.customSelect({
                id: 'select-shop-gemini-model',
                value: currentModel,
                options: [
                  { value: 'gemini-3.5-flash', label: 'gemini-3.5-flash (Recommended, Audio Multimodal)' },
                  { value: 'gemini-2.5-flash', label: 'gemini-2.5-flash (Standard)' },
                  { value: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (Ultra Fast)' }
                ],
                style: 'width: 100%; height: 38px; font-size: 12.5px; font-weight: 600;'
              })}
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px; padding-top: 14px; border-top: 1px solid color-mix(in srgb, var(--color-primary) 12%, transparent);">
            <button type="button" id="btn-clear-gemini-key" class="btn btn-secondary btn-sm" style="color: var(--color-network-status-offline); border-color: var(--color-reservation-status-cancelled-border);">Clear Key</button>
            <div style="display: flex; gap: 8px;">
              <button type="button" id="btn-cancel-gemini-key" class="btn btn-secondary btn-sm">Cancel</button>
              <button type="button" id="btn-save-gemini-key" class="btn btn-primary btn-sm">Save Configuration</button>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(modalEl);

      const closeKeyModal = () => {
        modalEl.remove();
      };

      document.getElementById('btn-close-key-modal')?.addEventListener('click', closeKeyModal);
      document.getElementById('btn-cancel-gemini-key')?.addEventListener('click', closeKeyModal);
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) closeKeyModal();
      });

      const keyInput = document.getElementById('input-shop-gemini-key');
      const toggleBtn = document.getElementById('btn-toggle-key-view');
      toggleBtn?.addEventListener('click', () => {
        if (keyInput.type === 'password') {
          keyInput.type = 'text';
          toggleBtn.textContent = 'Hide';
        } else {
          keyInput.type = 'password';
          toggleBtn.textContent = 'Show';
        }
      });

      document.getElementById('btn-clear-gemini-key')?.addEventListener('click', () => {
        VoiceEngine.setApiKey('');
        if (keyInput) keyInput.value = '';
        if (typeof showToast === 'function') {
          showToast('info', 'Key Cleared', 'Gemini API key has been removed.');
        }
        onSavedCallback?.();
        closeKeyModal();
      });

      document.getElementById('btn-save-gemini-key')?.addEventListener('click', () => {
        const val = keyInput?.value?.trim() || '';
        const selModel = document.getElementById('select-shop-gemini-model')?.value || DEFAULT_MODEL;
        VoiceEngine.setApiKey(val);
        VoiceEngine.setModel(selModel);
        if (typeof showToast === 'function') {
          showToast('success', 'Voice AI Configured', 'Google Gemini settings updated successfully.');
        }
        onSavedCallback?.();
        closeKeyModal();
      });
    }
  };

  window.VoiceEngine = VoiceEngine;
})();
