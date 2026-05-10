// Static fallbacks for interactive content in exported Hello Interview pages.
(function () {
  'use strict';

  var ACCORDION_MARK = 'data-static-accordion-fixed';
  var ZOOM_MARK = 'data-static-zoom-fixed';
  var COPY_MARK = 'data-static-copy-fixed';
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

    if (region) {
      collapse = region.closest('[class*="MuiCollapse-root"]') || region;
    }

    if (!collapse && root) {
      collapse = root.querySelector('[class*="MuiCollapse-root"], [class*="MuiAccordionDetails-root"]');
    }

    if (!collapse) {
      return null;
    }

    return {
      root: root,
      expandable: expandable,
      summary: summary,
      collapse: collapse,
      icon: root ? root.querySelector('[class*="MuiAccordionSummary-expandIconWrapper"]') : null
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

  function initAll() {
    initAccordions();
    initImageZoom();
    initCopyButtons();
    initDismissButtons();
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
