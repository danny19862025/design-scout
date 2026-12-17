import { GALLERIES, PLATFORMS, SPECIMENS } from './data.js';

function renderSpecimen(key) {
  const specimen = SPECIMENS[key];
  if (!specimen) return;

  const cmdEl = document.getElementById('specimen-cmd');
  const badgeEl = document.getElementById('specimen-badge');
  const bodyEl = document.getElementById('specimen-body');

  cmdEl.textContent = specimen.command;
  badgeEl.textContent = specimen.badge;
  bodyEl.replaceChildren();

  for (const line of specimen.lines) {
    const row = document.createElement('div');
    row.className = `spec-line spec-${line.kind === 'swatch' ? 'value' : line.kind}`;

    if (line.kind === 'swatch' && line.hex) {
      const chip = document.createElement('span');
      chip.className = 'spec-swatch-chip';
      chip.style.backgroundColor = line.hex;
      row.appendChild(chip);
    }

    const span = document.createElement('span');
    span.textContent = line.text;
    row.appendChild(span);
    bodyEl.appendChild(row);
  }
}

function initSpecimenTabs() {
  const tabs = document.querySelectorAll('.specimen-tab');
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const other of tabs) {
        const active = other === tab;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      }
      renderSpecimen(tab.dataset.specimen);
    });
  }
  renderSpecimen('inspect');
}

function initGalleryGrid() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  for (const gallery of GALLERIES) {
    const link = document.createElement('a');
    link.className = 'gallery-item';
    link.href = gallery.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const title = document.createElement('strong');
    title.textContent = gallery.name;

    const focus = document.createElement('span');
    focus.textContent = gallery.focus;

    link.append(title, focus);
    grid.appendChild(link);
  }
}

async function copyText(button, text) {
  try {
    await navigator.clipboard.writeText(text);
    const prev = button.textContent;
    button.textContent = 'Copied';
    window.setTimeout(() => {
      button.textContent = prev;
    }, 1400);
  } catch {
    button.textContent = 'Select & copy';
  }
}

function buildCmdBox(label, command) {
  const box = document.createElement('div');
  box.className = 'cmd-box';

  const left = document.createElement('div');
  const lbl = document.createElement('span');
  lbl.className = 'cmd-box-label';
  lbl.textContent = label;

  const code = document.createElement('code');
  code.textContent = command;
  left.append(lbl, code);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'copy-btn';
  btn.textContent = 'Copy';
  btn.addEventListener('click', () => copyText(btn, command));

  box.append(left, btn);
  return box;
}

function buildPathsPanel(heading, paths) {
  const panel = document.createElement('div');
  panel.className = 'paths-panel';

  const h4 = document.createElement('h4');
  h4.textContent = heading;

  const ul = document.createElement('ul');
  for (const item of paths) {
    const li = document.createElement('li');
    li.textContent = item;
    ul.appendChild(li);
  }

  panel.append(h4, ul);
  return panel;
}

function renderPlatformDetail(platform) {
  const container = document.getElementById('platform-detail');
  if (!container) return;
  container.replaceChildren();

  const head = document.createElement('div');
  head.className = 'platform-detail-head';

  const title = document.createElement('h3');
  title.textContent = platform.name;

  const flag = document.createElement('span');
  flag.className = 'platform-flag';
  flag.textContent = platform.flag;
  head.append(title, flag);

  const trigger = document.createElement('p');
  trigger.className = 'platform-trigger';
  trigger.textContent = platform.trigger;

  const cmds = document.createElement('div');
  cmds.className = 'platform-cmds';
  cmds.append(
    buildCmdBox('Global install (this machine)', `node bin/design-scout.mjs install ${platform.flag}`),
    buildCmdBox(
      'Project install (team git repository)',
      `node bin/design-scout.mjs install ${platform.flag} --project /path/to/repo`
    )
  );

  const paths = document.createElement('div');
  paths.className = 'paths-grid';
  paths.append(
    buildPathsPanel('Global install paths', platform.globalPaths),
    buildPathsPanel('Project install paths (--project)', platform.projectPaths)
  );

  container.append(head, trigger, cmds, paths);
}

function initPlatformHub() {
  const listEl = document.getElementById('platform-list');
  if (!listEl) return;

  const buttons = [];
  for (let i = 0; i < PLATFORMS.length; i += 1) {
    const platform = PLATFORMS[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = i === 0 ? 'platform-btn is-active' : 'platform-btn';
    btn.setAttribute('aria-selected', String(i === 0));

    const label = document.createElement('span');
    label.textContent = platform.name;

    const code = document.createElement('code');
    code.textContent = platform.flag;

    btn.append(label, code);
    btn.addEventListener('click', () => {
      for (const other of buttons) {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      }
      renderPlatformDetail(platform);
    });

    buttons.push(btn);
    listEl.appendChild(btn);
  }

  renderPlatformDetail(PLATFORMS[0]);
}

function initStaticCopyButtons() {
  for (const btn of document.querySelectorAll('[data-copy-target]')) {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (target) copyText(btn, target.textContent.trim());
    });
  }
}

function initHowToVideo() {
  const video = document.getElementById('howto-video');
  const buttons = [...document.querySelectorAll('.chapter-btn')];
  if (!video || buttons.length === 0) return;

  const setActive = (time) => {
    let activeBtn = buttons[0];
    for (const btn of buttons) {
      if (time + 0.15 >= Number(btn.dataset.time)) {
        activeBtn = btn;
      }
    }
    for (const btn of buttons) {
      btn.classList.toggle('is-active', btn === activeBtn);
    }
  };

  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const start = Number(btn.dataset.time);
      video.currentTime = start;
      setActive(start);
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          btn.title = err instanceof Error ? err.message : 'Click play in the video controls';
        });
      }
    });
  }

  video.addEventListener('timeupdate', () => setActive(video.currentTime));
}

function initThemeToggle() {
  if (typeof window.__applyDesignScoutTheme === 'function') {
    window.__applyDesignScoutTheme(document.documentElement.getAttribute('data-theme') === 'dark');
  }
}

initThemeToggle();
initSpecimenTabs();
initGalleryGrid();
initPlatformHub();
initStaticCopyButtons();
initHowToVideo();
