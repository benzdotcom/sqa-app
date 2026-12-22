(function (global) {
  'use strict';

  const SQA = (global.SQA = global.SQA || {});
  const STORAGE_KEY = 'sqa_inspection_draft_v1';

  SQA.storage = {
    saveDraft(state) {
      const payload = {
        ...state,
        savedAt: new Date().toISOString()
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        return { ok: true, savedAt: payload.savedAt, photosOmitted: false };
      } catch (err) {
        // Handle localStorage quota exceeded (usually due to multiple high-res photos)
        try {
          const fallbackPayload = {
            ...payload,
            photos: []
          };
          localStorage.setItem(STORAGE_KEY, JSON.stringify(fallbackPayload));
          return { ok: true, savedAt: payload.savedAt, photosOmitted: true };
        } catch (fallbackErr) {
          return { ok: false, error: fallbackErr };
        }
      }
    },

    loadDraft() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;

        const base = SQA.createDefaultState();
        const mergedHeader = {
          ...base.header,
          ...(parsed.header || {})
        };

        if (!Array.isArray(mergedHeader.teamMembers) || mergedHeader.teamMembers.length === 0) {
          mergedHeader.teamMembers = [''];
        }

        const mergedSections = SQA.INSPECTION_ITEMS.map((title, idx) => {
          const existing = Array.isArray(parsed.sections) ? parsed.sections[idx] : null;
          return {
            id: idx + 1,
            title,
            safe: existing && existing.safe !== undefined && existing.safe !== null ? String(existing.safe) : '',
            unsafe: existing && existing.unsafe !== undefined && existing.unsafe !== null ? String(existing.unsafe) : '',
            description: existing && typeof existing.description === 'string' ? existing.description : '',
            immediateCorrection: Boolean(existing && existing.immediateCorrection),
            workProhibitionNotice: Boolean(existing && existing.workProhibitionNotice)
          };
        });

        const mergedPhotos = Array.isArray(parsed.photos)
          ? parsed.photos
              .filter((p) => p && typeof p.dataUrl === 'string' && p.dataUrl.startsWith('data:image/'))
              .map((p) => ({
                id: p.id || `photo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                name: p.name || 'Site Photo',
                caption: typeof p.caption === 'string' ? p.caption : '',
                dataUrl: p.dataUrl,
                width: Number(p.width) || 800,
                height: Number(p.height) || 600
              }))
          : [];

        return {
          referenceId:
            typeof parsed.referenceId === 'string' && parsed.referenceId.trim()
              ? parsed.referenceId
              : base.referenceId,
          header: mergedHeader,
          sections: mergedSections,
          comments: typeof parsed.comments === 'string' ? parsed.comments : '',
          photos: mergedPhotos,
          savedAt: parsed.savedAt || null
        };
      } catch (err) {
        return null;
      }
    },

    clearDraft() {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        // Ignore storage errors
      }
    },

    compressImageFile(file, maxDimension = 1280, quality = 0.8) {
      return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
          reject(new Error('Unsupported file type. Please choose an image.'));
          return;
        }

        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed to read image file.'));
        reader.onload = (e) => {
          const img = new Image();
          img.onerror = () => reject(new Error('Invalid image file.'));
          img.onload = () => {
            let targetWidth = img.naturalWidth || img.width;
            let targetHeight = img.naturalHeight || img.height;

            if (targetWidth > maxDimension || targetHeight > maxDimension) {
              if (targetWidth >= targetHeight) {
                targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
                targetWidth = maxDimension;
              } else {
                targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
                targetHeight = maxDimension;
              }
            }

            const canvas = document.createElement('canvas');
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            const ctx = canvas.getContext('2d');

            // Fill white background so transparent PNGs render cleanly in JPEG & PDF
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, targetWidth, targetHeight);
            ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            resolve({
              id: `photo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              name: file.name || 'Site Photo',
              caption: '',
              dataUrl,
              width: targetWidth,
              height: targetHeight
            });
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    }
  };
})(window);
