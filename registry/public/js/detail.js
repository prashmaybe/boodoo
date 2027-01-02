// Component detail page controller
import { API_BASE, createEl } from './dom.js';
import { fetchComponentDetail, findLocalComponent } from './api.js';
import { buildPreviewSection, hasPreview } from './preview.js';

export function initDetailPage() {
  const detailRoot = document.getElementById('component-detail');
  if (!detailRoot) return;

  function renderDetailError(message) {
    detailRoot.textContent = '';
    const card = createEl('div', 'reg-card p-2 text-center');
    card.appendChild(createEl('h1', 'fs-2xl fw-bold mb-0.5', 'Component not found'));
    card.appendChild(createEl('p', 'text-muted mb-1', message));
    const back = createEl('a', 'btn btn-primary btn-sm', 'Back to Catalog');
    back.href = '/registry/';
    card.appendChild(back);
    detailRoot.appendChild(card);
  }

  function renderDetail(item) {
    document.title = `${item.name} — Boodoo Component Registry`;
    detailRoot.textContent = '';

    const hero = createEl('div', 'reg-hero mb-2');
    const topRow = createEl(
      'div',
      'd-flex flex-wrap justify-content-between align-items-start gap-1 mb-0.5'
    );
    const titleWrap = createEl('div');
    const badges = createEl('div', 'd-flex flex-wrap gap-0.5 mb-0.5');
    badges.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', item.layer));
    badges.appendChild(createEl('span', 'badge bg-secondary-subtle', `v${item.version}`));
    if (item.license) {
      badges.appendChild(createEl('span', 'badge bg-secondary-subtle', item.license));
    }
    titleWrap.appendChild(badges);
    titleWrap.appendChild(createEl('h1', 'fs-3xl fw-bold mb-0.5', item.name));
    topRow.appendChild(titleWrap);

    const actions = createEl('div', 'd-flex flex-wrap gap-0.5');
    if (item.repository) {
      const repoBtn = createEl('a', 'btn btn-primary btn-sm', 'GitHub Repository');
      repoBtn.href = item.repository;
      repoBtn.target = '_blank';
      repoBtn.rel = 'noopener';
      actions.appendChild(repoBtn);
    }
    let heroPreviewBtn = null;
    if (hasPreview(item)) {
      heroPreviewBtn = createEl('button', 'btn btn-outline-primary btn-sm', 'Live Preview');
      heroPreviewBtn.type = 'button';
      heroPreviewBtn.setAttribute('aria-expanded', 'false');
      heroPreviewBtn.setAttribute('aria-controls', 'component-preview');
      actions.appendChild(heroPreviewBtn);
    }
    topRow.appendChild(actions);
    hero.appendChild(topRow);

    hero.appendChild(
      createEl('p', 'text-muted fs-base mb-1', item.description || 'No description provided.')
    );

    const installCmd = `npx create-boodoo add ${item.name}`;
    const cmdBox = createEl('div', 'reg-cmd-box');
    cmdBox.appendChild(createEl('code', '', installCmd));
    const copyBtn = createEl('button', 'reg-copy-btn', 'Copy');
    copyBtn.type = 'button';
    copyBtn.setAttribute('data-copy', installCmd);
    copyBtn.setAttribute('aria-label', `Copy install command for ${item.name}`);
    cmdBox.appendChild(copyBtn);
    hero.appendChild(cmdBox);
    detailRoot.appendChild(hero);

    // Live Preview section
    const previewSection = buildPreviewSection(item);
    if (previewSection) {
      detailRoot.appendChild(previewSection);
      if (heroPreviewBtn && typeof previewSection.setPreviewVisible === 'function') {
        previewSection.onPreviewToggle((visible) => {
          heroPreviewBtn.setAttribute('aria-expanded', String(visible));
          heroPreviewBtn.textContent = visible ? 'Hide Preview' : 'Live Preview';
        });
        heroPreviewBtn.addEventListener('click', () => {
          const next = !previewSection.isPreviewVisible();
          previewSection.setPreviewVisible(next);
          if (next) previewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }

    // Metadata strip
    const metaRow = createEl('div', 'row g-1 mb-2');
    const installCount = item.installs || item.downloads || 0;
    const metaItems = [];
    if (installCount > 0) {
      const installsLabel =
        item.weeklyInstalls > 0
          ? `${installCount} (${item.weeklyInstalls}/wk)`
          : String(installCount);
      metaItems.push({ label: 'Installs', value: installsLabel });
    }
    metaItems.push(
      { label: 'Boodoo Version', value: item.boodooVersion || '>=1.5.0' },
      {
        label: 'Author',
        value: item.author?.name || item.author?.github || 'Unknown',
        href: item.author?.handle
          ? `/registry/creator.html?handle=${encodeURIComponent(item.author.handle)}`
          : null,
        verified: Boolean(item.author?.verified),
      },
      {
        label: 'Rating',
        value:
          item.ratingCount > 0 ? `${item.ratingAvg.toFixed(1)} / 5 (${item.ratingCount})` : '—',
      }
    );
    for (const meta of metaItems) {
      const col = createEl('div', 'col-6 col-md-3');
      const stat = createEl('div', 'reg-stat-card');
      stat.appendChild(createEl('p', 'text-muted fs-xs mb-0', meta.label));
      if (meta.href) {
        const valueP = createEl('p', 'fs-lg fw-semibold mb-0');
        const link = createEl('a', 'text-decoration-none', meta.value);
        link.href = meta.href;
        valueP.appendChild(link);
        if (meta.verified) {
          valueP.appendChild(
            createEl('span', 'badge bg-primary-subtle text-primary ms-0.5', 'Verified')
          );
        }
        stat.appendChild(valueP);
      } else {
        stat.appendChild(createEl('p', 'fs-lg fw-semibold mb-0', meta.value));
      }
      col.appendChild(stat);
      metaRow.appendChild(col);
    }
    detailRoot.appendChild(metaRow);

    // Stacks & Keywords
    const infoGrid = createEl('div', 'row g-1 mb-2');

    const stacksCol = createEl('div', 'col-12 col-md-6');
    const stacksCard = createEl('div', 'reg-card p-1 h-100');
    stacksCard.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Supported Stacks'));
    const stacksList = createEl('div', 'd-flex flex-wrap gap-0.5');
    for (const s of item.stacks || []) {
      stacksList.appendChild(createEl('span', 'badge bg-primary-subtle text-primary', s));
    }
    stacksCard.appendChild(stacksList);
    stacksCol.appendChild(stacksCard);
    infoGrid.appendChild(stacksCol);

    const kwCol = createEl('div', 'col-12 col-md-6');
    const kwCard = createEl('div', 'reg-card p-1 h-100');
    kwCard.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Keywords'));
    const kwList = createEl('div', 'd-flex flex-wrap gap-0.5');
    if (item.keywords && item.keywords.length > 0) {
      for (const kw of item.keywords) {
        kwList.appendChild(createEl('span', 'badge bg-secondary-subtle', kw));
      }
    } else {
      kwList.appendChild(createEl('span', 'text-muted fs-sm', 'None'));
    }
    kwCard.appendChild(kwList);
    kwCol.appendChild(kwCard);
    infoGrid.appendChild(kwCol);
    detailRoot.appendChild(infoGrid);

    // Variants section
    const variantMap = item.variants && typeof item.variants === 'object' ? item.variants : null;
    const variantKeys = variantMap ? Object.keys(variantMap) : [];
    if (variantKeys.length > 0) {
      const variantsSection = createEl('div', 'mb-2');
      variantsSection.appendChild(createEl('h2', 'fs-xl fw-bold mb-0.5', 'Variants'));
      const variantsGrid = createEl('div', 'row g-1');
      for (const vKey of variantKeys) {
        const spec = variantMap[vKey] || {};
        const col = createEl('div', 'col-12 col-md-6');
        const vCard = createEl('div', 'reg-card p-1 d-flex flex-column gap-0.5');
        const vHeader = createEl(
          'div',
          'd-flex align-items-center justify-content-between gap-0.5'
        );
        vHeader.appendChild(createEl('h3', 'fs-base fw-semibold mb-0', vKey));
        vHeader.appendChild(createEl('span', 'badge bg-secondary-subtle', 'variant'));
        vCard.appendChild(vHeader);
        if (spec.description) {
          vCard.appendChild(createEl('p', 'text-muted fs-sm mb-0', spec.description));
        }
        const vCmd = `npx create-boodoo add ${item.name} --variant ${vKey}`;
        const vCmdBox = createEl('div', 'reg-cmd-box mt-auto');
        vCmdBox.appendChild(createEl('code', '', vCmd));
        const vCopyBtn = createEl('button', 'reg-copy-btn', 'Copy');
        vCopyBtn.type = 'button';
        vCopyBtn.setAttribute('data-copy', vCmd);
        vCopyBtn.setAttribute(
          'aria-label',
          `Copy install command for ${item.name} ${vKey} variant`
        );
        vCmdBox.appendChild(vCopyBtn);
        vCard.appendChild(vCmdBox);
        col.appendChild(vCard);
        variantsGrid.appendChild(col);
      }
      variantsSection.appendChild(variantsGrid);
      detailRoot.appendChild(variantsSection);
    }

    // Files table
    const filesSection = createEl('div', 'mb-2');
    filesSection.appendChild(createEl('h2', 'fs-xl fw-bold mb-0.5', 'Included Files'));
    const tableWrap = createEl('div', 'reg-table-wrap');
    const table = createEl('table', 'reg-table');
    const thead = createEl('thead');
    const headRow = createEl('tr');
    for (const colName of ['File Path', 'Stack', 'Target']) {
      headRow.appendChild(createEl('th', '', colName));
    }
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = createEl('tbody');
    for (const f of item.files || []) {
      const tr = createEl('tr');
      const pathTd = createEl('td');
      pathTd.appendChild(createEl('code', '', f.path));
      tr.appendChild(pathTd);
      tr.appendChild(createEl('td', '', f.stack));
      tr.appendChild(createEl('td', 'text-muted', f.target || 'Default'));
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    filesSection.appendChild(tableWrap);
    detailRoot.appendChild(filesSection);

    // Dependencies
    if (Array.isArray(item.dependencies) && item.dependencies.length > 0) {
      const depsCard = createEl('div', 'reg-card p-1 mb-2');
      depsCard.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Dependencies'));
      const depsList = createEl('div', 'd-flex flex-wrap gap-0.5');
      for (const dep of item.dependencies) {
        const depLink = createEl('a', 'badge bg-info-subtle text-info text-decoration-none', dep);
        depLink.href = `/registry/component.html?name=${encodeURIComponent(dep)}`;
        depsList.appendChild(depLink);
      }
      depsCard.appendChild(depsList);
      detailRoot.appendChild(depsCard);
    }

    // Versions
    if (item.versions && item.versions.length > 0) {
      const verSection = createEl('div', 'reg-card p-1 mb-2');
      verSection.appendChild(
        createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Available Versions & Rollback')
      );
      const verList = createEl('div', 'd-flex flex-wrap gap-0.5 mb-0.5');
      for (const v of item.versions) {
        const link = createEl(
          'a',
          v === item.version
            ? 'badge bg-primary text-decoration-none'
            : 'badge bg-secondary-subtle text-decoration-none',
          `v${v}`
        );
        link.href = `/registry/component.html?name=${encodeURIComponent(item.name)}&version=${encodeURIComponent(v)}`;
        verList.appendChild(link);
      }
      verSection.appendChild(verList);
      const pinCmd = `npx create-boodoo add ${item.name}@${item.version}`;
      const pinBox = createEl('div', 'reg-cmd-box');
      pinBox.appendChild(createEl('code', '', pinCmd));
      const pinCopy = createEl('button', 'reg-copy-btn', 'Copy');
      pinCopy.type = 'button';
      pinCopy.setAttribute('data-copy', pinCmd);
      pinCopy.setAttribute('aria-label', `Copy pinned install command for ${item.name}`);
      pinBox.appendChild(pinCopy);
      verSection.appendChild(pinBox);
      detailRoot.appendChild(verSection);
    }

    // Reviews & Ratings
    const reviewsSection = createEl('div', 'reg-card p-1 mb-2');
    reviewsSection.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Ratings & Reviews'));
    const reviewsList = createEl('div', 'mb-1');
    reviewsList.appendChild(createEl('p', 'text-muted fs-sm mb-0', 'Loading reviews...'));
    reviewsSection.appendChild(reviewsList);

    const reviewForm = createEl('form', 'd-flex flex-column gap-0.5');
    const ratingSelect = document.createElement('select');
    ratingSelect.id = 'review-rating';
    ratingSelect.name = 'rating';
    ratingSelect.className = 'form-select form-select-sm';
    for (let r = 5; r >= 1; r -= 1) {
      const opt = document.createElement('option');
      opt.value = String(r);
      opt.textContent = `${r} / 5`;
      ratingSelect.appendChild(opt);
    }
    const commentInput = document.createElement('textarea');
    commentInput.id = 'review-comment';
    commentInput.name = 'comment';
    commentInput.rows = 2;
    commentInput.className = 'form-control form-control-sm';
    commentInput.placeholder = 'Share usage notes or feedback...';
    const submitRow = createEl('div', 'd-flex align-items-center gap-0.5');
    const submitReviewBtn = createEl('button', 'btn btn-primary btn-sm', 'Submit Review');
    submitReviewBtn.type = 'submit';
    const reviewStatus = createEl('span', 'text-muted fs-xs');
    submitRow.appendChild(submitReviewBtn);
    submitRow.appendChild(reviewStatus);
    reviewForm.appendChild(ratingSelect);
    reviewForm.appendChild(commentInput);
    reviewForm.appendChild(submitRow);
    reviewsSection.appendChild(reviewForm);
    detailRoot.appendChild(reviewsSection);

    async function loadReviews() {
      try {
        const res = await fetch(
          `${API_BASE}/api/registry/${encodeURIComponent(item.name)}/reviews`
        );
        if (!res.ok) throw new Error('unavailable');
        const data = await res.json();
        reviewsList.textContent = '';
        if (!data.reviews || data.reviews.length === 0) {
          reviewsList.appendChild(
            createEl(
              'p',
              'text-muted fs-sm mb-0',
              'No reviews yet. Be the first to rate this component.'
            )
          );
          return;
        }
        for (const rev of data.reviews) {
          const revCard = createEl('div', 'border-bottom py-0.5');
          const revHead = createEl(
            'div',
            'd-flex justify-content-between align-items-center gap-0.5'
          );
          const authorHandle = rev.creatorId?.handle || '';
          if (authorHandle) {
            const a = createEl(
              'a',
              'fw-semibold text-decoration-none fs-sm',
              rev.creatorId?.displayName || authorHandle
            );
            a.href = `/registry/creator.html?handle=${encodeURIComponent(authorHandle)}`;
            revHead.appendChild(a);
          } else {
            revHead.appendChild(createEl('span', 'fw-semibold fs-sm', 'Anonymous'));
          }
          revHead.appendChild(createEl('span', 'badge bg-secondary-subtle', `${rev.rating}/5`));
          revCard.appendChild(revHead);
          if (rev.comment) {
            revCard.appendChild(createEl('p', 'text-muted fs-sm mb-0', rev.comment));
          }
          reviewsList.appendChild(revCard);
        }
      } catch {
        reviewsList.textContent = '';
        reviewsList.appendChild(createEl('p', 'text-muted fs-sm mb-0', 'Reviews unavailable.'));
      }
    }
    loadReviews();

    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const token = localStorage.getItem('boodoo_registry_token');
      if (!token) {
        reviewStatus.textContent = 'Sign in via CLI or token to submit a review.';
        return;
      }
      try {
        const res = await fetch(
          `${API_BASE}/api/registry/${encodeURIComponent(item.name)}/reviews`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              rating: Number(ratingSelect.value),
              comment: commentInput.value.trim(),
            }),
          }
        );
        if (!res.ok) throw new Error('Failed to submit review');
        commentInput.value = '';
        reviewStatus.textContent = 'Review saved!';
        loadReviews();
      } catch (err) {
        reviewStatus.textContent = err.message;
      }
    });

    // Report component
    const reportSection = createEl('div', 'reg-card p-1');
    reportSection.appendChild(createEl('h2', 'fs-lg fw-semibold mb-0.5', 'Report Component'));
    const reportForm = createEl('form', 'd-flex flex-column gap-0.5');
    const reasonSelect = document.createElement('select');
    reasonSelect.id = 'report-reason';
    reasonSelect.name = 'reason';
    reasonSelect.className = 'form-select form-select-sm';
    for (const [val, label] of [
      ['broken', 'Broken / Does not work'],
      ['outdated', 'Outdated for current Boodoo'],
      ['unsafe', 'Unsafe / Security issue'],
      ['other', 'Other'],
    ]) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      reasonSelect.appendChild(opt);
    }
    const detailsInput = document.createElement('input');
    detailsInput.id = 'report-details';
    detailsInput.name = 'details';
    detailsInput.type = 'text';
    detailsInput.className = 'form-control form-control-sm';
    detailsInput.placeholder = 'Optional details for moderators...';
    const reportBtnRow = createEl('div', 'd-flex align-items-center gap-0.5');
    const reportBtn = createEl('button', 'btn btn-outline-danger btn-sm', 'Submit Report');
    reportBtn.type = 'submit';
    const reportStatus = createEl('span', 'text-muted fs-xs');
    reportBtnRow.appendChild(reportBtn);
    reportBtnRow.appendChild(reportStatus);
    reportForm.appendChild(reasonSelect);
    reportForm.appendChild(detailsInput);
    reportForm.appendChild(reportBtnRow);
    reportSection.appendChild(reportForm);
    detailRoot.appendChild(reportSection);

    reportForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const token = localStorage.getItem('boodoo_registry_token');
      if (!token) {
        reportStatus.textContent = 'Sign in required to submit a report.';
        return;
      }
      try {
        const res = await fetch(
          `${API_BASE}/api/registry/${encodeURIComponent(item.name)}/reports`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              reason: reasonSelect.value,
              details: detailsInput.value.trim(),
            }),
          }
        );
        if (!res.ok) throw new Error('Failed to submit report');
        detailsInput.value = '';
        reportStatus.textContent = 'Report submitted for moderation review.';
      } catch (err) {
        reportStatus.textContent = err.message;
      }
    });
  }

  async function loadComponentDetail() {
    const params = new URLSearchParams(window.location.search);
    const name = params.get('name');

    if (!name) {
      renderDetailError('No component name was specified in the URL.');
      return;
    }

    try {
      const remoteItem = await fetchComponentDetail(name);
      if (remoteItem) {
        renderDetail(remoteItem);
        return;
      }
    } catch {
      // Fall through to local catalog fallback below
    }

    const localItem = findLocalComponent(name);
    if (localItem) {
      renderDetail(localItem);
      return;
    }

    renderDetailError(`Component "${name}" could not be found.`);
  }

  loadComponentDetail();
}
