/**
 * ===================================================================
 * Bloom&blush - Cloudflare R2 & Media Storage Client
 * Direct S3-Compatible Upload with AWS SigV4 & In-Browser Image Optimization
 * ===================================================================
 */

const R2Storage = (() => {
  const STORAGE_KEY = 'bloom_r2_config';

  // Default / cached configuration pre-configured for blushnbloomm-media
  let config = {
    accountId: '',
    accessKeyId: '',
    secretAccessKey: '',
    bucketName: 'blushnbloomm-media',
    publicDomain: 'https://pub-91be6110e6d34a3bafea471d064d1b49.r2.dev',
    workerUrl: 'https://wandering-union-5507.bhaveshcreatess.workers.dev'
  };

  // Load saved configuration from localStorage with defaults
  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        config = { ...config, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('[R2 Storage] Failed to load config:', e);
    }
    // Ensure active credentials are always populated
    if (!config.accountId) config.accountId = '';
    if (!config.bucketName) config.bucketName = 'blushnbloomm-media';
    if (!config.publicDomain) config.publicDomain = 'https://pub-91be6110e6d34a3bafea471d064d1b49.r2.dev';
    if (!config.workerUrl) config.workerUrl = 'https://wandering-union-5507.bhaveshcreatess.workers.dev';
    if (!config.accessKeyId) config.accessKeyId = '';
    if (!config.secretAccessKey) config.secretAccessKey = '';
    return config;
  }

  function saveConfig(newConfig) {
    config = { ...config, ...newConfig };
    // Trim slashes from public domain
    if (config.publicDomain) {
      config.publicDomain = config.publicDomain.trim().replace(/\/+$/, '');
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    return config;
  }

  function isConfigured() {
    loadConfig();
    if (config.workerUrl && config.workerUrl.trim()) return true;
    return !!(config.accountId && config.accessKeyId && config.secretAccessKey && config.bucketName);
  }

  /**
   * Human-readable file size formatter (e.g. 14.2 MB, 380 KB)
   */
  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  /**
   * Detect whether a File is a video (by MIME type or extension)
   */
  function isVideoFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith('video/')) return true;
    return /\.(mp4|webm|ogg|mov|m4v|avi|mkv|3gp)$/i.test(file.name || '');
  }

  /**
   * Check whether a URL is a YouTube link and extract its 11-char ID
   */
  function extractYouTubeId(url) {
    if (!url || typeof url !== 'string') return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/i);
    return match ? match[1] : null;
  }

  /**
   * Automatically compress and optimize images before upload
   * Reduces 5-10MB mobile camera photos to ~150-350KB WebP
   */
  async function optimizeImage(file, maxDimension = 1400, quality = 0.82) {
    if (!file || !file.type || !file.type.startsWith('image/') || file.type === 'image/svg+xml') {
      return file;
    }

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob((blob) => {
            if (blob) {
              const cleanName = (file.name || 'image').replace(/\.[^/.]+$/, '') + '.webp';
              resolve(new File([blob], cleanName, { type: 'image/webp' }));
            } else {
              resolve(file);
            }
          }, 'image/webp', quality);
        };
        img.onerror = () => resolve(file);
        img.src = e.target.result;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  }

  /**
   * Compute scaled even dimensions so video fits crisp mobile/web bounds
   * Portrait 9:16 -> 540x960, Landscape 16:9 -> 960x540, Square -> 540x540
   */
  function computeTargetVideoSize(srcW, srcH, maxShortSide = 540, maxLongSide = 960) {
    if (!srcW || !srcH) return { width: 540, height: 960 };
    let scale = 1;
    const isPortrait = srcH >= srcW;
    const shortSide = isPortrait ? srcW : srcH;
    const longSide = isPortrait ? srcH : srcW;

    if (shortSide > maxShortSide) {
      scale = Math.min(scale, maxShortSide / shortSide);
    }
    if (longSide * scale > maxLongSide) {
      scale = Math.min(scale, maxLongSide / longSide);
    }

    // Align to even pixel dimensions for H.264 / VP9 encoders
    const width = Math.max(2, Math.round((srcW * scale) / 2) * 2);
    const height = Math.max(2, Math.round((srcH * scale) / 2) * 2);
    return { width, height };
  }

  /**
   * Pick the best supported MediaRecorder MIME type & file extension
   * Prefers MP4 (H.264/AAC) for universal Safari/iOS/Android/Chrome playback,
   * falling back to VP9/VP8 WebM when MP4 recording isn't supported.
   */
  function pickSupportedVideoMime() {
    if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
      return null;
    }
    const candidates = [
      { mime: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
      { mime: 'video/mp4;codecs=avc1.4D401E,mp4a.40.2', ext: 'mp4' },
      { mime: 'video/mp4', ext: 'mp4' },
      { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
      { mime: 'video/webm;codecs=vp9', ext: 'webm' },
      { mime: 'video/webm;codecs=vp8', ext: 'webm' },
      { mime: 'video/webm', ext: 'webm' }
    ];
    for (const c of candidates) {
      try {
        if (MediaRecorder.isTypeSupported(c.mime)) return c;
      } catch (_) {}
    }
    return null;
  }

  /**
   * Extract a compressed WebP poster thumbnail from a local video File
   */
  function extractVideoThumbnail(file, maxDimension = 960, quality = 0.8) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      let settled = false;

      const finish = (result) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        try {
          video.pause();
          video.removeAttribute('src');
          video.load();
        } catch (_) {}
        URL.revokeObjectURL(url);
        resolve(result);
      };

      const timeoutId = setTimeout(() => finish(null), 10000);

      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = url;

      video.addEventListener('error', () => finish(null), { once: true });

      video.addEventListener('loadeddata', () => {
        const targetTime = (isFinite(video.duration) && video.duration > 0.2)
          ? Math.min(0.6, video.duration * 0.2)
          : 0;

        const drawFrame = () => {
          try {
            const { width, height } = computeTargetVideoSize(
              video.videoWidth || 720,
              video.videoHeight || 1280,
              Math.min(maxDimension, 720),
              maxDimension
            );
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0, width, height);

            canvas.toBlob((blob) => {
              if (blob) {
                const baseName = (file.name || 'video').replace(/\.[^/.]+$/, '');
                finish(new File([blob], `${baseName}_poster.webp`, { type: 'image/webp' }));
              } else {
                finish(null);
              }
            }, 'image/webp', quality);
          } catch (_) {
            finish(null);
          }
        };

        if (targetTime > 0) {
          video.addEventListener('seeked', drawFrame, { once: true });
          try {
            video.currentTime = targetTime;
          } catch (_) {
            drawFrame();
          }
        } else {
          drawFrame();
        }
      }, { once: true });
    });
  }

  /**
   * Client-side video compression using Canvas + AudioContext + MediaRecorder.
   * Dramatically shrinks mobile camera videos (e.g. 20MB -> 1-2.5MB) with zero backend dependency.
   */
  async function compressVideo(file, options = {}, progressCallback = null) {
    const maxShortSide = options.maxShortSide || 540;
    const maxLongSide = options.maxLongSide || 960;
    const fps = options.fps || 24;
    const videoBitsPerSecond = options.videoBitsPerSecond || 650000; // ~650 kbps (~4.9 MB/min)
    const audioBitsPerSecond = options.audioBitsPerSecond || 64000;  // ~64 kbps
    const skipIfBelowBytes = options.skipIfBelowBytes || (1.5 * 1024 * 1024);

    const originalSize = file.size || 0;
    const isAlreadyWebSafe = /\.(mp4|webm)$/i.test(file.name || '') || file.type === 'video/mp4' || file.type === 'video/webm';

    const format = pickSupportedVideoMime();
    if (!format || typeof HTMLCanvasElement === 'undefined' || !HTMLCanvasElement.prototype.captureStream) {
      if (progressCallback) progressCallback(100, 'Browser compression unavailable — uploading original video...');
      return {
        file,
        originalSize,
        compressedSize: originalSize,
        savingsPercent: 0,
        compressed: false,
        duration: 0,
        width: 0,
        height: 0,
        mimeType: file.type || 'video/mp4'
      };
    }

    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.playsInline = true;
      video.preload = 'auto';
      video.crossOrigin = 'anonymous';
      // Keep video visually hidden inside DOM so browsers don't throttle rAF/decoding heavily
      video.style.position = 'fixed';
      video.style.left = '-9999px';
      video.style.top = '-9999px';
      video.style.width = '2px';
      video.style.height = '2px';
      video.style.opacity = '0.001';
      video.style.pointerEvents = 'none';
      document.body.appendChild(video);

      let audioCtx = null;
      let recorder = null;
      let rafId = null;
      let drawIntervalId = null;
      let progressTimer = null;
      let stallTimeout = null;
      let settled = false;
      let recordedChunks = [];

      const cleanup = () => {
        if (rafId) cancelAnimationFrame(rafId);
        if (drawIntervalId) clearInterval(drawIntervalId);
        if (progressTimer) clearInterval(progressTimer);
        if (stallTimeout) clearTimeout(stallTimeout);
        try {
          if (video) {
            video.pause();
            video.removeAttribute('src');
            video.load();
            if (video.parentNode) video.parentNode.removeChild(video);
          }
        } catch (_) {}
        try {
          if (audioCtx && audioCtx.state !== 'closed') {
            audioCtx.close().catch(() => {});
          }
        } catch (_) {}
        URL.revokeObjectURL(objectUrl);
      };

      const finish = (result) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      };

      const fallbackOriginal = (duration = 0, width = 0, height = 0) => {
        finish({
          file,
          originalSize,
          compressedSize: originalSize,
          savingsPercent: 0,
          compressed: false,
          duration,
          width,
          height,
          mimeType: file.type || 'video/mp4'
        });
      };

      video.addEventListener('error', () => {
        console.warn('[Video Compress] Unable to decode video in browser, using original.');
        fallbackOriginal();
      }, { once: true });

      video.addEventListener('loadedmetadata', async () => {
        const duration = isFinite(video.duration) ? video.duration : 0;
        const srcW = video.videoWidth || 720;
        const srcH = video.videoHeight || 1280;
        const estimatedBitrate = duration > 0 ? (originalSize * 8) / duration : Infinity;

        // Skip re-encoding if file is already tiny and web-friendly
        if (isAlreadyWebSafe && originalSize <= skipIfBelowBytes && estimatedBitrate <= 900000) {
          if (progressCallback) progressCallback(100, `Already optimized (${formatBytes(originalSize)})`);
          return finish({
            file,
            originalSize,
            compressedSize: originalSize,
            savingsPercent: 0,
            compressed: false,
            duration,
            width: srcW,
            height: srcH,
            mimeType: file.type || 'video/mp4'
          });
        }

        const { width, height } = computeTargetVideoSize(srcW, srcH, maxShortSide, maxLongSide);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { alpha: false });

        // Capture video track from canvas at target FPS
        const canvasStream = canvas.captureStream(fps);
        const combinedTracks = [...canvasStream.getVideoTracks()];

        // Route audio quietly through Web Audio API (no speaker output) to preserve video sound
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            audioCtx = new AudioCtx();
            const source = audioCtx.createMediaElementSource(video);
            const dest = audioCtx.createMediaStreamDestination();
            source.connect(dest);
            const audioTracks = dest.stream.getAudioTracks();
            if (audioTracks.length > 0) {
              combinedTracks.push(audioTracks[0]);
            }
            if (audioCtx.state === 'suspended') {
              await audioCtx.resume().catch(() => {});
            }
          }
          video.muted = false;
          video.volume = 1;
        } catch (audioErr) {
          console.info('[Video Compress] Audio routing unavailable, compressing silently:', audioErr.message);
          video.muted = true;
        }

        const combinedStream = new MediaStream(combinedTracks);

        // Adaptive bitrate: cap even tighter for long videos (>45s) so storage stays very small
        let targetVideoBps = videoBitsPerSecond;
        if (duration > 45) {
          targetVideoBps = Math.min(videoBitsPerSecond, 480000);
        } else if (duration > 25) {
          targetVideoBps = Math.min(videoBitsPerSecond, 560000);
        }

        const recOptions = {
          mimeType: format.mime,
          videoBitsPerSecond: targetVideoBps
        };
        if (combinedTracks.some(t => t.kind === 'audio')) {
          recOptions.audioBitsPerSecond = audioBitsPerSecond;
        }

        try {
          recorder = new MediaRecorder(combinedStream, recOptions);
        } catch (recErr) {
          try {
            recorder = new MediaRecorder(canvasStream, { videoBitsPerSecond: targetVideoBps });
          } catch (_) {
            console.warn('[Video Compress] MediaRecorder init failed:', recErr.message);
            return fallbackOriginal(duration, srcW, srcH);
          }
        }

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            recordedChunks.push(ev.data);
          }
        };

        recorder.onstop = () => {
          if (recordedChunks.length === 0) {
            return fallbackOriginal(duration, srcW, srcH);
          }
          const finalMime = (recorder.mimeType || format.mime).split(';')[0];
          const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
          const blob = new Blob(recordedChunks, { type: finalMime });

          if (blob.size === 0 || (isAlreadyWebSafe && blob.size >= originalSize)) {
            if (progressCallback) progressCallback(100, `Kept compact original (${formatBytes(originalSize)})`);
            return fallbackOriginal(duration, srcW, srcH);
          }

          const baseName = (file.name || 'video').replace(/\.[^/.]+$/, '');
          const compressedFile = new File([blob], `${baseName}_compressed.${ext}`, { type: finalMime });
          const savings = originalSize > 0 ? Math.max(0, Math.round((1 - blob.size / originalSize) * 100)) : 0;

          if (progressCallback) {
            progressCallback(100, `Compressed ${formatBytes(originalSize)} → ${formatBytes(blob.size)} (${savings}% smaller)`);
          }

          finish({
            file: compressedFile,
            originalSize,
            compressedSize: blob.size,
            savingsPercent: savings,
            compressed: true,
            duration,
            width,
            height,
            mimeType: finalMime
          });
        };

        recorder.onerror = () => fallbackOriginal(duration, srcW, srcH);

        // Draw frames consistently even if tab rAF slows down
        const drawFrame = () => {
          if (settled || video.ended) return;
          try {
            ctx.drawImage(video, 0, 0, width, height);
          } catch (_) {}
        };

        const frameIntervalMs = Math.max(16, Math.round(1000 / fps));
        const pump = () => {
          if (settled || video.ended) return;
          drawFrame();
          rafId = requestAnimationFrame(pump);
        };

        // Safety timeout: duration * 2 + 20s (max 4 minutes)
        const maxWaitMs = Math.min(240000, Math.max(25000, (duration || 30) * 2000 + 20000));
        stallTimeout = setTimeout(() => {
          try {
            if (recorder && recorder.state === 'recording') recorder.stop();
            else fallbackOriginal(duration, srcW, srcH);
          } catch (_) {
            fallbackOriginal(duration, srcW, srcH);
          }
        }, maxWaitMs);

        video.addEventListener('ended', () => {
          drawFrame();
          setTimeout(() => {
            try {
              if (recorder && recorder.state === 'recording') recorder.stop();
            } catch (_) {
              fallbackOriginal(duration, srcW, srcH);
            }
          }, 120);
        }, { once: true });

        progressTimer = setInterval(() => {
          if (settled || !progressCallback || !duration) return;
          const pct = Math.min(96, Math.round((video.currentTime / duration) * 100));
          progressCallback(pct, `Compressing video (${Math.round(video.currentTime)}s / ${Math.round(duration)}s)...`);
        }, 250);

        try {
          if (progressCallback) progressCallback(1, 'Starting smart video compression...');
          video.currentTime = 0;
          drawFrame();
          recorder.start(250);
          const playResult = video.play();
          if (playResult && typeof playResult.catch === 'function') {
            await playResult;
          }
          drawIntervalId = setInterval(drawFrame, frameIntervalMs);
          pump();
        } catch (playErr) {
          console.warn('[Video Compress] Playback failed (trying muted fallback):', playErr.message);
          try {
            video.muted = true;
            await video.play();
            drawIntervalId = setInterval(drawFrame, frameIntervalMs);
            pump();
          } catch (_) {
            fallbackOriginal(duration, srcW, srcH);
          }
        }
      }, { once: true });

      video.src = objectUrl;
    });
  }

  /**
   * Lightweight AWS SigV4 implementation using browser crypto.subtle
   */
  async function sha256(data) {
    const buffer = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    const hash = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async function hmacSha256(key, data) {
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      typeof key === 'string' ? new TextEncoder().encode(key) : key,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    return await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(data));
  }

  async function getSignatureKey(key, dateStamp, regionName, serviceName) {
    const kDate = await hmacSha256('AWS4' + key, dateStamp);
    const kRegion = await hmacSha256(kDate, regionName);
    const kService = await hmacSha256(kRegion, serviceName);
    return await hmacSha256(kService, 'aws4_request');
  }

  /**
   * Low-level upload of an already-optimized File to Cloudflare R2 / Firebase Storage.
   * For videos, never falls back to base64 DataURL (Firestore 1 MiB / localStorage limits).
   */
  async function uploadRawFile(file, folder = 'creations', progressCallback = null, options = {}) {
    loadConfig();
    const isVid = options.isVideo || isVideoFile(file);
    const timestamp = Date.now();
    const cleanFileName = (file.name || (isVid ? 'video.mp4' : 'image.webp')).replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectKey = `${folder}/${timestamp}_${cleanFileName}`;

    if (progressCallback) progressCallback(15, 'Preparing upload...');

    let workerError = null;
    // Option A: Cloudflare Worker proxy
    if (config.workerUrl) {
      try {
        if (progressCallback) progressCallback(45, isVid ? 'Uploading compressed video to Cloudflare R2...' : 'Uploading to Cloudflare R2 Worker...');
        const formData = new FormData();
        formData.append('file', file);
        formData.append('key', objectKey);

        const res = await fetch(config.workerUrl, {
          method: 'POST',
          body: formData
        });
        if (!res.ok) {
          const errDetail = await res.text().catch(() => '');
          throw new Error(`Worker upload failed (${res.status}): ${errDetail || res.statusText}`);
        }
        const data = await res.json();
        if (progressCallback) progressCallback(100, 'Upload complete!');
        return data.url || `${config.publicDomain}/${objectKey}`;
      } catch (wErr) {
        workerError = wErr;
        console.warn('[R2 Storage] Worker upload failed:', wErr.message);
        if (progressCallback) progressCallback(50, 'Trying backup cloud storage...');
      }
    }

    // Option B: Direct S3 API to Cloudflare R2 via SigV4
    if (config.accountId && config.accessKeyId && config.secretAccessKey && config.bucketName) {
      try {
        if (progressCallback) progressCallback(40, 'Signing R2 payload...');

        const host = `${config.accountId}.r2.cloudflarestorage.com`;
        const url = `https://${host}/${config.bucketName}/${objectKey}`;
        const method = 'PUT';
        const region = 'auto';
        const service = 's3';

        const now = new Date();
        const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
        const dateStamp = amzDate.slice(0, 8);

        const fileBuffer = await file.arrayBuffer();
        const payloadHash = await sha256(fileBuffer);

        const canonicalUri = `/${config.bucketName}/${encodeURI(objectKey)}`;
        const canonicalHeaders = `host:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
        const signedHeaders = 'host;x-amz-content-sha256;x-amz-date';

        const canonicalRequest = `${method}\n${canonicalUri}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
        const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
        const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credentialScope}\n${await sha256(canonicalRequest)}`;

        const signingKey = await getSignatureKey(config.secretAccessKey, dateStamp, region, service);
        const signatureBytes = await hmacSha256(signingKey, stringToSign);
        const signature = Array.from(new Uint8Array(signatureBytes)).map(b => b.toString(16).padStart(2, '0')).join('');

        const authHeader = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

        if (progressCallback) progressCallback(70, 'Transmitting to Cloudflare R2...');

        const response = await fetch(url, {
          method: 'PUT',
          headers: {
            'x-amz-date': amzDate,
            'x-amz-content-sha256': payloadHash,
            'Authorization': authHeader,
            'Content-Type': file.type || 'application/octet-stream'
          },
          body: fileBuffer
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Cloudflare R2 returned ${response.status}: ${errText || response.statusText}`);
        }

        if (progressCallback) progressCallback(100, 'Uploaded successfully to Cloudflare R2!');
        return config.publicDomain ? `${config.publicDomain}/${objectKey}` : url;
      } catch (r2Err) {
        console.warn('[R2 Storage] Direct R2 upload failed, attempting Firebase Storage fallback:', r2Err.message);
        if (progressCallback) progressCallback(55, 'Routing via Firebase Cloud Storage fallback...');
      }
    }

    // Option C: Fallback to Firebase Storage if available
    if (typeof firebase !== 'undefined' && firebase.storage) {
      try {
        if (progressCallback) progressCallback(60, isVid ? 'Uploading video to Firebase Storage...' : 'Uploading to Firebase Cloud Storage...');
        const storageRef = firebase.storage().ref(`uploads/${objectKey}`);
        const uploadTask = await storageRef.put(file);
        const downloadUrl = await uploadTask.ref.getDownloadURL();
        if (progressCallback) progressCallback(100, 'Upload complete!');
        return downloadUrl;
      } catch (fbErr) {
        console.warn('[R2 Storage] Firebase Storage fallback failed:', fbErr.message);
        if (isVid) {
          throw new Error(workerError ? `${workerError.message} | Firebase fallback: ${fbErr.message}` : fbErr.message);
        }
      }
    }

    // Videos must never be stored as base64 DataURLs in Firestore or localStorage
    if (isVid) {
      throw new Error(
        workerError
          ? `Cloud video upload failed (${workerError.message}). Please try a smaller clip or paste a direct MP4/YouTube URL.`
          : 'No cloud storage backend accepted the video. Please use a direct MP4 or YouTube URL.'
      );
    }

    // Option D (Images only): Fallback to compressed base64 data URI for instant offline preview
    if (progressCallback) progressCallback(75, 'Processing local preview...');
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (progressCallback) progressCallback(100, 'Ready');
        resolve(e.target.result);
      };
      reader.readAsDataURL(file);
    });
  }

  /**
   * Compress and upload a video AND automatically generate/upload a WebP poster frame
   */
  async function uploadVideoWithPoster(file, folder = 'creations', progressCallback = null) {
    loadConfig();
    if (!isVideoFile(file)) {
      throw new Error('Selected file is not a supported video format.');
    }

    // Step 1: Compress video in-browser (0% -> 58%)
    const compResult = await compressVideo(file, {}, (pct, msg) => {
      if (progressCallback) {
        progressCallback(Math.round(pct * 0.58), msg);
      }
    });

    // Step 2: Extract lightweight WebP poster frame (58% -> 65%)
    if (progressCallback) progressCallback(60, 'Generating lightweight video poster...');
    const posterFile = await extractVideoThumbnail(compResult.file || file, 960, 0.8);

    // Step 3: Upload compressed video (65% -> 92%)
    const videoUrl = await uploadRawFile(
      compResult.file,
      folder,
      (pct, msg) => {
        if (progressCallback) {
          progressCallback(65 + Math.round(pct * 0.27), msg);
        }
      },
      { isVideo: true }
    );

    // Step 4: Upload poster image (92% -> 100%, non-fatal if it fails)
    let posterUrl = '';
    if (posterFile) {
      try {
        if (progressCallback) progressCallback(94, 'Uploading video poster thumbnail...');
        posterUrl = await uploadRawFile(posterFile, `${folder}/posters`, null, { isVideo: false });
      } catch (pErr) {
        console.warn('[R2 Storage] Poster upload skipped:', pErr.message);
      }
    }

    if (progressCallback) {
      const saveMsg = compResult.compressed
        ? `Ready! Saved ${compResult.savingsPercent}% (${formatBytes(compResult.originalSize)} → ${formatBytes(compResult.compressedSize)})`
        : `Uploaded (${formatBytes(compResult.compressedSize)})`;
      progressCallback(100, saveMsg);
    }

    return {
      videoUrl,
      posterUrl,
      originalSize: compResult.originalSize,
      compressedSize: compResult.compressedSize,
      savingsPercent: compResult.savingsPercent,
      compressed: compResult.compressed,
      duration: compResult.duration,
      width: compResult.width,
      height: compResult.height,
      mimeType: compResult.mimeType
    };
  }

  /**
   * Upload file to Cloudflare R2 (auto-compresses both images and videos)
   */
  async function uploadFile(file, folder = 'creations', progressCallback = null) {
    loadConfig();

    if (isVideoFile(file)) {
      const res = await uploadVideoWithPoster(file, folder, progressCallback);
      return res.videoUrl;
    }

    const optimized = await optimizeImage(file, 1400, 0.82);
    return uploadRawFile(optimized, folder, progressCallback, { isVideo: false });
  }

  /**
   * Test Cloudflare R2 connection by uploading a tiny 1-byte probe
   */
  async function testConnection() {
    loadConfig();
    const probe = new Blob(['probe'], { type: 'text/plain' });
    const probeFile = new File([probe], 'probe.txt', { type: 'text/plain' });
    try {
      const testUrl = await uploadRawFile(probeFile, '_system', null, { isVideo: false });
      return { success: true, url: testUrl };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }

  // Initialize on script load
  loadConfig();

  return {
    loadConfig,
    getConfig: loadConfig,
    saveConfig,
    isConfigured,
    isVideoFile,
    formatBytes,
    extractYouTubeId,
    optimizeImage,
    extractVideoThumbnail,
    compressVideo,
    uploadRawFile,
    uploadVideoWithPoster,
    uploadFile,
    testConnection
  };
})();

// Attach to window for global access
if (typeof window !== 'undefined') {
  window.R2Storage = R2Storage;
}
