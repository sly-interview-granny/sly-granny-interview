#!/bin/bash

echo "=========================================="
echo "Accordion Fix Verification Script"
echo "=========================================="
echo ""

# Check if fix-accordions.js exists
echo "1. Checking if fix-accordions.js exists..."
if [ -f "fix-accordions.js" ]; then
    echo "   ✅ fix-accordions.js found"
    echo "   Size: $(wc -c < fix-accordions.js) bytes"
else
    echo "   ❌ fix-accordions.js NOT found"
    exit 1
fi
echo ""

# Check if the script is referenced in HTML files
echo "2. Checking if script is referenced in HTML files..."
script_refs=$(grep -r "fix-accordions.js" --include="*.html" . 2>/dev/null | wc -l | tr -d ' ')
if [ "$script_refs" -gt 0 ]; then
    echo "   ✅ Script referenced in $script_refs HTML files"
else
    echo "   ❌ Script NOT referenced in any HTML files"
    exit 1
fi
echo ""

# Check for MUI accordion elements in HTML files
echo "3. Checking for MUI accordion elements..."
accordion_count=$(grep -r "MuiAccordion-root" --include="*.html" . 2>/dev/null | wc -l | tr -d ' ')
if [ "$accordion_count" -gt 0 ]; then
    echo "   ✅ Found $accordion_count accordion references"
else
    echo "   ⚠️  No accordion elements found (this might be okay)"
fi
echo ""

# Check if test file exists
echo "4. Checking for test file..."
if [ -f "test-accordion.html" ]; then
    echo "   ✅ test-accordion.html found"
    echo "   You can open this file in a browser to test the accordion functionality"
else
    echo "   ⚠️  test-accordion.html not found"
fi
echo ""

# List some sample files with accordions
echo "5. Sample files with accordions:"
grep -l "MuiAccordion-root" --include="*.html" . 2>/dev/null | head -5 | while read file; do
    echo "   - $file"
done
echo ""

# Check script syntax
echo "6. Checking JavaScript syntax..."
if command -v node &> /dev/null; then
    if node -c fix-accordions.js 2>/dev/null; then
        echo "   ✅ JavaScript syntax is valid"
    else
        echo "   ❌ JavaScript syntax error detected"
        exit 1
    fi
else
    echo "   ⚠️  Node.js not found, skipping syntax check"
fi
echo ""

echo "=========================================="
echo "Verification Summary"
echo "=========================================="
echo "✅ Accordion fix is properly installed"
echo ""
echo "Next steps:"
echo "1. Open test-accordion.html in a browser"
echo "2. Click on accordion headers to test functionality"
echo "3. Check browser console for debug messages"
echo "4. Test on actual site pages"
echo ""
echo "For more information, see ACCORDION_FIX_README.md"
echo "=========================================="
