// =====================================================================
// BOODOO — Markdown & Rich Text Component
// Zero-dependency, lightweight, safe Markdown renderer with XSS protection
// Supports headings, bold/italic, links, code blocks, lists, quotes, tables.
// =====================================================================

import { escapeHtml, triggerEvent } from './util.js';

export class Markdown {
  static render(markdownText = '') {
    if (typeof markdownText !== 'string') return '';
    let md = markdownText.replace(/\r\n/g, '\n');

    // Placeholders map for code blocks, inline code, and links to protect them from text escaping
    const placeholders = [];
    const createPlaceholder = (replacementHtml) => {
      const id = `@@BOODOOMDPH${placeholders.length}@@`;
      placeholders.push({ id, html: replacementHtml });
      return id;
    };

    // 1. Code blocks (extract & escape code contents safely)
    md = md.replace(/```([a-z0-9_-]*)\n([\s\S]*?)```/gi, (_, lang, code) => {
      const codeHtml = `<pre class="boodoo-code-block"><code class="language-${escapeHtml(lang)}">${escapeHtml(code.trim())}</code></pre>`;
      return createPlaceholder(codeHtml);
    });

    // 2. Inline code (extract & escape code contents safely)
    md = md.replace(/`([^`]+)`/g, (_, code) => {
      const inlineCodeHtml = `<code class="boodoo-inline-code">${escapeHtml(code)}</code>`;
      return createPlaceholder(inlineCodeHtml);
    });

    // 3. Safe Links (only http, https, mailto, relative, and anchor protocols)
    md = md.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
      const trimmed = href.trim();
      const isSafe = /^(https?:|\/(?![/\\])|#|mailto:)/i.test(trimmed);
      const safeHref = isSafe ? escapeHtml(trimmed) : '#';
      const linkHtml = `<a href="${safeHref}" class="boodoo-link" rel="noopener noreferrer"><span>${escapeHtml(label)}</span></a>`;
      return createPlaceholder(linkHtml);
    });

    // 4. Escape all remaining raw HTML characters in the user Markdown text to prevent XSS
    md = escapeHtml(md);

    // 5. Blockquotes
    md = md.replace(/^&gt;\s+(.+)$/gm, (_, quote) => {
      return `<blockquote class="boodoo-blockquote"><p><span>${quote}</span></p></blockquote>`;
    });

    // 6. Headings (H1 to H6)
    md = md.replace(/^(#{1,6})\s+(.+)$/gm, (_, hashes, text) => {
      const level = hashes.length;
      return `<h${level}><span>${text}</span></h${level}>`;
    });

    // 7. Unordered lists
    md = md.replace(/^[-*+]\s+(.+)$/gm, '<li><span>$1</span></li>');
    md = md.replace(/(<li><span>.*<\/span><\/li>\n?)+/g, '<ul class="boodoo-list">$&</ul>');

    // 8. Bold & Italic (escaped text preserves markup delimiters)
    md = md.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    md = md.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    md = md.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    md = md.replace(/_([^_]+)_/g, '<em>$1</em>');

    // 9. Paragraphs: Wrap lines that aren't already wrapped in block elements
    const lines = md.split('\n');
    const result = [];
    let pBuffer = [];

    const flushP = () => {
      if (pBuffer.length > 0) {
        result.push(`<p><span>${pBuffer.join(' ')}</span></p>`);
        pBuffer = [];
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        flushP();
      } else if (/^<(h[1-6]|ul|ol|pre|blockquote|div|p)/i.test(trimmed)) {
        flushP();
        result.push(trimmed);
      } else {
        pBuffer.push(trimmed);
      }
    }
    flushP();

    let output = result.join('\n');

    // 10. Restore protected placeholders safely (avoid $-pattern interpretation)
    for (const ph of placeholders) {
      output = output.split(ph.id).join(ph.html);
    }

    return output;
  }

  constructor(element, options = {}) {
    this._element = typeof element === 'string' ? document.querySelector(element) : element;
    if (!this._element) return;

    this._options = {
      content:
        options.content ||
        this._element.getAttribute('data-content') ||
        this._element.textContent ||
        '',
      editable: options.editable || false,
      ...options,
    };

    this._init();
  }

  _init() {
    this._element.classList.add('boodoo-markdown');
    this.setContent(this._options.content);

    if (this._options.editable) {
      this._element.setAttribute('contenteditable', 'true');
      this._onInput = () => {
        triggerEvent(this._element, 'boodoo:markdown:change', {
          html: this._element.innerHTML,
        });
      };
      this._element.addEventListener('input', this._onInput);
    }
  }

  setContent(text) {
    this._content = text;
    this._element.innerHTML = Markdown.render(text);
    triggerEvent(this._element, 'boodoo:markdown:rendered', {
      markdown: text,
    });
  }

  dispose() {
    if (this._element) {
      if (this._onInput) {
        this._element.removeEventListener('input', this._onInput);
      }
      this._element.classList.remove('boodoo-markdown');
    }
  }
}

export class MarkdownEditor {
  constructor(element, options = {}) {
    this._element = typeof element === 'string' ? document.querySelector(element) : element;
    if (!this._element) return;

    this._options = {
      value: options.value || this._element.getAttribute('data-value') || '',
      placeholder: options.placeholder || 'Write markdown...',
      name: options.name || 'markdownContent',
      id: options.id || `boodoo-md-editor-${Math.random().toString(36).slice(2, 9)}`,
      ...options,
    };
    this._previewMode = false;
    this._buildUI();
    this._bindEvents();
  }

  _buildUI() {
    this._element.classList.add('boodoo-md-editor');
    const toolbar = document.createElement('div');
    toolbar.className = 'boodoo-md-toolbar';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'Markdown formatting');

    const actions = [
      { key: 'bold', icon: 'hi-bold', label: 'Bold (Ctrl+B)', wrap: ['**', '**'] },
      { key: 'italic', icon: 'hi-italic', label: 'Italic (Ctrl+I)', wrap: ['_', '_'] },
      { key: 'heading', icon: 'hi-heading', label: 'Heading', prefix: '## ' },
      { key: 'code', icon: 'hi-code', label: 'Inline code', wrap: ['`', '`'] },
      { key: 'link', icon: 'hi-link', label: 'Link (Ctrl+K)', wrap: ['[', '](https://)'] },
      { key: 'list', icon: 'hi-list', label: 'Bullet list', prefix: '- ' },
      { key: 'preview', icon: 'hi-eye', label: 'Toggle preview', togglePreview: true },
    ];

    actions.forEach((act) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'boodoo-md-btn';
      btn.setAttribute('data-md-action', act.key);
      btn.setAttribute('aria-label', act.label);
      if (act.togglePreview) btn.setAttribute('aria-pressed', 'false');
      const icon = document.createElement('i');
      icon.className = act.icon;
      icon.setAttribute('aria-hidden', 'true');
      btn.appendChild(icon);
      toolbar.appendChild(btn);
    });

    this._textarea = document.createElement('textarea');
    this._textarea.className = 'boodoo-md-textarea form-control';
    this._textarea.id = this._options.id;
    this._textarea.name = this._options.name;
    this._textarea.placeholder = this._options.placeholder;
    this._textarea.setAttribute('aria-label', 'Markdown editor');
    this._textarea.value = this._options.value;

    this._preview = document.createElement('div');
    this._preview.className = 'boodoo-md-preview boodoo-markdown d-none';
    this._preview.setAttribute('aria-live', 'polite');

    this._element.innerHTML = '';
    this._element.appendChild(toolbar);
    this._element.appendChild(this._textarea);
    this._element.appendChild(this._preview);
    this._toolbar = toolbar;
    this._actions = actions;
  }

  _bindEvents() {
    this._onToolbarClick = (e) => {
      const btn = e.target.closest('[data-md-action]');
      if (!btn) return;
      const act = this._actions.find((a) => a.key === btn.getAttribute('data-md-action'));
      if (!act) return;
      if (act.togglePreview) {
        this.togglePreview();
        btn.setAttribute('aria-pressed', String(this._previewMode));
      } else if (act.wrap) {
        this._wrapSelection(act.wrap[0], act.wrap[1]);
      } else if (act.prefix) {
        this._prefixLine(act.prefix);
      }
    };

    this._onKeyDown = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'b') {
        e.preventDefault();
        this._wrapSelection('**', '**');
      } else if (k === 'i') {
        e.preventDefault();
        this._wrapSelection('_', '_');
      } else if (k === 'k') {
        e.preventDefault();
        this._wrapSelection('[', '](https://)');
      }
    };

    this._onInput = () => {
      triggerEvent(this._element, 'boodoo:markdown-editor:change', {
        value: this._textarea.value,
      });
    };

    this._toolbar.addEventListener('click', this._onToolbarClick);
    this._textarea.addEventListener('keydown', this._onKeyDown);
    this._textarea.addEventListener('input', this._onInput);
  }

  _wrapSelection(before, after) {
    const el = this._textarea;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const selected = el.value.slice(start, end) || 'text';
    el.value = el.value.slice(0, start) + before + selected + after + el.value.slice(end);
    el.focus();
    el.setSelectionRange(start + before.length, start + before.length + selected.length);
    this._onInput();
  }

  _prefixLine(prefix) {
    const el = this._textarea;
    const start = el.selectionStart ?? 0;
    const lineStart = el.value.lastIndexOf('\n', start - 1) + 1;
    el.value = el.value.slice(0, lineStart) + prefix + el.value.slice(lineStart);
    el.focus();
    this._onInput();
  }

  togglePreview(force) {
    this._previewMode = typeof force === 'boolean' ? force : !this._previewMode;
    if (this._previewMode) {
      this._preview.innerHTML = Markdown.render(this._textarea.value);
      this._textarea.classList.add('d-none');
      this._preview.classList.remove('d-none');
    } else {
      this._preview.classList.add('d-none');
      this._textarea.classList.remove('d-none');
    }
  }

  getValue() {
    return this._textarea ? this._textarea.value : '';
  }

  setValue(val = '') {
    if (!this._textarea) return;
    this._textarea.value = val;
    if (this._previewMode) {
      this._preview.innerHTML = Markdown.render(val);
    }
  }

  dispose() {
    if (this._toolbar && this._onToolbarClick) {
      this._toolbar.removeEventListener('click', this._onToolbarClick);
    }
    if (this._textarea) {
      if (this._onKeyDown) this._textarea.removeEventListener('keydown', this._onKeyDown);
      if (this._onInput) this._textarea.removeEventListener('input', this._onInput);
    }
    if (this._element) {
      this._element.classList.remove('boodoo-md-editor');
    }
  }
}
