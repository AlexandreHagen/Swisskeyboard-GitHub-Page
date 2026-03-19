/**
 * Audio recording module per spec §4
 * Uses MediaRecorder API + Web Audio API for VU metering and quality checks
 */

const CONSTRAINTS = {
  audio: {
    sampleRate: 48000,
    channelCount: 1,
    echoCancellation: true,
    noiseSuppression: true
  }
};

const MIN_DURATION_MS = 500;
const MAX_DURATION_MS = 30000;
const SILENCE_THRESHOLD = 0.01;
const CLIPPING_THRESHOLD = 0.98; // ~-1dB

export class AudioRecorder {
  constructor() {
    this.stream = null;
    this.mediaRecorder = null;
    this.audioContext = null;
    this.analyser = null;
    this.chunks = [];
    this.startTime = 0;
    this.state = 'IDLE'; // IDLE, RECORDING, PROCESSING, SUCCESS, RETRY, ERROR
    this.onStateChange = null;
    this.onLevelUpdate = null;
    this.silenceTimer = null;
    this.maxTimer = null;
    this.levelInterval = null;
  }

  async requestPermission() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia(CONSTRAINTS);
      // Stop tracks immediately — just testing permission
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
      return true;
    } catch (e) {
      this.setState('ERROR');
      return false;
    }
  }

  async start() {
    try {
      this.chunks = [];
      this.stream = await navigator.mediaDevices.getUserMedia(CONSTRAINTS);

      // Set up analyser for VU meter
      this.audioContext = new AudioContext();
      const source = this.audioContext.createMediaStreamSource(this.stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);

      // Determine supported MIME type
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/wav';

      this.mediaRecorder = new MediaRecorder(this.stream, { mimeType });

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.chunks.push(e.data);
      };

      this.mediaRecorder.onstop = () => this.processRecording();

      this.mediaRecorder.start(100); // Collect data every 100ms
      this.startTime = Date.now();
      this.setState('RECORDING');

      // Start VU meter updates
      this.startLevelMonitoring();

      // Auto-stop after max duration
      this.maxTimer = setTimeout(() => this.stop(), MAX_DURATION_MS);

      // Silence detection
      this.startSilenceDetection();
    } catch (e) {
      console.error('Recording start failed:', e);
      this.setState('ERROR');
    }
  }

  stop() {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }
    this.cleanup();
    this.setState('PROCESSING');
  }

  cleanup() {
    clearTimeout(this.maxTimer);
    clearTimeout(this.silenceTimer);
    clearInterval(this.levelInterval);
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
    }
  }

  startLevelMonitoring() {
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.levelInterval = setInterval(() => {
      this.analyser.getByteTimeDomainData(dataArray);
      let sum = 0;
      let peak = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const v = (dataArray[i] - 128) / 128;
        sum += v * v;
        peak = Math.max(peak, Math.abs(v));
      }
      const rms = Math.sqrt(sum / dataArray.length);
      if (this.onLevelUpdate) {
        this.onLevelUpdate({ rms, peak, bars: Math.min(5, Math.ceil(rms * 30)) });
      }
    }, 50);
  }

  startSilenceDetection() {
    let silentFrames = 0;
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.silenceTimer = setInterval(() => {
      this.analyser.getByteTimeDomainData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const v = (dataArray[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / dataArray.length);
      if (rms < SILENCE_THRESHOLD) {
        silentFrames++;
        // 15s of silence (300 frames at 50ms)
        if (silentFrames > 300) this.stop();
      } else {
        silentFrames = 0;
      }
    }, 50);
  }

  async processRecording() {
    const duration = Date.now() - this.startTime;
    const blob = new Blob(this.chunks, { type: this.mediaRecorder?.mimeType || 'audio/webm' });

    // Quality checks
    const quality = this.analyzeQuality(blob, duration);

    if (duration < MIN_DURATION_MS) {
      this.setState('RETRY');
      this.lastError = 'Z churz — probier nomal!';
      return;
    }

    if (quality.silenceRatio > 0.8) {
      this.setState('RETRY');
      this.lastError = 'Mir hend nüt ghört — probier nomal!';
      return;
    }

    this.lastRecording = {
      blob,
      duration,
      url: URL.createObjectURL(blob),
      quality,
      mimeType: this.mediaRecorder?.mimeType || 'audio/webm'
    };
    this.setState('SUCCESS');
  }

  analyzeQuality(blob, duration) {
    // Client-side quality estimation
    return {
      duration_ms: duration,
      sample_rate: 48000,
      clipped: false, // Would need full analysis
      snr_estimate: null,
      silenceRatio: 0,
      size: blob.size
    };
  }

  getRecording() {
    return this.lastRecording;
  }

  setState(state) {
    this.state = state;
    if (this.onStateChange) this.onStateChange(state);
  }

  destroy() {
    this.cleanup();
    if (this.audioContext) {
      this.audioContext.close();
    }
    if (this.lastRecording?.url) {
      URL.revokeObjectURL(this.lastRecording.url);
    }
  }
}

/**
 * Upload audio to Supabase Storage
 */
export async function uploadAudio(supabase, userId, questionId, blob) {
  const ext = blob.type.includes('webm') ? 'webm' : 'wav';
  const path = `${userId}/${questionId}_${Date.now()}.${ext}`;

  const { data, error } = await supabase.storage
    .from('audio')
    .upload(path, blob, {
      contentType: blob.type,
      upsert: false
    });

  if (error) {
    // Queue for retry in IndexedDB
    await queueFailedUpload(userId, questionId, blob, path);
    return null;
  }

  return path;
}

async function queueFailedUpload(userId, questionId, blob, path) {
  try {
    const db = await openUploadDB();
    const tx = db.transaction('pending', 'readwrite');
    tx.objectStore('pending').put({
      userId,
      questionId,
      path,
      blob,
      timestamp: Date.now()
    });
  } catch (e) {
    console.error('Failed to queue upload:', e);
  }
}

function openUploadDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('quiz-uploads', 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('pending', { keyPath: 'path' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
