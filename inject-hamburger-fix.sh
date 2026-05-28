#!/bin/bash

echo "======================================"
echo "Injecting Interaction Fixes"
echo "======================================"
echo ""

# Count total HTML files
total=$(find . -name "*.html" -type f | wc -l | tr -d ' ')
echo "Found $total HTML files to process"
echo ""

# Counter for processed files
count=0

# Process each HTML file
find . -name "*.html" -type f | while read file; do
    depth=$(echo "$file" | tr -cd '/' | wc -c)
    depth=$((depth - 1))

    if [ $depth -eq 0 ]; then
        script_base="./"
    else
        script_base=""
        for ((i=0; i<depth; i++)); do
            script_base="../$script_base"
        done
    fi

    hamburger_tag="<script src=\"${script_base}fix-hamburger.js\"></script>"
    accordion_tag="<script src=\"${script_base}fix-accordions.js\"></script>"

    if ! grep -q "fix-hamburger.js" "$file"; then
        perl -i -pe "s|</body>|${hamburger_tag}</body>|g" "$file"
    fi

    if ! grep -q "fix-accordions.js" "$file"; then
        perl -i -pe "s|</body>|${accordion_tag}</body>|g" "$file"
    fi

    if grep -q "fix-hamburger.js" "$file" && grep -q "fix-accordions.js" "$file"; then
        count=$((count + 1))
        echo "✅ Updated: $file"
    else
        echo "⚠️  Could not verify update: $file"
    fi
done

echo ""
echo "======================================"
echo "✓ Injection Complete!"
echo "======================================"
echo "Verified files: $count"
echo ""
echo "Next steps:"
echo "1. Test locally by serving files over http"
echo "2. Commit and push to GitHub"
echo "3. Verify on GitHub Pages"
