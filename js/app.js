(function (global) {
  'use strict';

  const SQA = (global.SQA = global.SQA || {});

  let state = SQA.createDefaultState();
  let activeTab = 'header';
  let activeFilter = 'all';
  let autoSaveTimer = null;
  let deferredInstallPrompt = null;
  let quotaWarnedOnce = false;

  // Cached DOM references
  const dom = {};

  function cacheDom() {
    dom.headerRefDisplay = document.getElementById('headerRefDisplay');
    dom.draftStatusText = document.getElementById('draftStatusText');
    dom.networkStatusPill = document.getElementById('networkStatusPill');
    dom.installPwaBtn = document.getElementById('installPwaBtn');

    // Global action buttons
    dom.saveDraftBtn = document.getElementById('saveDraftBtn');
    dom.previewReportBtn = document.getElementById('previewReportBtn');
    dom.exportPdfBtn = document.getElementById('exportPdfBtn');
    dom.shareWhatsAppBtn = document.getElementById('shareWhatsAppBtn');
    dom.resetFormBtn = document.getElementById('resetFormBtn');

    // Tabs
    dom.tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
    dom.tabPanels = {
      header: document.getElementById('panelHeader'),
      sections: document.getElementById('panelSections'),
      summary: document.getElementById('panelSummary'),
      comments: document.getElementById('panelComments')
    };
    dom.headerMissingDot = document.getElementById('headerMissingDot');
    dom.tabSectionsCount = document.getElementById('tabSectionsCount');
    dom.tabScoreBadge = document.getElementById('tabScoreBadge');
    dom.tabPhotoCount = document.getElementById('tabPhotoCount');

    // Tab 1: Header fields
    dom.referenceId = document.getElementById('referenceId');
    dom.regenerateRefBtn = document.getElementById('regenerateRefBtn');
    dom.inspectionDate = document.getElementById('inspectionDate');
    dom.openCalendarBtn = document.getElementById('openCalendarBtn');
    dom.inspectionTime = document.getElementById('inspectionTime');
    dom.syncTimeNowBtn = document.getElementById('syncTimeNowBtn');
    dom.division = document.getElementById('division');
    dom.department = document.getElementById('department');
    dom.unitTeamName = document.getElementById('unitTeamName');
    dom.workScope = document.getElementById('workScope');
    dom.workLocation = document.getElementById('workLocation');
    dom.teamMembersList = document.getElementById('teamMembersList');
    dom.addTeamMemberBtn = document.getElementById('addTeamMemberBtn');

    // Tab 2: Sections
    dom.sectionsContainer = document.getElementById('sectionsContainer');
    dom.sectionsEmptyFilter = document.getElementById('sectionsEmptyFilter');
    dom.filterPills = Array.from(document.querySelectorAll('.filter-pill'));
    dom.clearFilterBtn = document.getElementById('clearFilterBtn');
    dom.fillEmptyNaBtn = document.getElementById('fillEmptyNaBtn');

    // Tab 3: Summary
    dom.summaryTotalSafe = document.getElementById('summaryTotalSafe');
    dom.summaryTotalUnsafe = document.getElementById('summaryTotalUnsafe');
    dom.summaryScoreValue = document.getElementById('summaryScoreValue');
    dom.summaryScoreBadge = document.getElementById('summaryScoreBadge');
    dom.summaryScoreCard = document.getElementById('summaryScoreCard');
    dom.ratioTotalObservations = document.getElementById('ratioTotalObservations');
    dom.progressSafeBar = document.getElementById('progressSafeBar');
    dom.progressUnsafeBar = document.getElementById('progressUnsafeBar');
    dom.statItemsAssessed = document.getElementById('statItemsAssessed');
    dom.statImmediateCount = document.getElementById('statImmediateCount');
    dom.statProhibitionCount = document.getElementById('statProhibitionCount');
    dom.statPhotoCount = document.getElementById('statPhotoCount');
    dom.readinessSubtitle = document.getElementById('readinessSubtitle');
    dom.readinessList = document.getElementById('readinessList');
    dom.fixMissingHeaderBtn = document.getElementById('fixMissingHeaderBtn');
    dom.summaryTableBody = document.getElementById('summaryTableBody');
    dom.tableTotalSafe = document.getElementById('tableTotalSafe');
    dom.tableTotalUnsafe = document.getElementById('tableTotalUnsafe');
    dom.tableTotalIC = document.getElementById('tableTotalIC');
    dom.tableTotalWPN = document.getElementById('tableTotalWPN');
    dom.tableScoreFoot = document.getElementById('tableScoreFoot');

    // Tab 4: Comments & Attachments
    dom.generalComments = document.getElementById('generalComments');
    dom.commentsCharCount = document.getElementById('commentsCharCount');
    dom.photoDropZone = document.getElementById('photoDropZone');
    dom.photoFileInput = document.getElementById('photoFileInput');
    dom.photoCameraInput = document.getElementById('photoCameraInput');
    dom.photoPreviewGrid = document.getElementById('photoPreviewGrid');
    dom.photoCounterLabel = document.getElementById('photoCounterLabel');
    dom.footerPreviewBtn = document.getElementById('footerPreviewBtn');
    dom.footerExportBtn = document.getElementById('footerExportBtn');
    dom.footerWhatsAppBtn = document.getElementById('footerWhatsAppBtn');

    // Sticky Bottom Bar
    dom.stickySafe = document.getElementById('stickySafe');
    dom.stickyUnsafe = document.getElementById('stickyUnsafe');
    dom.stickyScoreBadge = document.getElementById('stickyScoreBadge');
    dom.stickySaveBtn = document.getElementById('stickySaveBtn');
    dom.stickyPreviewBtn = document.getElementById('stickyPreviewBtn');
    dom.stickyExportBtn = document.getElementById('stickyExportBtn');
    dom.stickyWhatsAppBtn = document.getElementById('stickyWhatsAppBtn');

    // Modals
    dom.previewModal = document.getElementById('previewModal');
    dom.previewFilenameHint = document.getElementById('previewFilenameHint');
    dom.previewWarningBanner = document.getElementById('previewWarningBanner');
    dom.previewReportSheet = document.getElementById('previewReportSheet');
    dom.previewWhatsAppBtn = document.getElementById('previewWhatsAppBtn');
    dom.previewExportPdfBtn = document.getElementById('previewExportPdfBtn');
    dom.closePreviewModalBtn = document.getElementById('closePreviewModalBtn');

    dom.resetModal = document.getElementById('resetModal');
    dom.closeResetModalBtn = document.getElementById('closeResetModalBtn');
    dom.cancelResetBtn = document.getElementById('cancelResetBtn');
    dom.confirmResetBtn = document.getElementById('confirmResetBtn');

    dom.lightboxModal = document.getElementById('lightboxModal');
    dom.lightboxImage = document.getElementById('lightboxImage');
    dom.lightboxCaption = document.getElementById('lightboxCaption');
    dom.closeLightboxBtn = document.getElementById('closeLightboxBtn');

    dom.toastContainer = document.getElementById('toastContainer');
  }

  /* ========================================================================
     Toast Notifications
     ======================================================================== */
  function showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }

  /* ========================================================================
     Auto-Save & Draft Persistence
     ======================================================================== */
  function formatSavedTime(isoString) {
    if (!isoString) return 'Auto-save ready';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'Draft saved';
    return `Draft saved at ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }

  function persistDraft(manual = false) {
    const result = SQA.storage.saveDraft(state);
    if (result.ok) {
      state.savedAt = result.savedAt;
      dom.draftStatusText.textContent = formatSavedTime(result.savedAt);
      if (result.photosOmitted) {
        if (manual || !quotaWarnedOnce) {
          quotaWarnedOnce = true;
          showToast(
            'Form fields saved, but photos exceed browser storage limit. Photos remain ready for PDF export.',
            'warning',
            4800
          );
        }
      } else if (manual) {
        showToast('Inspection saved as draft.', 'success');
      }
    } else if (manual) {
      showToast('Unable to save draft to browser storage.', 'error');
    }
  }

  function scheduleAutoSave() {
    dom.draftStatusText.textContent = 'Saving...';
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
      persistDraft(false);
    }, 450);
  }

  /* ========================================================================
     Tab Navigation
     ======================================================================== */
  function switchTab(tabName) {
    if (!dom.tabPanels[tabName]) return;
    activeTab = tabName;

    dom.tabBtns.forEach((btn) => {
      const isTarget = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-selected', String(isTarget));
    });

    Object.entries(dom.tabPanels).forEach(([key, panel]) => {
      panel.classList.toggle('active', key === tabName);
    });

    if (tabName === 'summary') {
      updateSummaryAndLiveBars();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     Tab 1: Header Rendering & Team Members
     ======================================================================== */
  function syncHeaderInputsFromState() {
    dom.referenceId.value = state.referenceId || '';
    dom.headerRefDisplay.textContent = state.referenceId || 'SQA-UNSET';
    dom.inspectionDate.value = state.header.date || '';
    dom.inspectionTime.value = state.header.time || '';
    dom.division.value = state.header.division || '';
    dom.department.value = state.header.department || '';
    dom.unitTeamName.value = state.header.unitTeamName || '';
    dom.workScope.value = state.header.workScope || '';
    dom.workLocation.value = state.header.workLocation || '';
    renderTeamMembers();
  }

  function renderTeamMembers() {
    const members = state.header.teamMembers;
    if (!Array.isArray(members) || members.length === 0) {
      state.header.teamMembers = [''];
    }

    dom.teamMembersList.innerHTML = state.header.teamMembers
      .map(
        (member, idx) => `
      <div class="team-row" data-member-index="${idx}">
        <span class="team-index">${idx + 1}</span>
        <input
          type="text"
          class="team-member-input"
          data-member-index="${idx}"
          value="${SQA.escapeHtml(member)}"
          placeholder="Name"
          aria-label="Team member ${idx + 1}"
          autocomplete="off"
        />
        <button
          type="button"
          class="btn-remove-member"
          data-remove-member="${idx}"
          title="Remove team member"
          aria-label="Remove team member ${idx + 1}"
        >&times;</button>
      </div>`
      )
      .join('');
  }

  /* ========================================================================
     Tab 2: 16 Inspection Cards Rendering & Filtering
     ======================================================================== */
  function renderSectionCards() {
    const html = state.sections
      .map((item, idx) => {
        const numPadded = String(item.id).padStart(2, '0');
        const safeNum = SQA.toNonNegInt(item.safe);
        const unsafeNum = SQA.toNonNegInt(item.unsafe);
        const cardStateClass =
          unsafeNum > 0 ? 'has-unsafe' : safeNum > 0 ? 'all-safe' : '';

        return `
        <article class="item-card ${cardStateClass}" data-item-index="${idx}" id="sectionCard_${item.id}">
          <div class="item-card-header">
            <span class="item-number">${numPadded}</span>
            <h3 class="item-title">${SQA.escapeHtml(item.title)}</h3>
          </div>

          <div class="behaviours-row">
            <div class="counter-group">
              <label class="counter-label counter-label-safe" for="safe_${item.id}">Safe Behaviour</label>
              <div class="stepper-control stepper-safe">
                <button type="button" class="stepper-btn" data-step-field="safe" data-step-delta="-1" data-item-index="${idx}" aria-label="Decrease Safe Behaviour for item ${item.id}">&minus;</button>
                <input
                  type="number"
                  id="safe_${item.id}"
                  class="stepper-input"
                  data-field="safe"
                  data-item-index="${idx}"
                  min="0"
                  step="1"
                  inputmode="numeric"
                  placeholder="0"
                  value="${SQA.escapeHtml(item.safe)}"
                />
                <button type="button" class="stepper-btn" data-step-field="safe" data-step-delta="1" data-item-index="${idx}" aria-label="Increase Safe Behaviour for item ${item.id}">+</button>
              </div>
            </div>

            <div class="counter-group">
              <label class="counter-label counter-label-unsafe" for="unsafe_${item.id}">Unsafe Behaviour</label>
              <div class="stepper-control stepper-unsafe">
                <button type="button" class="stepper-btn" data-step-field="unsafe" data-step-delta="-1" data-item-index="${idx}" aria-label="Decrease Unsafe Behaviour for item ${item.id}">&minus;</button>
                <input
                  type="number"
                  id="unsafe_${item.id}"
                  class="stepper-input"
                  data-field="unsafe"
                  data-item-index="${idx}"
                  min="0"
                  step="1"
                  inputmode="numeric"
                  placeholder="0"
                  value="${SQA.escapeHtml(item.unsafe)}"
                />
                <button type="button" class="stepper-btn" data-step-field="unsafe" data-step-delta="1" data-item-index="${idx}" aria-label="Increase Unsafe Behaviour for item ${item.id}">+</button>
              </div>
            </div>
          </div>

          <div class="flags-row">
            <label class="checkbox-pill ${item.immediateCorrection ? 'checked-ic' : ''}">
              <input
                type="checkbox"
                data-field="immediateCorrection"
                data-item-index="${idx}"
                ${item.immediateCorrection ? 'checked' : ''}
              />
              <span>Immediate Correction</span>
            </label>

            <label class="checkbox-pill ${item.workProhibitionNotice ? 'checked-wpn' : ''}">
              <input
                type="checkbox"
                data-field="workProhibitionNotice"
                data-item-index="${idx}"
                ${item.workProhibitionNotice ? 'checked' : ''}
              />
              <span>Work Prohibition Notice</span>
            </label>
          </div>

          <div class="form-field">
            <div class="desc-header">
              <label for="desc_${item.id}">Description</label>
              <button type="button" class="btn-na" data-fill-na="${idx}" title="Quick-fill N/A">N/A</button>
            </div>
            <textarea
              id="desc_${item.id}"
              class="item-desc-textarea"
              data-field="description"
              data-item-index="${idx}"
              placeholder="Enter Description"
              rows="2"
            >${SQA.escapeHtml(item.description)}</textarea>
          </div>
        </article>`;
      })
      .join('');

    dom.sectionsContainer.innerHTML = html;
    applySectionFilter();
  }

  function updateSectionCardVisualState(idx) {
    const item = state.sections[idx];
    const card = dom.sectionsContainer.querySelector(`.item-card[data-item-index="${idx}"]`);
    if (!card || !item) return;

    const safeNum = SQA.toNonNegInt(item.safe);
    const unsafeNum = SQA.toNonNegInt(item.unsafe);
    card.classList.toggle('has-unsafe', unsafeNum > 0);
    card.classList.toggle('all-safe', unsafeNum === 0 && safeNum > 0);

    const icCheck = card.querySelector('input[data-field="immediateCorrection"]');
    if (icCheck) icCheck.closest('.checkbox-pill').classList.toggle('checked-ic', item.immediateCorrection);

    const wpnCheck = card.querySelector('input[data-field="workProhibitionNotice"]');
    if (wpnCheck) wpnCheck.closest('.checkbox-pill').classList.toggle('checked-wpn', item.workProhibitionNotice);

    if (activeFilter !== 'all') {
      applySectionFilter();
    }
  }

  function applySectionFilter() {
    let visibleCount = 0;
    state.sections.forEach((item, idx) => {
      const card = dom.sectionsContainer.querySelector(`.item-card[data-item-index="${idx}"]`);
      if (!card) return;

      const safeNum = SQA.toNonNegInt(item.safe);
      const unsafeNum = SQA.toNonNegInt(item.unsafe);
      const hasAny =
        safeNum > 0 ||
        unsafeNum > 0 ||
        item.immediateCorrection ||
        item.workProhibitionNotice ||
        (item.description && item.description.trim().length > 0);

      let match = true;
      if (activeFilter === 'recorded') match = hasAny;
      else if (activeFilter === 'unsafe') match = unsafeNum > 0;
      else if (activeFilter === 'flagged') match = item.immediateCorrection || item.workProhibitionNotice;

      card.classList.toggle('hidden', !match);
      if (match) visibleCount += 1;
    });

    dom.sectionsEmptyFilter.classList.toggle('hidden', visibleCount > 0);
  }

  /* ========================================================================
     Tab 3 & Live Sticky Summary Updates
     ======================================================================== */
  function updateSummaryAndLiveBars() {
    const summary = SQA.calculateSummary(state.sections);
    const missing = SQA.getMissingRequiredFields(state);

    // Header badge & tab indicators
    dom.headerMissingDot.classList.toggle('hidden', missing.length === 0);
    dom.tabSectionsCount.textContent = `${summary.itemsAssessed}/16`;
    dom.tabScoreBadge.textContent = summary.scoreFormatted;
    dom.tabScoreBadge.className = `tab-badge ${summary.badgeClass}`;
    dom.tabPhotoCount.textContent = String(state.photos.length);

    // Sticky Bottom Bar
    dom.stickySafe.textContent = String(summary.totalSafe);
    dom.stickyUnsafe.textContent = String(summary.totalUnsafe);
    dom.stickyScoreBadge.textContent = summary.scoreFormatted;
    dom.stickyScoreBadge.className = `score-badge ${summary.badgeClass}`;

    // Tab 3 Metric Cards
    dom.summaryTotalSafe.textContent = String(summary.totalSafe);
    dom.summaryTotalUnsafe.textContent = String(summary.totalUnsafe);
    dom.summaryScoreValue.textContent = summary.scoreFormatted;
    dom.summaryScoreBadge.textContent = summary.badgeLabel;
    dom.summaryScoreBadge.className = `score-badge ${summary.badgeClass}`;

    dom.summaryScoreCard.classList.remove('tier-green', 'tier-amber', 'tier-red');
    if (summary.tier !== 'neutral') {
      dom.summaryScoreCard.classList.add(`tier-${summary.tier}`);
    }

    // Ratio Bar
    dom.ratioTotalObservations.textContent = `${summary.totalObservations} total observation${
      summary.totalObservations === 1 ? '' : 's'
    }`;
    if (summary.totalObservations > 0) {
      const safePct = (summary.totalSafe / summary.totalObservations) * 100;
      const unsafePct = 100 - safePct;
      dom.progressSafeBar.style.width = `${safePct}%`;
      dom.progressUnsafeBar.style.width = `${unsafePct}%`;
    } else {
      dom.progressSafeBar.style.width = '0%';
      dom.progressUnsafeBar.style.width = '0%';
    }

    // Secondary stats
    dom.statItemsAssessed.textContent = `${summary.itemsAssessed} / 16`;
    dom.statImmediateCount.textContent = String(summary.immediateCount);
    dom.statProhibitionCount.textContent = String(summary.prohibitionCount);
    dom.statPhotoCount.textContent = String(state.photos.length);

    // Readiness Checklist
    const checks = [
      { label: 'Date', ok: Boolean(state.header.date && state.header.date.trim()) },
      { label: 'Division', ok: Boolean(state.header.division && state.header.division.trim()) },
      { label: 'Department', ok: Boolean(state.header.department && state.header.department.trim()) },
      {
        label: 'Team Member(s)',
        ok: state.header.teamMembers.some((m) => m && m.trim().length > 0)
      }
    ];
    dom.readinessList.innerHTML = checks
      .map(
        (c) => `
      <li class="readiness-item ${c.ok ? 'readiness-ok' : 'readiness-missing'}">
        <span>${c.ok ? '&#10003;' : '&#9888;'}</span>
        <span><strong>${c.label}</strong>: ${c.ok ? 'Completed' : 'Required before final report'}</span>
      </li>`
      )
      .join('');
    dom.readinessSubtitle.textContent =
      missing.length === 0
        ? 'All required header fields are complete. Ready for PDF export.'
        : `${missing.length} required header field${missing.length > 1 ? 's' : ''} still pending.`;
    dom.fixMissingHeaderBtn.classList.toggle('hidden', missing.length === 0);

    // 16-Item Read-Only Breakdown Table
    dom.summaryTableBody.innerHTML = state.sections
      .map((item, idx) => {
        const safeNum = SQA.toNonNegInt(item.safe);
        const unsafeNum = SQA.toNonNegInt(item.unsafe);
        const descText = item.description && item.description.trim() ? item.description.trim() : '-';
        return `
        <tr data-jump-item="${idx}">
          <td class="col-no">${item.id}</td>
          <td>${SQA.escapeHtml(item.title)}</td>
          <td class="col-num"><strong class="${safeNum > 0 ? 'val-safe' : ''}">${safeNum}</strong></td>
          <td class="col-num"><strong class="${unsafeNum > 0 ? 'val-unsafe' : ''}">${unsafeNum}</strong></td>
          <td class="col-flag">${
            item.immediateCorrection
              ? '<span class="tag-yes-ic">YES</span>'
              : '<span class="tag-no">-</span>'
          }</td>
          <td class="col-flag">${
            item.workProhibitionNotice
              ? '<span class="tag-yes-wpn">YES</span>'
              : '<span class="tag-no">-</span>'
          }</td>
          <td>${SQA.escapeHtml(descText)}</td>
        </tr>`;
      })
      .join('');

    dom.tableTotalSafe.textContent = String(summary.totalSafe);
    dom.tableTotalUnsafe.textContent = String(summary.totalUnsafe);
    dom.tableTotalIC.textContent = String(summary.immediateCount);
    dom.tableTotalWPN.textContent = String(summary.prohibitionCount);
    dom.tableScoreFoot.innerHTML = `<strong>Score: ${summary.scoreFormatted}</strong>`;
  }

  /* ========================================================================
     Tab 4: Comments & Photo Attachments
     ======================================================================== */
  function syncCommentsFromState() {
    dom.generalComments.value = state.comments || '';
    updateCommentsCounter();
    renderPhotoGrid();
  }

  function updateCommentsCounter() {
    const len = (state.comments || '').length;
    dom.commentsCharCount.textContent = `${len} character${len === 1 ? '' : 's'}`;
  }

  function renderPhotoGrid() {
    const count = state.photos.length;
    dom.photoCounterLabel.textContent = `${count} photo${count === 1 ? '' : 's'}`;
    dom.tabPhotoCount.textContent = String(count);
    dom.statPhotoCount.textContent = String(count);

    if (count === 0) {
      dom.photoPreviewGrid.innerHTML = '';
      return;
    }

    dom.photoPreviewGrid.innerHTML = state.photos
      .map(
        (photo, idx) => `
      <div class="photo-card" data-photo-id="${SQA.escapeHtml(photo.id)}">
        <div class="photo-thumb-wrap" data-zoom-photo="${idx}" title="Click to enlarge">
          <img src="${photo.dataUrl}" alt="${SQA.escapeHtml(photo.caption || `Site photo ${idx + 1}`)}" loading="lazy" />
          <span class="photo-index-badge">Photo ${idx + 1}</span>
          <button
            type="button"
            class="photo-delete-btn"
            data-delete-photo="${idx}"
            title="Remove photo"
            aria-label="Delete photo ${idx + 1}"
          >&times;</button>
        </div>
        <div class="photo-card-body">
          <input
            type="text"
            class="photo-caption-input"
            data-caption-index="${idx}"
            value="${SQA.escapeHtml(photo.caption)}"
            placeholder="Add optional photo caption..."
            aria-label="Caption for photo ${idx + 1}"
          />
        </div>
      </div>`
      )
      .join('');
  }

  async function handlePhotoFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast('Please select valid image files (JPG, PNG, WebP).', 'warning');
      return;
    }

    let added = 0;
    for (const file of files) {
      try {
        const compressed = await SQA.storage.compressImageFile(file, 1280, 0.8);
        state.photos.push(compressed);
        added += 1;
      } catch (err) {
        showToast(`Could not process "${file.name}".`, 'error');
      }
    }

    if (added > 0) {
      renderPhotoGrid();
      updateSummaryAndLiveBars();
      scheduleAutoSave();
      showToast(`${added} photo${added > 1 ? 's' : ''} attached.`, 'success');
    }
  }

  /* ========================================================================
     Report Preview Modal
     ======================================================================== */
  function openPreviewModal() {
    const summary = SQA.calculateSummary(state.sections);
    const missing = SQA.getMissingRequiredFields(state);
    const filename = SQA.buildPdfFilename(state.header.workLocation, state.header.date);

    dom.previewFilenameHint.textContent = `Filename: ${filename}`;

    if (missing.length > 0) {
      dom.previewWarningBanner.textContent = `Notice: Required header field(s) missing: ${missing.join(', ')}. You can still preview/export, or close this dialog to complete them.`;
      dom.previewWarningBanner.classList.remove('hidden');
    } else {
      dom.previewWarningBanner.classList.add('hidden');
    }

    const validMembers = state.header.teamMembers
      .map((m) => (m || '').trim())
      .filter(Boolean);
    const membersDisplay = validMembers.length > 0 ? validMembers.join(', ') : '-';

    const tableRowsHtml = state.sections
      .map((item) => {
        const safeNum = SQA.toNonNegInt(item.safe);
        const unsafeNum = SQA.toNonNegInt(item.unsafe);
        const desc = item.description && item.description.trim() ? item.description.trim() : '-';
        return `
        <tr>
          <td style="text-align:center;">${item.id}</td>
          <td>${SQA.escapeHtml(item.title)}</td>
          <td style="text-align:center;font-weight:700;color:#15803d;">${safeNum}</td>
          <td style="text-align:center;font-weight:700;color:${unsafeNum > 0 ? '#b91c1c' : '#334155'};">${unsafeNum}</td>
          <td style="text-align:center;font-weight:700;color:${item.immediateCorrection ? '#b45309' : '#94a3b8'};">${item.immediateCorrection ? 'YES' : '-'}</td>
          <td style="text-align:center;font-weight:700;color:${item.workProhibitionNotice ? '#b91c1c' : '#94a3b8'};">${item.workProhibitionNotice ? 'YES' : '-'}</td>
          <td>${SQA.escapeHtml(desc)}</td>
        </tr>`;
      })
      .join('');

    const photosHtml =
      state.photos.length > 0
        ? `
        <h4 class="preview-section-heading">Photo Evidence (${state.photos.length})</h4>
        <div class="preview-photo-grid">
          ${state.photos
            .map(
              (p, i) => `
            <div class="preview-photo-item">
              <img src="${p.dataUrl}" alt="${SQA.escapeHtml(p.caption || `Photo ${i + 1}`)}" />
              <div class="preview-photo-caption"><strong>Photo ${i + 1}:</strong> ${SQA.escapeHtml(
                p.caption && p.caption.trim() ? p.caption.trim() : 'No caption provided'
              )}</div>
            </div>`
            )
            .join('')}
        </div>`
        : '';

    const scoreColor =
      summary.tier === 'green'
        ? '#15803d'
        : summary.tier === 'amber'
        ? '#b45309'
        : summary.tier === 'red'
        ? '#b91c1c'
        : '#475569';

    dom.previewReportSheet.innerHTML = `
      <div class="preview-banner">
        <div class="preview-banner-left">
          <div class="preview-logo-pill">
            <img src="./icons/company-logo.png" alt="Sabah Electricity" />
          </div>
          <div>
            <h3>SAFETY QUALITY ASSURANCE (SQA) REPORT</h3>
            <div class="preview-banner-sub">Field Safety Inspection &amp; Compliance Record</div>
          </div>
        </div>
        <div class="preview-ref-box">
          <span>Reference No.</span>
          <strong>${SQA.escapeHtml(state.referenceId || '-')}</strong>
        </div>
      </div>

      <div class="preview-info-grid">
        <div class="preview-info-item"><strong>Date:</strong> ${SQA.escapeHtml(state.header.date || '-')}</div>
        <div class="preview-info-item"><strong>Time:</strong> ${SQA.escapeHtml(state.header.time || '-')}</div>
        <div class="preview-info-item"><strong>Division:</strong> ${SQA.escapeHtml(state.header.division || '-')}</div>
        <div class="preview-info-item"><strong>Department:</strong> ${SQA.escapeHtml(state.header.department || '-')}</div>
        <div class="preview-info-item"><strong>Unit / Team Work Name:</strong> ${SQA.escapeHtml(state.header.unitTeamName || '-')}</div>
        <div class="preview-info-item"><strong>Work Scope:</strong> ${SQA.escapeHtml(state.header.workScope || '-')}</div>
        <div class="preview-info-item" style="grid-column: 1 / -1;"><strong>Work Location:</strong> ${SQA.escapeHtml(state.header.workLocation || '-')}</div>
        <div class="preview-info-item" style="grid-column: 1 / -1;"><strong>Team Member(s):</strong> ${SQA.escapeHtml(membersDisplay)}</div>
      </div>

      <div class="preview-csqa-note">Note: ${SQA.escapeHtml(SQA.CSQA_REMINDER_TEXT)}</div>

      <div class="preview-score-box">
        <div class="preview-score-cell">
          <span>Total Safe Behaviour</span>
          <strong style="color:#15803d;">${summary.totalSafe}</strong>
        </div>
        <div class="preview-score-cell">
          <span>Total Unsafe Behaviour</span>
          <strong style="color:#b91c1c;">${summary.totalUnsafe}</strong>
        </div>
        <div class="preview-score-cell">
          <span>Final Score (%)</span>
          <strong style="color:${scoreColor};">${summary.scoreFormatted}</strong>
          <div style="margin-top:4px;"><span class="score-badge ${summary.badgeClass}">${summary.badgeLabel}</span></div>
        </div>
      </div>

      <h4 class="preview-section-heading">Inspection Checklist (16 Items)</h4>
      <table class="preview-table">
        <thead>
          <tr>
            <th style="width:36px;text-align:center;">No.</th>
            <th>Inspection Item</th>
            <th style="width:48px;text-align:center;">Safe</th>
            <th style="width:54px;text-align:center;">Unsafe</th>
            <th style="width:74px;text-align:center;">Immediate Correction</th>
            <th style="width:76px;text-align:center;">Work Prohibition Notice</th>
            <th style="width:150px;">Description</th>
          </tr>
        </thead>
        <tbody>${tableRowsHtml}</tbody>
      </table>

      <h4 class="preview-section-heading">General Comments / Observations</h4>
      <div class="preview-comments-box">${SQA.escapeHtml(
        state.comments && state.comments.trim() ? state.comments.trim() : 'No general comments recorded.'
      )}</div>

      ${photosHtml}
    `;

    dom.previewModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closePreviewModal() {
    dom.previewModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  /* ========================================================================
     Reset Form Modal
     ======================================================================== */
  function openResetModal() {
    dom.resetModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeResetModal() {
    dom.resetModal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function executeResetForm() {
    SQA.storage.clearDraft();
    state = SQA.createDefaultState();
    quotaWarnedOnce = false;
    activeFilter = 'all';
    dom.filterPills.forEach((p) => p.classList.toggle('active', p.dataset.filter === 'all'));

    syncHeaderInputsFromState();
    renderSectionCards();
    syncCommentsFromState();
    updateSummaryAndLiveBars();
    persistDraft(false);
    closeResetModal();
    switchTab('header');
    showToast(`New inspection started (${state.referenceId}).`, 'success');
  }

  /* ========================================================================
     Photo Lightbox
     ======================================================================== */
  function openLightbox(idx) {
    const photo = state.photos[idx];
    if (!photo) return;
    dom.lightboxImage.src = photo.dataUrl;
    dom.lightboxCaption.textContent =
      photo.caption && photo.caption.trim()
        ? `Photo ${idx + 1}: ${photo.caption.trim()}`
        : `Photo ${idx + 1}`;
    dom.lightboxModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    dom.lightboxModal.classList.add('hidden');
    dom.lightboxImage.src = '';
    document.body.style.overflow = '';
  }

  /* ========================================================================
     PDF Export Trigger
     ======================================================================== */
  function handleExportPdf() {
    const missing = SQA.getMissingRequiredFields(state);
    highlightMissingHeaderFields();

    if (typeof SQA.exportPdfReport !== 'function') {
      showToast('PDF export module is not loaded.', 'error');
      return;
    }

    try {
      const filename = SQA.exportPdfReport(state);
      if (missing.length > 0) {
        showToast(
          `Exported "${filename}" (note: missing ${missing.join(', ')}).`,
          'warning',
          4200
        );
      } else {
        showToast(`PDF exported: ${filename}`, 'success', 3800);
      }
    } catch (err) {
      showToast(err.message || 'Failed to generate PDF report.', 'error', 5000);
    }
  }

  function highlightMissingHeaderFields() {
    dom.inspectionDate.classList.toggle('input-invalid', !state.header.date.trim());
    dom.division.classList.toggle('input-invalid', !state.header.division.trim());
    dom.department.classList.toggle('input-invalid', !state.header.department.trim());
  }

  /* ========================================================================
     Simple One-Click Share PDF on WhatsApp
     ======================================================================== */
  async function handleShareWhatsApp() {
    highlightMissingHeaderFields();

    if (typeof SQA.createPdfFile !== 'function') {
      showToast('PDF export module is not loaded.', 'error');
      return;
    }

    let pdfResult;
    try {
      pdfResult = SQA.createPdfFile(state);
    } catch (err) {
      showToast(err.message || 'Failed to prepare PDF for WhatsApp.', 'error', 5000);
      return;
    }

    const summaryText = SQA.buildWhatsAppSummaryText(state);
    const { doc, file, filename } = pdfResult;

    // Mobile / supported browsers: attach the PDF file directly via native share sheet (WhatsApp)
    if (
      file &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `SQA Report - ${state.referenceId || filename}`,
          text: summaryText
        });
        showToast(`Shared ${filename}`, 'success');
        return;
      } catch (shareErr) {
        if (shareErr && shareErr.name === 'AbortError') {
          return;
        }
      }
    }

    // Desktop fallback: download the PDF and open WhatsApp directly with the summary
    doc.save(filename);
    if (!navigator.onLine) {
      showToast(
        `Offline: PDF saved locally (${filename}). Share on WhatsApp once connected.`,
        'info',
        4800
      );
      return;
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast(`Downloaded ${filename} and opened WhatsApp. Attach the PDF in chat.`, 'success', 4500);
  }

  /* ========================================================================
     Event Listeners Wiring
     ======================================================================== */
  function bindEvents() {
    // Tab switching
    dom.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto-tab]');
      if (gotoBtn) {
        switchTab(gotoBtn.dataset.gotoTab);
      }
    });

    // Global & Sticky Action Buttons
    dom.saveDraftBtn.addEventListener('click', () => persistDraft(true));
    dom.stickySaveBtn.addEventListener('click', () => persistDraft(true));

    dom.previewReportBtn.addEventListener('click', openPreviewModal);
    dom.stickyPreviewBtn.addEventListener('click', openPreviewModal);
    dom.footerPreviewBtn.addEventListener('click', openPreviewModal);

    dom.exportPdfBtn.addEventListener('click', handleExportPdf);
    dom.stickyExportBtn.addEventListener('click', handleExportPdf);
    dom.footerExportBtn.addEventListener('click', handleExportPdf);
    dom.previewExportPdfBtn.addEventListener('click', handleExportPdf);

    dom.shareWhatsAppBtn.addEventListener('click', handleShareWhatsApp);
    dom.stickyWhatsAppBtn.addEventListener('click', handleShareWhatsApp);
    dom.footerWhatsAppBtn.addEventListener('click', handleShareWhatsApp);
    dom.previewWhatsAppBtn.addEventListener('click', handleShareWhatsApp);

    dom.resetFormBtn.addEventListener('click', openResetModal);
    dom.closeResetModalBtn.addEventListener('click', closeResetModal);
    dom.cancelResetBtn.addEventListener('click', closeResetModal);
    dom.confirmResetBtn.addEventListener('click', executeResetForm);

    dom.closePreviewModalBtn.addEventListener('click', closePreviewModal);
    dom.closeLightboxBtn.addEventListener('click', closeLightbox);

    // Backdrop clicks close modals
    [
      [dom.previewModal, closePreviewModal],
      [dom.resetModal, closeResetModal],
      [dom.lightboxModal, closeLightbox]
    ].forEach(([modal, closer]) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closer();
      });
    });

    // Escape key closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!dom.lightboxModal.classList.contains('hidden')) closeLightbox();
        else if (!dom.previewModal.classList.contains('hidden')) closePreviewModal();
        else if (!dom.resetModal.classList.contains('hidden')) closeResetModal();
      }
    });

    // Tab 1: Header inputs
    dom.referenceId.addEventListener('input', (e) => {
      state.referenceId = e.target.value;
      dom.headerRefDisplay.textContent = state.referenceId.trim() || 'SQA-UNSET';
      scheduleAutoSave();
    });

    dom.regenerateRefBtn.addEventListener('click', () => {
      state.referenceId = SQA.generateReferenceId(state.header.date);
      dom.referenceId.value = state.referenceId;
      dom.headerRefDisplay.textContent = state.referenceId;
      scheduleAutoSave();
      showToast(`Reference ID updated: ${state.referenceId}`, 'info');
    });

    dom.openCalendarBtn.addEventListener('click', () => {
      try {
        if (typeof dom.inspectionDate.showPicker === 'function') {
          dom.inspectionDate.showPicker();
        } else {
          dom.inspectionDate.focus();
          dom.inspectionDate.click();
        }
      } catch (err) {
        dom.inspectionDate.focus();
      }
    });

    dom.syncTimeNowBtn.addEventListener('click', () => {
      const nowTime = SQA.getCurrentTimeString();
      state.header.time = nowTime;
      dom.inspectionTime.value = nowTime;
      updateSummaryAndLiveBars();
      scheduleAutoSave();
      showToast(`Time synced to ${nowTime}`, 'info');
    });

    const headerBindings = [
      [dom.inspectionDate, 'date'],
      [dom.inspectionTime, 'time'],
      [dom.division, 'division'],
      [dom.department, 'department'],
      [dom.unitTeamName, 'unitTeamName'],
      [dom.workScope, 'workScope'],
      [dom.workLocation, 'workLocation']
    ];

    headerBindings.forEach(([el, key]) => {
      el.addEventListener('input', (e) => {
        state.header[key] = e.target.value;
        el.classList.remove('input-invalid');
        updateSummaryAndLiveBars();
        scheduleAutoSave();
      });
    });

    // Team Member(s) dynamic list
    dom.addTeamMemberBtn.addEventListener('click', () => {
      state.header.teamMembers.push('');
      renderTeamMembers();
      const inputs = dom.teamMembersList.querySelectorAll('.team-member-input');
      if (inputs.length > 0) inputs[inputs.length - 1].focus();
      scheduleAutoSave();
    });

    dom.teamMembersList.addEventListener('input', (e) => {
      const input = e.target.closest('.team-member-input');
      if (!input) return;
      const idx = Number(input.dataset.memberIndex);
      state.header.teamMembers[idx] = input.value;
      updateSummaryAndLiveBars();
      scheduleAutoSave();
    });

    dom.teamMembersList.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-remove-member');
      if (!btn) return;
      const idx = Number(btn.dataset.removeMember);
      if (state.header.teamMembers.length <= 1) {
        state.header.teamMembers[0] = '';
      } else {
        state.header.teamMembers.splice(idx, 1);
      }
      renderTeamMembers();
      updateSummaryAndLiveBars();
      scheduleAutoSave();
    });

    // Tab 2: Sections event delegation
    dom.sectionsContainer.addEventListener('input', (e) => {
      const target = e.target;
      const idxAttr = target.dataset.itemIndex;
      const field = target.dataset.field;
      if (idxAttr === undefined || !field) return;

      const idx = Number(idxAttr);
      const item = state.sections[idx];
      if (!item) return;

      if (field === 'safe' || field === 'unsafe') {
        const raw = target.value;
        if (raw === '') {
          item[field] = '';
        } else {
          const clean = Math.max(0, Math.floor(Number(raw) || 0));
          item[field] = String(clean);
          if (String(clean) !== raw) {
            target.value = String(clean);
          }
        }
        updateSectionCardVisualState(idx);
        updateSummaryAndLiveBars();
        scheduleAutoSave();
      } else if (field === 'description') {
        item.description = target.value;
        updateSummaryAndLiveBars();
        scheduleAutoSave();
      }
    });

    dom.sectionsContainer.addEventListener('change', (e) => {
      const target = e.target;
      if (target.type !== 'checkbox') return;
      const idx = Number(target.dataset.itemIndex);
      const field = target.dataset.field;
      const item = state.sections[idx];
      if (!item || !field) return;

      item[field] = target.checked;
      updateSectionCardVisualState(idx);
      updateSummaryAndLiveBars();
      scheduleAutoSave();
    });

    dom.sectionsContainer.addEventListener('click', (e) => {
      // Stepper +/- buttons
      const stepBtn = e.target.closest('.stepper-btn');
      if (stepBtn) {
        const idx = Number(stepBtn.dataset.itemIndex);
        const field = stepBtn.dataset.stepField;
        const delta = Number(stepBtn.dataset.stepDelta);
        const item = state.sections[idx];
        if (!item) return;

        const current = SQA.toNonNegInt(item[field]);
        const nextVal = Math.max(0, current + delta);
        item[field] = nextVal === 0 && delta < 0 ? '0' : String(nextVal);

        const input = dom.sectionsContainer.querySelector(
          `input[data-item-index="${idx}"][data-field="${field}"]`
        );
        if (input) input.value = item[field];

        updateSectionCardVisualState(idx);
        updateSummaryAndLiveBars();
        scheduleAutoSave();
        return;
      }

      // Quick-fill "N/A" button
      const naBtn = e.target.closest('.btn-na');
      if (naBtn) {
        const idx = Number(naBtn.dataset.fillNa);
        const item = state.sections[idx];
        if (!item) return;

        item.description = 'N/A';
        const textarea = dom.sectionsContainer.querySelector(
          `textarea[data-item-index="${idx}"][data-field="description"]`
        );
        if (textarea) textarea.value = 'N/A';
        updateSummaryAndLiveBars();
        scheduleAutoSave();
      }
    });

    // Tab 2: Filters & bulk fill N/A
    dom.filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activeFilter = pill.dataset.filter;
        dom.filterPills.forEach((p) => p.classList.toggle('active', p === pill));
        applySectionFilter();
      });
    });

    dom.clearFilterBtn.addEventListener('click', () => {
      activeFilter = 'all';
      dom.filterPills.forEach((p) => p.classList.toggle('active', p.dataset.filter === 'all'));
      applySectionFilter();
    });

    dom.fillEmptyNaBtn.addEventListener('click', () => {
      let filled = 0;
      state.sections.forEach((item, idx) => {
        if (!item.description || !item.description.trim()) {
          item.description = 'N/A';
          const textarea = dom.sectionsContainer.querySelector(
            `textarea[data-item-index="${idx}"][data-field="description"]`
          );
          if (textarea) textarea.value = 'N/A';
          filled += 1;
        }
      });
      if (filled > 0) {
        updateSummaryAndLiveBars();
        scheduleAutoSave();
        showToast(`Filled ${filled} empty description${filled > 1 ? 's' : ''} with "N/A".`, 'info');
      } else {
        showToast('All 16 items already have descriptions.', 'info');
      }
    });

    // Tab 3: Click row in summary table to jump to section card
    dom.summaryTableBody.addEventListener('click', (e) => {
      const row = e.target.closest('tr[data-jump-item]');
      if (!row) return;
      const idx = Number(row.dataset.jumpItem);
      activeFilter = 'all';
      dom.filterPills.forEach((p) => p.classList.toggle('active', p.dataset.filter === 'all'));
      applySectionFilter();
      switchTab('sections');
      setTimeout(() => {
        const card = document.getElementById(`sectionCard_${idx + 1}`);
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const safeInput = card.querySelector('input[data-field="safe"]');
          if (safeInput) safeInput.focus({ preventScroll: true });
        }
      }, 60);
    });

    // Tab 4: General Comments
    dom.generalComments.addEventListener('input', (e) => {
      state.comments = e.target.value;
      updateCommentsCounter();
      scheduleAutoSave();
    });

    // Tab 4: Photo Uploads (file picker, camera, drag & drop)
    dom.photoFileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handlePhotoFiles(e.target.files);
        e.target.value = '';
      }
    });

    dom.photoCameraInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handlePhotoFiles(e.target.files);
        e.target.value = '';
      }
    });

    dom.photoDropZone.addEventListener('click', (e) => {
      // Avoid double trigger if user clicked one of the <label> buttons
      if (e.target.closest('label')) return;
      dom.photoFileInput.click();
    });

    dom.photoDropZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dom.photoFileInput.click();
      }
    });

    ['dragenter', 'dragover'].forEach((evtName) => {
      dom.photoDropZone.addEventListener(evtName, (e) => {
        e.preventDefault();
        dom.photoDropZone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach((evtName) => {
      dom.photoDropZone.addEventListener(evtName, (e) => {
        e.preventDefault();
        dom.photoDropZone.classList.remove('drag-over');
      });
    });

    dom.photoDropZone.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files) {
        handlePhotoFiles(e.dataTransfer.files);
      }
    });

    // Photo captions, delete, and lightbox zoom
    dom.photoPreviewGrid.addEventListener('input', (e) => {
      const input = e.target.closest('.photo-caption-input');
      if (!input) return;
      const idx = Number(input.dataset.captionIndex);
      if (state.photos[idx]) {
        state.photos[idx].caption = input.value;
        scheduleAutoSave();
      }
    });

    dom.photoPreviewGrid.addEventListener('click', (e) => {
      const delBtn = e.target.closest('.photo-delete-btn');
      if (delBtn) {
        e.stopPropagation();
        const idx = Number(delBtn.dataset.deletePhoto);
        state.photos.splice(idx, 1);
        renderPhotoGrid();
        updateSummaryAndLiveBars();
        scheduleAutoSave();
        showToast('Photo removed.', 'info');
        return;
      }

      const zoomWrap = e.target.closest('[data-zoom-photo]');
      if (zoomWrap) {
        openLightbox(Number(zoomWrap.dataset.zoomPhoto));
      }
    });

    // Online / Offline indicator
    let swOfflineReady = false;
    function updateNetworkStatus(showOfflineToast = false) {
      const online = navigator.onLine;
      dom.networkStatusPill.classList.toggle('status-online', online);
      dom.networkStatusPill.classList.toggle('status-offline', !online);
      dom.networkStatusPill.title = online
        ? swOfflineReady
          ? 'Online • Ready for Offline Use'
          : 'Online'
        : 'Offline Mode — Form, Photos & PDF Export work without internet';
      dom.networkStatusPill.querySelector('.status-label').textContent = online
        ? 'Online'
        : 'Offline';
      if (!online && showOfflineToast) {
        showToast('Offline mode active — form, photos, and PDF export continue working.', 'info', 4000);
      }
    }
    window.addEventListener('online', () => updateNetworkStatus(false));
    window.addEventListener('offline', () => updateNetworkStatus(true));
    updateNetworkStatus(false);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => {
          swOfflineReady = true;
          updateNetworkStatus(false);
        })
        .catch(() => {});
    }

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      dom.installPwaBtn.classList.remove('hidden');
    });

    dom.installPwaBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        showToast('SQA app installed!', 'success');
      }
      deferredInstallPrompt = null;
      dom.installPwaBtn.classList.add('hidden');
    });
  }

  /* ========================================================================
     Service Worker Registration (PWA)
     ======================================================================== */
  function registerServiceWorker() {
    if (
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:')
    ) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // Silently ignore registration issues on restricted environments
        });
      });
    }
  }

  /* ========================================================================
     App Bootstrap
     ======================================================================== */
  function init() {
    cacheDom();

    const saved = SQA.storage.loadDraft();
    if (saved) {
      state = saved;
      dom.draftStatusText.textContent = formatSavedTime(saved.savedAt);
    } else {
      state = SQA.createDefaultState();
    }

    syncHeaderInputsFromState();
    renderSectionCards();
    syncCommentsFromState();
    updateSummaryAndLiveBars();
    bindEvents();
    registerServiceWorker();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
