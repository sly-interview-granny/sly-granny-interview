// Static fallbacks for interactive content in exported Hello Interview pages.
(function () {
  'use strict';

  var ACCORDION_MARK = 'data-static-accordion-fixed';
  var ZOOM_MARK = 'data-static-zoom-fixed';
  var COPY_MARK = 'data-static-copy-fixed';
  var TAB_MARK = 'data-static-tab-fixed';
  var BACK_MAIN_MARK = 'data-static-back-main-fixed';
  var LANG_MENU_ID = 'static-language-menu';
  var CODE_LANGUAGES = ['python', 'typescript', 'java', 'cpp', 'csharp', 'go'];
  var LANG_LABELS = {
    python: 'Python',
    typescript: 'TypeScript',
    java: 'Java',
    cpp: 'C++',
    csharp: 'C#',
    go: 'Go'
  };
  var TRANSITION = 'height 280ms cubic-bezier(0.4, 0, 0.2, 1), opacity 220ms ease';
  var initTimer = null;

  function hasReactClick(element) {
    var node = element;

    for (var depth = 0; node && depth < 4; depth += 1) {
      var keys = Object.keys(node);

      for (var i = 0; i < keys.length; i += 1) {
        if (keys[i].indexOf('__reactProps$') === 0) {
          var props = node[keys[i]];
          if (props && typeof props.onClick === 'function') {
            return true;
          }
        }
      }

      node = node.parentElement;
    }

    return false;
  }

  function setClass(element, className, enabled) {
    if (element && element.classList) {
      element.classList.toggle(className, enabled);
    }
  }

  function getAccordionParts(summary) {
    var root = summary.closest('[class*="MuiAccordion-root"]') || summary.closest('[data-hi-expandable]');
    var expandable = summary.closest('[data-hi-expandable]');
    var region = null;
    var collapse = null;
    var controls = summary.getAttribute('aria-controls');

    if (root && controls) {
      var regions = root.querySelectorAll('[role="region"]');
      for (var i = 0; i < regions.length; i += 1) {
        if (regions[i].id === controls) {
          region = regions[i];
          break;
        }
      }
    }

    // Some exported pages render the controlled region outside the accordion root.
    if (!region && controls) {
      region = document.getElementById(controls);
    }

    if (region) {
      collapse = region.closest('[class*="MuiCollapse-root"]') || region;
    }

    if (!collapse && root) {
      collapse = root.querySelector('[class*="MuiCollapse-root"], [class*="MuiAccordionDetails-root"]');
    }

    if (!collapse) {
      collapse = summary.nextElementSibling;
    }

    if (!collapse) {
      return null;
    }

    return {
      root: root,
      expandable: expandable,
      summary: summary,
      collapse: collapse,
      icon: (root && root.querySelector('[class*="MuiAccordionSummary-expandIconWrapper"]')) ||
        summary.querySelector('[class*="MuiAccordionSummary-expandIconWrapper"]')
    };
  }

  function isExpanded(parts) {
    if (parts.summary.getAttribute('aria-expanded') === 'true') {
      return true;
    }

    if (parts.expandable && parts.expandable.getAttribute('data-hi-expanded') === 'true') {
      return true;
    }

    return !!(parts.root && parts.root.classList && parts.root.classList.contains('Mui-expanded'));
  }

  function setAccordionMetadata(parts, expanded) {
    parts.summary.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    parts.collapse.setAttribute('aria-hidden', expanded ? 'false' : 'true');

    if (parts.expandable) {
      parts.expandable.setAttribute('data-hi-expanded', expanded ? 'true' : 'false');
    }

    setClass(parts.root, 'Mui-expanded', expanded);
    setClass(parts.summary, 'Mui-expanded', expanded);
    setClass(parts.icon, 'Mui-expanded', expanded);

    if (parts.icon) {
      parts.icon.style.transition = 'transform 220ms ease';
      parts.icon.style.transform = expanded ? 'rotate(180deg)' : 'rotate(0deg)';
    }
  }

  function applyAccordionState(parts, expanded) {
    setAccordionMetadata(parts, expanded);
    parts.collapse.style.transition = TRANSITION;
    parts.collapse.style.minHeight = '0px';

    if (expanded) {
      parts.collapse.classList.remove('MuiCollapse-hidden');
      parts.collapse.style.height = 'auto';
      parts.collapse.style.opacity = '1';
      parts.collapse.style.overflow = 'visible';
      parts.collapse.style.visibility = 'visible';
    } else {
      parts.collapse.style.height = '0px';
      parts.collapse.style.opacity = '0';
      parts.collapse.style.overflow = 'hidden';
      parts.collapse.style.visibility = 'hidden';
      parts.collapse.classList.add('MuiCollapse-hidden');
    }
  }

  function afterTransition(element, callback) {
    var done = false;

    function finish(event) {
      if (event && event.target !== element) {
        return;
      }

      if (done) {
        return;
      }

      done = true;
      element.removeEventListener('transitionend', finish);
      callback();
    }

    element.addEventListener('transitionend', finish);
    window.setTimeout(finish, 360);
  }

  function expandAccordion(parts) {
    setAccordionMetadata(parts, true);
    parts.collapse.classList.remove('MuiCollapse-hidden');
    parts.collapse.style.visibility = 'visible';
    parts.collapse.style.overflow = 'hidden';
    parts.collapse.style.transition = TRANSITION;
    parts.collapse.style.height = '0px';
    parts.collapse.style.opacity = '0';

    window.requestAnimationFrame(function () {
      parts.collapse.style.height = parts.collapse.scrollHeight + 'px';
      parts.collapse.style.opacity = '1';
    });

    afterTransition(parts.collapse, function () {
      if (parts.summary.getAttribute('aria-expanded') === 'true') {
        parts.collapse.style.height = 'auto';
        parts.collapse.style.overflow = 'visible';
      }
    });
  }

  function collapseAccordion(parts) {
    setAccordionMetadata(parts, false);
    parts.collapse.classList.remove('MuiCollapse-hidden');
    parts.collapse.style.visibility = 'visible';
    parts.collapse.style.overflow = 'hidden';
    parts.collapse.style.transition = TRANSITION;
    parts.collapse.style.height = parts.collapse.scrollHeight + 'px';
    parts.collapse.style.opacity = '1';

    window.requestAnimationFrame(function () {
      parts.collapse.style.height = '0px';
      parts.collapse.style.opacity = '0';
    });

    afterTransition(parts.collapse, function () {
      if (parts.summary.getAttribute('aria-expanded') === 'false') {
        parts.collapse.style.visibility = 'hidden';
        parts.collapse.classList.add('MuiCollapse-hidden');
      }
    });
  }

  function initAccordions() {
    var summaries = document.querySelectorAll(
      '[class*="MuiAccordionSummary-root"], [data-hi-expandable] button[aria-expanded][aria-controls]'
    );

    for (var i = 0; i < summaries.length; i += 1) {
      var summary = summaries[i];

      if (summary.hasAttribute(ACCORDION_MARK)) {
        continue;
      }

      var parts = getAccordionParts(summary);
      if (!parts) {
        continue;
      }

      summary.setAttribute(ACCORDION_MARK, 'true');
      summary.style.cursor = 'pointer';
      applyAccordionState(parts, isExpanded(parts));

      summary.addEventListener('click', function (event) {
        var currentParts = getAccordionParts(event.currentTarget);
        if (!currentParts) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();

        if (isExpanded(currentParts)) {
          collapseAccordion(currentParts);
        } else {
          expandAccordion(currentParts);
        }
      });
    }
  }

  function ensureModalStyles() {
    if (document.getElementById('static-interaction-styles')) {
      return;
    }

    var style = document.createElement('style');
    style.id = 'static-interaction-styles';
    style.textContent = [
      '.static-zoom-modal{position:fixed;inset:0;z-index:20000;background:rgba(17,24,39,.82);display:flex;align-items:center;justify-content:center;padding:24px;}',
      '.static-zoom-modal[hidden]{display:none;}',
      '.static-zoom-dialog{position:relative;max-width:min(1100px,96vw);max-height:92vh;display:flex;flex-direction:column;gap:10px;}',
      '.static-zoom-dialog img{max-width:100%;max-height:82vh;background:#fff;border-radius:8px;object-fit:contain;}',
      '.static-zoom-caption{color:#fff;font:14px/1.4 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:center;}',
      '.static-zoom-close{position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;border-radius:18px;background:#fff;color:#111827;cursor:pointer;font-size:24px;line-height:36px;}',
      '[data-static-copy-state="copied"]{outline:2px solid #299a8d;outline-offset:2px;}'
    ].join('');
    document.head.appendChild(style);
  }

  function findMediaSource(anchor) {
    var node = anchor;

    for (var depth = 0; node && depth < 8; depth += 1) {
      var object = node.querySelector && node.querySelector('object[data]');
      var img = node.querySelector && node.querySelector('img[src]');

      if (object) {
        return {
          src: object.getAttribute('data'),
          alt: object.getAttribute('aria-label') || object.getAttribute('title') || ''
        };
      }

      if (img) {
        return {
          src: img.getAttribute('src'),
          alt: img.getAttribute('alt') || img.getAttribute('aria-label') || ''
        };
      }

      node = node.parentElement;
    }

    return null;
  }

  function findCaption(anchor, fallback) {
    var node = anchor;

    for (var depth = 0; node && depth < 8; depth += 1) {
      var caption = node.querySelector && node.querySelector('[class*="MuiTypography-caption"]');
      if (caption && caption.textContent.trim()) {
        return caption.textContent.trim();
      }

      node = node.parentElement;
    }

    return fallback || '';
  }

  function closeZoomModal() {
    var modal = document.querySelector('.static-zoom-modal');
    if (modal) {
      modal.hidden = true;
      modal.remove();
      document.body.style.overflow = '';
    }
  }

  function openZoomModal(media, caption) {
    if (!media || !media.src) {
      return;
    }

    ensureModalStyles();
    closeZoomModal();

    var modal = document.createElement('div');
    var dialog = document.createElement('div');
    var closeButton = document.createElement('button');
    var image = document.createElement('img');
    var captionElement = document.createElement('div');

    modal.className = 'static-zoom-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    dialog.className = 'static-zoom-dialog';
    closeButton.className = 'static-zoom-close';
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close image preview');
    closeButton.textContent = 'x';
    image.src = media.src;
    image.alt = media.alt || caption || '';
    captionElement.className = 'static-zoom-caption';
    captionElement.textContent = caption || media.alt || '';

    dialog.appendChild(closeButton);
    dialog.appendChild(image);
    if (captionElement.textContent) {
      dialog.appendChild(captionElement);
    }
    modal.appendChild(dialog);
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';

    closeButton.addEventListener('click', closeZoomModal);
    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closeZoomModal();
      }
    });
  }

  function initImageZoom() {
    var zoomButtons = document.querySelectorAll('button[aria-label="zoom-in"]');

    for (var i = 0; i < zoomButtons.length; i += 1) {
      var button = zoomButtons[i];
      if (button.hasAttribute(ZOOM_MARK)) {
        continue;
      }

      button.setAttribute(ZOOM_MARK, 'true');
      button.addEventListener('click', function (event) {
        var media = findMediaSource(event.currentTarget);
        event.preventDefault();
        event.stopPropagation();
        openZoomModal(media, findCaption(event.currentTarget, media && media.alt));
      });
    }

    var clickableMedia = document.querySelectorAll('[data-hi-narration-skip="true"][style*="cursor"]');
    for (var j = 0; j < clickableMedia.length; j += 1) {
      var container = clickableMedia[j];
      if (container.hasAttribute(ZOOM_MARK) || !findMediaSource(container)) {
        continue;
      }

      container.setAttribute(ZOOM_MARK, 'true');
      container.addEventListener('click', function (event) {
        var target = event.target && event.target.closest ? event.target : null;
        if (target && (target.closest('a') || target.closest('button'))) {
          return;
        }

        var media = findMediaSource(event.currentTarget);
        openZoomModal(media, findCaption(event.currentTarget, media && media.alt));
      });
    }
  }

  function findCodeText(button) {
    var node = button;

    for (var depth = 0; node && depth < 8; depth += 1) {
      var code = node.querySelector && node.querySelector('pre code, pre');
      if (code) {
        return code.textContent || '';
      }

      node = node.parentElement;
    }

    return '';
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopyText(text);
      });
    }

    return fallbackCopyText(text);
  }

  function fallbackCopyText(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
    return Promise.resolve();
  }

  function markCopied(button) {
    var originalLabel = button.getAttribute('aria-label') || 'Copy';
    var originalTitle = button.getAttribute('title') || '';

    button.setAttribute('data-static-copy-state', 'copied');
    button.setAttribute('aria-label', 'Copied');
    button.setAttribute('title', 'Copied');

    window.setTimeout(function () {
      button.removeAttribute('data-static-copy-state');
      button.setAttribute('aria-label', originalLabel);
      if (originalTitle) {
        button.setAttribute('title', originalTitle);
      } else {
        button.removeAttribute('title');
      }
    }, 1100);
  }

  function initCopyButtons() {
    var copyButtons = document.querySelectorAll('button[aria-label="Copy"]');

    for (var i = 0; i < copyButtons.length; i += 1) {
      var button = copyButtons[i];
      if (button.hasAttribute(COPY_MARK)) {
        continue;
      }

      button.setAttribute(COPY_MARK, 'true');
      button.addEventListener('click', function (event) {
        var copyButton = event.currentTarget;
        var text = findCodeText(copyButton);
        if (!text) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();

        markCopied(copyButton);
        copyText(text).catch(function () {
          copyButton.setAttribute('title', 'Copy failed');
        });
      });
    }
  }

  function normalizeCode(text) {
    return String(text || '')
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t')
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\u003e/g, '>')
      .replace(/\u003c/g, '<');
  }

  function readRscStringAt(html, index, stopOnColon) {
    var chars = [];
    var i = index;
    var next;

    if (html.slice(i, i + 2) !== '\\"') {
      return { value: null, end: i };
    }

    i += 2;

    while (i < html.length) {
      if (html.charAt(i) === '\\' && i + 1 < html.length) {
        next = html.charAt(i + 1);
        if (next === '"') {
          if (i + 2 < html.length) {
            next = html.charAt(i + 2);
            if (next === ',' || next === '}' || (stopOnColon && next === ':')) {
              return { value: chars.join(''), end: i + 2 };
            }
          }
          chars.push('"');
          i += 2;
          continue;
        }
        if (next === 'n') {
          chars.push('\n');
          i += 2;
          continue;
        }
        if (next === 't') {
          chars.push('\t');
          i += 2;
          continue;
        }
        if (next === '\\') {
          if (i + 3 < html.length && html.charAt(i + 2) === '\\' && html.charAt(i + 3) === 'n') {
            chars.push('\n');
            i += 4;
            continue;
          }
          chars.push('\\');
          i += 2;
          continue;
        }
        chars.push(next);
        i += 2;
        continue;
      }

      chars.push(html.charAt(i));
      i += 1;
    }

    return { value: null, end: i };
  }

  function findLanguageBlockEnd(html, startIndex) {
    var end = html.length;
    var l;
    var lang;
    var next;

    for (l = 0; l < CODE_LANGUAGES.length; l += 1) {
      lang = CODE_LANGUAGES[l];
      next = html.indexOf('\\"' + lang + '\\":{', startIndex);
      if (next !== -1 && next < end) {
        end = next;
      }
    }

    return end;
  }

  function extractLanguageFiles(html, language) {
    var marker = '\\"' + language + '\\":{';
    var start = html.indexOf(marker);
    var files = {};
    var end;
    var i;
    var keyResult;
    var valueResult;

    if (start === -1) {
      return files;
    }

    end = findLanguageBlockEnd(html, start + marker.length);
    i = start + marker.length;

    while (i < end) {
      if (html.charAt(i) === '}') {
        break;
      }

      if (html.charAt(i) === ',') {
        i += 1;
        continue;
      }

      keyResult = readRscStringAt(html, i, true);
      if (!keyResult.value) {
        break;
      }

      i = keyResult.end;
      if (html.charAt(i) !== ':') {
        break;
      }

      i += 1;
      valueResult = readRscStringAt(html, i, false);
      if (valueResult.value === null) {
        break;
      }

      files[keyResult.value] = valueResult.value;
      i = valueResult.end;
    }

    return files;
  }

  function findPushStringEnd(html, start) {
    var pos = start;

    while (pos < html.length - 2) {
      if (
        html.charAt(pos) === '"' &&
        html.charAt(pos - 1) !== '\\' &&
        html.charAt(pos + 1) === ']' &&
        html.charAt(pos + 2) === ')'
      ) {
        return pos;
      }
      pos += 1;
    }

    return html.length;
  }

  function findInlineChunkEnd(html, start) {
    var end = html.length;
    var scriptEnd = html.indexOf('</script>', start);
    var pushEnd = findPushStringEnd(html, start);
    var slice = html.slice(start, start + 12000);
    var nextChunk = slice.search(/\n[a-z0-9]+:[A-Z]/);

    if (scriptEnd !== -1) {
      end = Math.min(end, scriptEnd);
    }
    if (pushEnd > start) {
      end = Math.min(end, pushEnd);
    }
    if (nextChunk !== -1) {
      end = Math.min(end, start + nextChunk);
    }

    return end;
  }

  function findRscChunkMatch(html, refId) {
    var pattern = new RegExp(refId + ':[A-Za-z0-9]+,', 'g');
    var match;
    var before;
    var beforeTwo;

    while ((match = pattern.exec(html)) !== null) {
      if (match.index === 0) {
        return match;
      }

      before = html.charAt(match.index - 1);
      beforeTwo = match.index > 1 ? html.charAt(match.index - 2) : '';
      if (
        before === ',' ||
        before === '{' ||
        before === '[' ||
        before === '"' ||
        before === '\\' ||
        before === '\n' ||
        (before === 'n' && beforeTwo === '\\')
      ) {
        return match;
      }
    }

    return null;
  }

  function resolveRscRef(html, ref) {
    var refId = ref.replace(/^\$/, '');
    var match = findRscChunkMatch(html, refId);
    var i;
    var pushAt;

    if (!match) {
      return '';
    }

    i = match.index + match[0].length;
    pushAt = html.indexOf('push([1,"', i);

    if (pushAt !== -1 && pushAt - i < 200) {
      i = pushAt + 'push([1,"'.length;
      return normalizeCode(html.slice(i, findPushStringEnd(html, i)));
    }

    return normalizeCode(html.slice(i, findInlineChunkEnd(html, i)));
  }

  function resolveCodeContent(html, fileName, rawValue, fallbackCode) {
    if (!rawValue || rawValue.indexOf('$') !== 0) {
      return normalizeCode(rawValue || fallbackCode || '');
    }

    if (fallbackCode) {
      return normalizeCode(fallbackCode);
    }

    return resolveRscRef(html, rawValue);
  }

  function findCodeViewerRoot(tablist) {
    var node = tablist.parentElement;
    var depth = 0;

    while (node && depth < 12) {
      if (node.querySelector && node.querySelector('pre code')) {
        return node;
      }
      node = node.parentElement;
      depth += 1;
    }

    return null;
  }

  function getTabFileName(tab) {
    var span = tab.querySelector('span');
    return span ? span.textContent.trim() : '';
  }

  function getCodeElement(root, tablist) {
    var codes;
    var i;
    var text;
    var firstAfterTablist;
    var pos;

    if (!root) {
      return null;
    }

    codes = root.querySelectorAll('pre code');
    firstAfterTablist = null;

    for (i = 0; i < codes.length; i += 1) {
      text = codes[i].textContent || '';
      pos = tablist && tablist.compareDocumentPosition(codes[i]);

      if (text.length < 80) {
        continue;
      }

      if (text.indexOf('Requirements:') === 0 || text.indexOf('Operation:') === 0 || text.indexOf('Initial:') === 0) {
        continue;
      }

      // Prefer the first substantial code block that appears after the tablist.
      if (tablist && (pos & Node.DOCUMENT_POSITION_FOLLOWING) !== 0) {
        if (
          text.indexOf('class ') !== -1 ||
          text.indexOf('import ') !== -1 ||
          text.indexOf('public ') !== -1 ||
          text.indexOf('def ') !== -1
        ) {
          return codes[i];
        }
        if (!firstAfterTablist) {
          firstAfterTablist = codes[i];
        }
      }
    }

    return firstAfterTablist || root.querySelector('pre code');
  }

  function getLanguageInput(root) {
    return root ? root.querySelector('.MuiSelect-nativeInput') : null;
  }

  function moveTabIndicator(tab) {
    var indicator = tab.querySelector('.MuiTabs-indicator');
    var tablist = tab.closest('[role="tablist"]');
    var existing;
    var width;
    var left;

    if (!tablist) {
      return;
    }

    existing = tablist.querySelector('.MuiTabs-indicator');
    if (indicator) {
      if (existing && existing !== indicator) {
        existing.remove();
      }
      return;
    }

    if (!existing) {
      existing = document.createElement('span');
      existing.className = 'MuiTabs-indicator mui-1zf8bx';
      tab.appendChild(existing);
    } else if (existing.parentElement !== tab) {
      tab.appendChild(existing);
    }

    width = tab.offsetWidth;
    left = tab.offsetLeft;
    existing.style.width = width + 'px';
    existing.style.left = left + 'px';
  }

  function setActiveTab(tab, isActive) {
    setClass(tab, 'Mui-selected', isActive);
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    tab.tabIndex = isActive ? 0 : -1;
    if (isActive) {
      moveTabIndicator(tab);
    }
  }

  function buildLanguageCache(html) {
    var cache = {};
    var i;
    var language;
    var files;
    var names;
    var n;

    for (i = 0; i < CODE_LANGUAGES.length; i += 1) {
      language = CODE_LANGUAGES[i];
      files = extractLanguageFiles(html, language);
      names = Object.keys(files);

      if (!names.length) {
        continue;
      }

      cache[language] = {};
      for (n = 0; n < names.length; n += 1) {
        cache[language][names[n]] = files[names[n]];
      }
    }

    return cache;
  }

  function resolveLanguageFiles(html, language, rawFiles, fallbackCode) {
    var resolved = {};
    var names = Object.keys(rawFiles);
    var i;
    var fileName;
    var rawValue;
    var fallback;

    for (i = 0; i < names.length; i += 1) {
      fileName = names[i];
      rawValue = rawFiles[fileName];
      fallback = rawValue && rawValue.indexOf('$') === 0 && i === 0 ? fallbackCode : '';
      resolved[fileName] = resolveCodeContent(html, fileName, rawValue, fallback);
    }

    return resolved;
  }

  function closeLanguageMenu() {
    var menu = document.getElementById(LANG_MENU_ID);
    if (menu) {
      menu.remove();
    }
  }

  function openLanguageMenu(selectRoot, languages, onPick) {
    var menu;
    var rect;
    var i;
    var button;
    var language;

    closeLanguageMenu();
    menu = document.createElement('div');
    menu.id = LANG_MENU_ID;
    menu.className = 'static-language-menu';
    rect = selectRoot.getBoundingClientRect();
    menu.style.top = rect.bottom + window.scrollY + 4 + 'px';
    menu.style.left = rect.left + window.scrollX + 'px';
    menu.style.minWidth = rect.width + 'px';

    for (i = 0; i < languages.length; i += 1) {
      language = languages[i];
      button = document.createElement('button');
      button.type = 'button';
      button.textContent = LANG_LABELS[language] || language;
      button.setAttribute('data-language', language);
      button.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        onPick(event.currentTarget.getAttribute('data-language'));
        closeLanguageMenu();
      });
      menu.appendChild(button);
    }

    document.body.appendChild(menu);
  }

  function ensureTabStyles() {
    if (document.getElementById('static-tab-styles')) {
      return;
    }

    var style = document.createElement('style');
    style.id = 'static-tab-styles';
    style.textContent = [
      '.static-language-menu{position:absolute;z-index:20001;background:#fff;border:1px solid #e5e7eb;border-radius:8px;box-shadow:0 10px 25px rgba(0,0,0,.12);padding:4px;}',
      '.static-language-menu button{display:block;width:100%;border:0;background:transparent;text-align:left;padding:8px 12px;font:14px/1.4 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#111827;cursor:pointer;border-radius:6px;}',
      '.static-language-menu button:hover{background:#f3f4f6;}',
      '[role="tab"][data-static-tab-fixed]{cursor:pointer;}'
    ].join('');
    document.head.appendChild(style);
  }

  var languageMenuListenerAdded = false;
  var backMainListenerAdded = false;

  function initCodeTablist(tablist, html) {
    var root;
    var codeElement;
    var tabs;
    var languageInput;
    var cache;
    var languages;
    var selectDisplay;
    var selectRoot;
    var currentLanguage;
    var resolvedFiles = {};
    var activeIndex = 0;

    if (tablist.hasAttribute(TAB_MARK)) {
      return;
    }

    root = findCodeViewerRoot(tablist);
    codeElement = getCodeElement(root, tablist);

    if (!root || !codeElement) {
      return;
    }

    tabs = tablist.querySelectorAll('[role="tab"]');
    if (!tabs.length) {
      return;
    }

    tablist.setAttribute(TAB_MARK, 'true');
    cache = buildLanguageCache(html);
    languages = Object.keys(cache);

    if (!languages.length) {
      return;
    }

    languageInput = getLanguageInput(root);
    selectDisplay = root.querySelector('[role="combobox"]');
    selectRoot = selectDisplay ? selectDisplay.closest('.MuiFormControl-root') || selectDisplay : null;
    currentLanguage = (languageInput && languageInput.value) || languages[0];

    if (languages.indexOf(currentLanguage) === -1) {
      currentLanguage = languages[0];
    }

    function applyTab(index) {
      var i;
      var tab;
      var fileName;
      var code;

      for (i = 0; i < tabs.length; i += 1) {
        setActiveTab(tabs[i], i === index);
      }

      tab = tabs[index];
      if (!tab) {
        return;
      }

      fileName = tab.getAttribute('data-file-name') || getTabFileName(tab);
      code = resolvedFiles[fileName];
      if (code) {
        codeElement.textContent = code;
      }
      activeIndex = index;
    }

    function applyLanguage(language) {
      var rawFiles = cache[language] || {};
      var i;
      var tab;
      var fileNames;
      var fileName;

      resolvedFiles = resolveLanguageFiles(html, language, rawFiles, codeElement.textContent);
      fileNames = Object.keys(resolvedFiles);

      for (i = 0; i < tabs.length; i += 1) {
        tab = tabs[i];
        fileName = fileNames[i];
        if (!fileName) {
          continue;
        }
        tab.setAttribute('data-file-name', fileName);
        tab.style.cursor = 'pointer';
        if (tab.querySelector('span')) {
          tab.querySelector('span').textContent = fileName;
        }
      }

      if (languageInput) {
        languageInput.value = language;
      }
      if (selectDisplay) {
        selectDisplay.textContent = LANG_LABELS[language] || language;
      }

      activeIndex = 0;
      applyTab(activeIndex);
    }

    for (var tabIndex = 0; tabIndex < tabs.length; tabIndex += 1) {
      (function (index) {
        tabs[index].addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          applyTab(index);
        });
      })(tabIndex);
    }

    if (selectRoot && languages.length > 1) {
      selectRoot.style.cursor = 'pointer';
      selectRoot.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        openLanguageMenu(selectRoot, languages, function (language) {
          currentLanguage = language;
          applyLanguage(language);
        });
      });
    }

    applyLanguage(currentLanguage);
  }

  function initCodeTabs() {
    var tablists = document.querySelectorAll('[role="tablist"]');
    var html = document.documentElement.innerHTML;
    var t;

    ensureTabStyles();

    for (t = 0; t < tablists.length; t += 1) {
      initCodeTablist(tablists[t], html);
    }

    if (!languageMenuListenerAdded) {
      languageMenuListenerAdded = true;
      document.addEventListener('click', function (event) {
        var menu = document.getElementById(LANG_MENU_ID);
        if (menu && !menu.contains(event.target) && !event.target.closest('[role="combobox"]')) {
          closeLanguageMenu();
        }
      });
    }
  }

  function initDismissButtons() {
    var dismissButtons = document.querySelectorAll('button[aria-label^="Hide "]');

    for (var i = 0; i < dismissButtons.length; i += 1) {
      var button = dismissButtons[i];
      if (button.hasAttribute('data-static-dismiss-fixed')) {
        continue;
      }

      button.setAttribute('data-static-dismiss-fixed', 'true');
      button.addEventListener('click', function (event) {
        if (hasReactClick(event.currentTarget)) {
          return;
        }

        var banner = event.currentTarget.closest('a');
        var wrapper = banner && banner.parentElement;

        event.preventDefault();
        event.stopPropagation();

        if (wrapper) {
          wrapper.style.display = 'none';
        }
      });
    }
  }

  function getMainPath() {
    var host = window.location.hostname || '';
    var segments = window.location.pathname.split('/').filter(Boolean);

    if (host.indexOf('github.io') !== -1 && segments.length) {
      return '/' + segments[0] + '/';
    }

    return '/';
  }

  function isBackToMainText(text) {
    return (text || '').replace(/\s+/g, ' ').trim().toLowerCase() === 'back to main';
  }

  function forceNavigateToMain(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    window.location.assign(getMainPath());
  }

  function initBackToMainLinks() {
    var labels = document.querySelectorAll('span, a, button, [role="button"]');
    var i;

    for (i = 0; i < labels.length; i += 1) {
      var label = labels[i];
      var text = label.textContent || '';
      var link;
      var button;
      var mainPath;

      if (!isBackToMainText(text)) {
        continue;
      }

      link = label.closest('a');
      mainPath = getMainPath();

      if (link && !link.hasAttribute(BACK_MAIN_MARK)) {
        link.setAttribute('href', mainPath);
        link.setAttribute(BACK_MAIN_MARK, 'true');
        link.addEventListener('click', forceNavigateToMain);
      }

      button = label.closest('button, [role="button"]');
      if (button && !button.hasAttribute(BACK_MAIN_MARK)) {
        button.setAttribute(BACK_MAIN_MARK, 'true');
        button.addEventListener('click', forceNavigateToMain);
      }
    }

    if (!backMainListenerAdded) {
      backMainListenerAdded = true;
      document.addEventListener(
        'click',
        function (event) {
          var node = event.target;
          var depth = 0;
          var mainPath = getMainPath();
          var anchor;

          while (node && depth < 8) {
            if (isBackToMainText(node.textContent || '')) {
              anchor = node.closest && node.closest('a');
              if (anchor) {
                anchor.setAttribute('href', mainPath);
              }
              forceNavigateToMain(event);
              return;
            }
            node = node.parentElement;
            depth += 1;
          }
        },
        true
      );
    }
  }

  function normalizePathname(pathname) {
    var normalized = pathname || '/';
    if (normalized.length > 1 && normalized.charAt(normalized.length - 1) === '/') {
      normalized = normalized.slice(0, -1);
    }
    return normalized || '/';
  }

  function initMenuLinkGuards() {
    var links = document.querySelectorAll('nav a[href], [role="navigation"] a[href]');
    var i;

    for (i = 0; i < links.length; i += 1) {
      var link = links[i];
      if (link.hasAttribute('data-static-menu-guard')) {
        continue;
      }

      link.setAttribute('data-static-menu-guard', 'true');
      link.addEventListener('click', function (event) {
        var anchor = event.currentTarget;
        var href = anchor.getAttribute('href') || '';
        var target = anchor.getAttribute('target') || '';
        var destination;
        var destinationPath;
        var destinationHash;
        var currentPath;
        var currentHash;

        if (!href || href.indexOf('javascript:') === 0 || target === '_blank') {
          return;
        }

        try {
          destination = new URL(href, window.location.href);
        } catch (error) {
          return;
        }

        if (destination.origin !== window.location.origin) {
          return;
        }

        destinationPath = normalizePathname(destination.pathname);
        destinationHash = destination.hash || '';
        currentPath = normalizePathname(window.location.pathname);
        currentHash = window.location.hash || '';

        // Prevent duplicate same-page navigation on rapid repeated clicks.
        if (destinationPath === currentPath && destinationHash === currentHash) {
          event.preventDefault();
          event.stopPropagation();
        }
      });
    }
  }

  function normalizeSectionText(text) {
    return (text || '')
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function slugifySectionText(text) {
    return (text || '')
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
  }

  function findHeadingByLabel(label) {
    var normalizedLabel = normalizeSectionText(label);
    var slugLabel = slugifySectionText(label);
    var headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    var i;
    var heading;
    var headingText;
    var headingId;

    for (i = 0; i < headings.length; i += 1) {
      heading = headings[i];
      headingText = normalizeSectionText(heading.textContent || '');
      headingId = heading.getAttribute('id') || '';

      if (headingText === normalizedLabel) {
        return heading;
      }

      if (headingId && (headingId === slugLabel || normalizeSectionText(headingId) === normalizedLabel)) {
        return heading;
      }
    }

    return null;
  }

  function findOnThisPageContainer() {
    var labels = document.querySelectorAll('p, span, div, h2, h3');
    var i;
    var text;

    for (i = 0; i < labels.length; i += 1) {
      text = (labels[i].textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (text === 'on this page') {
        return labels[i].closest('nav, section, aside, div');
      }
    }

    return null;
  }

  function initOnThisPageFallback() {
    var container = findOnThisPageContainer();
    var items;
    var i;

    if (!container || container.hasAttribute('data-static-on-this-page-fixed')) {
      return;
    }

    container.setAttribute('data-static-on-this-page-fixed', 'true');
    items = container.querySelectorAll('a, button, [role="button"], p, span, div');

    for (i = 0; i < items.length; i += 1) {
      var item = items[i];
      var label = (item.textContent || '').replace(/\s+/g, ' ').trim();
      var heading;
      var id;

      if (!label || label.toLowerCase() === 'on this page') {
        continue;
      }

      if (item.hasAttribute('data-static-toc-fixed')) {
        continue;
      }

      heading = findHeadingByLabel(label);
      if (!heading) {
        continue;
      }

      id = heading.getAttribute('id');
      if (!id) {
        id = slugifySectionText(label);
        heading.setAttribute('id', id);
      }

      if (item.tagName === 'A') {
        item.setAttribute('href', '#' + id);
      } else {
        item.style.cursor = 'pointer';
      }

      item.setAttribute('data-static-toc-fixed', 'true');
      item.addEventListener('click', function (event) {
        var targetItem = event.currentTarget;
        var targetLabel = (targetItem.textContent || '').replace(/\s+/g, ' ').trim();
        var targetHeading = findHeadingByLabel(targetLabel);
        var targetId;

        if (!targetHeading) {
          return;
        }

        targetId = targetHeading.getAttribute('id');
        if (!targetId) {
          targetId = slugifySectionText(targetLabel);
          targetHeading.setAttribute('id', targetId);
        }

        event.preventDefault();
        event.stopPropagation();
        targetHeading.scrollIntoView({ behavior: 'smooth', block: 'start' });

        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, '', '#' + targetId);
        } else {
          window.location.hash = targetId;
        }
      });
    }
  }

  function initAll() {
    initAccordions();
    initImageZoom();
    initCopyButtons();
    initCodeTabs();
    initDismissButtons();
    initBackToMainLinks();
    initMenuLinkGuards();
    initOnThisPageFallback();
  }

  function scheduleInit() {
    if (initTimer) {
      window.clearTimeout(initTimer);
    }

    initTimer = window.setTimeout(initAll, 50);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  window.addEventListener('load', initAll);
  window.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeZoomModal();
    }
  });

  if (window.MutationObserver) {
    new MutationObserver(scheduleInit).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
})();
