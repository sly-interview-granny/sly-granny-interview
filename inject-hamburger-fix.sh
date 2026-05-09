#!/bin/bash

echo "======================================"
echo "Injecting Hamburger Menu Fix"
echo "======================================"
echo ""

# Create the script tag to inject
SCRIPT_TAG='<script src="./fix-hamburger.js"></script></body>'

# Count total HTML files
total=$(find . -name "*.html" -type f | wc -l | tr -d ' ')
echo "Found $total HTML files to process"
echo ""

# Counter for processed files
count=0

# Process each HTML file
find . -name "*.html" -type f | while read file; do
    # Check if the file already has the fix
    if grep -q "fix-hamburger.js" "$file"; then
        echo "⏭️  Skipping (already has fix): $file"
    else
        # Inject the script before the closing </body> tag
        # Use perl for in-place editing that works on macOS
        perl -i -pe 's|</body>|<script src="./fix-hamburger.js"></script></body>|g' "$file"
        
        count=$((count + 1))
        echo "✅ Injected: $file"
    fi
done

echo ""
echo "======================================"
echo "✓ Injection Complete!"
echo "======================================"
echo "Processed files: $count"
echo ""
echo "Next steps:"
echo "1. Test locally by opening any HTML file"
echo "2. Commit and push to GitHub"
echo "3. Verify on GitHub Pages"
