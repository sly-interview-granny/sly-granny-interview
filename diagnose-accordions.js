// Diagnostic script to check accordion content
(function() {
    'use strict';
    
    console.log('=== ACCORDION DIAGNOSTIC SCRIPT ===');
    console.log('Running diagnostic checks...\n');
    
    function runDiagnostics() {
        // Find all accordions
        const accordions = document.querySelectorAll('[class*="MuiAccordion-root"]');
        console.log(`✓ Found ${accordions.length} accordion(s)\n`);
        
        if (accordions.length === 0) {
            console.error('❌ NO ACCORDIONS FOUND ON THIS PAGE');
            return;
        }
        
        let emptyCount = 0;
        let withContentCount = 0;
        
        accordions.forEach((accordion, index) => {
            console.log(`--- Accordion #${index + 1} ---`);
            
            const summary = accordion.querySelector('[class*="MuiAccordionSummary"]');
            const details = accordion.querySelector('[class*="MuiAccordionDetails"]');
            const collapse = accordion.querySelector('[class*="MuiCollapse"]');
            const contentElement = details || collapse;
            
            if (summary) {
                const title = summary.textContent.trim().substring(0, 60);
                console.log(`Title: "${title}..."`);
            } else {
                console.log('⚠️  No summary element found');
            }
            
            if (contentElement) {
                const contentText = contentElement.textContent.trim();
                const contentHTML = contentElement.innerHTML;
                const childCount = contentElement.children.length;
                
                console.log(`Content Element: ${contentElement.className.split(' ')[0]}`);
                console.log(`Text Length: ${contentText.length} characters`);
                console.log(`HTML Length: ${contentHTML.length} characters`);
                console.log(`Child Elements: ${childCount}`);
                
                // Check computed styles
                const styles = window.getComputedStyle(contentElement);
                console.log(`Display: ${styles.display}`);
                console.log(`Height: ${styles.height}`);
                console.log(`Max-Height: ${styles.maxHeight}`);
                console.log(`Overflow: ${styles.overflow}`);
                console.log(`Opacity: ${styles.opacity}`);
                
                if (contentText.length === 0) {
                    console.error('❌ CONTENT IS EMPTY!');
                    emptyCount++;
                } else {
                    console.log(`✓ Content exists (${contentText.length} chars)`);
                    console.log(`Preview: "${contentText.substring(0, 100)}..."`);
                    withContentCount++;
                }
            } else {
                console.error('❌ NO CONTENT ELEMENT FOUND!');
                console.log(`Details: ${details ? 'Found' : 'Not found'}`);
                console.log(`Collapse: ${collapse ? 'Found' : 'Not found'}`);
                emptyCount++;
            }
            
            console.log(''); // Empty line between accordions
        });
        
        console.log('=== SUMMARY ===');
        console.log(`Total Accordions: ${accordions.length}`);
        console.log(`With Content: ${withContentCount}`);
        console.log(`Empty/Missing Content: ${emptyCount}`);
        
        if (emptyCount > 0) {
            console.error(`\n❌ PROBLEM DETECTED: ${emptyCount} accordion(s) have no content!`);
            console.log('This is likely why accordions are not opening - there is no content to display.');
        } else {
            console.log('\n✓ All accordions have content. The issue may be with the click handlers or CSS.');
        }
    }
    
    // Run diagnostics when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runDiagnostics);
    } else {
        runDiagnostics();
    }
})();
