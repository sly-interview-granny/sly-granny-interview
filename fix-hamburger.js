// Fix for hamburger menu functionality - works on both local and GitHub Pages
(function() {
  'use strict';
  
  console.log('Hamburger menu fix script loaded');
  
  // Wait for DOM to be ready
  function init() {
    // Find the hamburger button
    const hamburgerButton = document.querySelector('button[aria-label="open drawer"]');
    
    // Find the sidebar/drawer - look for the nav element with the navigation content
    let sidebar = document.querySelector('nav.hidden.lg\\:block.border-r');
    
    // If not found, try alternative selector
    if (!sidebar) {
      sidebar = document.querySelector('.lg\\:block.h-full nav');
    }
    
    if (!hamburgerButton) {
      console.log('Hamburger button not found, retrying...');
      setTimeout(init, 100);
      return;
    }
    
    if (!sidebar) {
      console.log('Sidebar not found, retrying...');
      setTimeout(init, 100);
      return;
    }
    
    console.log('Hamburger menu fix initialized successfully');
    console.log('Sidebar element:', sidebar);
    
    // Create overlay for mobile menu
    let overlay = document.getElementById('mobile-menu-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'mobile-menu-overlay';
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.5);
        z-index: 1098;
        display: none;
      `;
      document.body.appendChild(overlay);
    }
    
    // Create mobile sidebar wrapper
    let mobileSidebar = document.getElementById('mobile-sidebar-wrapper');
    if (!mobileSidebar) {
      mobileSidebar = document.createElement('div');
      mobileSidebar.id = 'mobile-sidebar-wrapper';
      mobileSidebar.style.cssText = `
        position: fixed;
        top: 0;
        left: -100%;
        bottom: 0;
        width: 280px;
        max-width: 85vw;
        background-color: white;
        z-index: 1099;
        transition: left 0.3s ease-in-out;
        overflow-y: auto;
        box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
      `;
      
      // Clone the sidebar content
      const sidebarClone = sidebar.cloneNode(true);
      sidebarClone.classList.remove('lg:block', 'hidden');
      sidebarClone.style.display = 'block';
      sidebarClone.style.height = '100%';
      mobileSidebar.appendChild(sidebarClone);
      
      function getBasePathForAbsoluteLinks() {
        var segments = window.location.pathname.split('/').filter(Boolean);
        var host = window.location.hostname || '';

        // GitHub Pages project sites live under /<repo-name>/...
        if (host.indexOf('github.io') !== -1 && segments.length) {
          return '/' + segments[0];
        }

        return '';
      }

      function normalizeSidebarHref(href, basePath) {
        if (!href || href.charAt(0) !== '/' || href.indexOf('//') === 0) {
          return href;
        }

        if (!basePath) {
          return href;
        }

        if (href === '/') {
          return basePath + '/';
        }

        if (href === basePath || href.indexOf(basePath + '/') === 0) {
          return href;
        }

        return basePath + href;
      }

      // Fix all absolute links in the cloned sidebar for project-site hosting.
      const links = mobileSidebar.querySelectorAll('a[href]');
      const basePath = getBasePathForAbsoluteLinks();
      links.forEach(link => {
        const href = link.getAttribute('href');
        const normalizedHref = normalizeSidebarHref(href, basePath);
        if (normalizedHref && normalizedHref !== href) {
          link.setAttribute('href', normalizedHref);
        }
      });
      
      // Add close button
      const closeButton = document.createElement('button');
      closeButton.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="width: 24px; height: 24px;">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      `;
      closeButton.style.cssText = `
        position: absolute;
        top: 12px;
        right: 12px;
        background: white;
        border: 1px solid #e5e7eb;
        cursor: pointer;
        padding: 8px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1100;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      `;
      closeButton.setAttribute('aria-label', 'Close menu');
      closeButton.setAttribute('type', 'button');
      
      closeButton.addEventListener('click', closeMobileMenu);
      closeButton.addEventListener('mouseenter', function() {
        this.style.backgroundColor = '#f3f4f6';
      });
      closeButton.addEventListener('mouseleave', function() {
        this.style.backgroundColor = 'white';
      });
      
      mobileSidebar.insertBefore(closeButton, mobileSidebar.firstChild);
      
      document.body.appendChild(mobileSidebar);
    }
    
    function openMobileMenu() {
      console.log('Opening mobile menu');
      mobileSidebar.style.left = '0';
      overlay.style.display = 'block';
      document.body.style.overflow = 'hidden';
    }
    
    function closeMobileMenu() {
      console.log('Closing mobile menu');
      mobileSidebar.style.left = '-100%';
      overlay.style.display = 'none';
      document.body.style.overflow = '';
    }
    
    // Add click handler to hamburger button
    hamburgerButton.addEventListener('click', function(e) {
      console.log('Hamburger button clicked');
      e.preventDefault();
      e.stopPropagation();
      openMobileMenu();
    });
    
    // Add click handler to overlay
    overlay.addEventListener('click', closeMobileMenu);
    
    // Close menu on escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        closeMobileMenu();
      }
    });
    
    // Handle window resize - close menu if window becomes large
    window.addEventListener('resize', function() {
      if (window.innerWidth >= 1024) {
        closeMobileMenu();
      }
    });
    
    // Close menu when clicking on a link inside it
    mobileSidebar.addEventListener('click', function(e) {
      if (e.target.tagName === 'A') {
        closeMobileMenu();
      }
    });
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
