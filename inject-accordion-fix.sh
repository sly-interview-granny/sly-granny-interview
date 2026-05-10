#!/bin/bash

echo "======================================"
echo "Injecting Accordion Fix Script"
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
    # Check if the file already has the accordion fix
    if grep -q "fix-accordions.js" "$file"; then
        echo "⏭️  Skipping (already has fix): $file"
    else
        # Calculate the depth of the file (number of directories from root)
        depth=$(echo "$file" | tr -cd '/' | wc -c)
        depth=$((depth - 1))  # Subtract 1 because the path starts with ./
        
        # Build the relative path
        if [ $depth -eq 0 ]; then
            script_path="./fix-accordions.js"
        else
            script_path=""
            for ((i=0; i<depth; i++)); do
                script_path="../$script_path"
            done
            script_path="${script_path}fix-accordions.js"
        fi
        
        # Inject the script before the closing </body> tag with correct relative path
        perl -i -pe "s|</body>|<script src=\"$script_path\"></script></body>|g" "$file"
        
        count=$((count + 1))
        echo "✅ Injected: $file (path: $script_path)"
    fi
done

echo ""
echo "======================================"
echo "✓ Injection Complete!"
echo "======================================"
echo "Processed files: $count"
echo ""
echo "Next steps:"
echo "1. Test locally by opening pages with accordions (e.g., faq.html)"
echo "2. Commit and push to GitHub"
echo "3. Verify on GitHub Pages"
