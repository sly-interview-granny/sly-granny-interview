// Fix for MUI Accordion functionality - makes accordions clickable
(function() {
  'use strict';
  
  console.log('Accordion fix script loaded');
  
  function initAccordions() {
    // Find all accordion summary elements (the clickable headers)
    const accordionSummaries = document.querySelectorAll('[class*="MuiAccordionSummary-root"]');
    
    if (accordionSummaries.length === 0) {
      console.log('No accordions found');
      return;
    }
    
    console.log(`Found ${accordionSummaries.length} accordion headers`);
    
    accordionSummaries.forEach((summary) => {
      // Skip if already has click handler
      if (summary.dataset.accordionFixed) {
        return;
      }
      
      // Mark as fixed
      summary.dataset.accordionFixed = 'true';
      
      // Make it look clickable
      summary.style.cursor = 'pointer';
      
      // Add click handler
      summary.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        // Find the parent accordion
        const accordion = this.closest('[class*="MuiAccordion-root"]');
        if (!accordion) return;
        
        // Find the details/content section
        const details = accordion.querySelector('[class*="MuiAccordionDetails"]');
        const collapse = accordion.querySelector('[class*="MuiCollapse"]');
        
        if (!details && !collapse) return;
        
        const contentElement = details || collapse;
        
        // Check current state
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        
        // Toggle state
        if (isExpanded) {
          // Collapse
          this.setAttribute('aria-expanded', 'false');
          accordion.classList.remove('Mui-expanded');
          contentElement.style.maxHeight = '0';
          contentElement.style.overflow = 'hidden';
          contentElement.style.opacity = '0';
          contentElement.style.transition = 'max-height 0.3s ease, opacity 0.3s ease';
          
          // Rotate the expand icon if it exists
          const expandIcon = this.querySelector('[class*="MuiAccordionSummary-expandIcon"]');
          if (expandIcon) {
            expandIcon.style.transform = 'rotate(0deg)';
            expandIcon.style.transition = 'transform 0.3s ease';
          }
        } else {
          // Expand
          this.setAttribute('aria-expanded', 'true');
          accordion.classList.add('Mui-expanded');
          
          // Get the full height
          contentElement.style.maxHeight = 'none';
          contentElement.style.overflow = 'visible';
          const fullHeight = contentElement.scrollHeight;
          contentElement.style.maxHeight = '0';
          
          // Trigger reflow
          contentElement.offsetHeight;
          
          // Animate to full height
          contentElement.style.maxHeight = fullHeight + 'px';
          contentElement.style.opacity = '1';
          contentElement.style.transition = 'max-height 0.3s ease, opacity 0.3s ease';
          
          // After animation, set to auto for dynamic content
          setTimeout(() => {
            if (this.getAttribute('aria-expanded') === 'true') {
              contentElement.style.maxHeight = 'none';
            }
          }, 300);
          
          // Rotate the expand icon if it exists
          const expandIcon = this.querySelector('[class*="MuiAccordionSummary-expandIcon"]');
          if (expandIcon) {
            expandIcon.style.transform = 'rotate(180deg)';
            expandIcon.style.transition = 'transform 0.3s ease';
          }
        }
        
        console.log('Accordion toggled:', isExpanded ? 'collapsed' : 'expanded');
      });
    });
    
    // Initialize all accordions to collapsed state
    accordionSummaries.forEach((summary) => {
      const accordion = summary.closest('[class*="MuiAccordion-root"]');
      if (!accordion) return;
      
      const details = accordion.querySelector('[class*="MuiAccordionDetails"]');
      const collapse = accordion.querySelector('[class*="MuiCollapse"]');
      const contentElement = details || collapse;
      
      if (contentElement) {
        const isExpanded = summary.getAttribute('aria-expanded') === 'true';
        if (!isExpanded) {
          contentElement.style.maxHeight = '0';
          contentElement.style.overflow = 'hidden';
          contentElement.style.opacity = '0';
        }
      }
    });
    
    console.log('Accordions initialized successfully');
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAccordions);
  } else {
    initAccordions();
  }
})();
