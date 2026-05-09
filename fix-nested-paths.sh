#!/bin/bash

echo "======================================"
echo "Fixing Script Paths for Nested Files"
echo "======================================"
echo ""

# Counter for fixed files
count=0

# Process each HTML file
find . -name "*.html" -type f | while read file; do
    # Check if the file has the fix with wrong path
    if grep -q 'src="./fix-hamburger.js"' "$file"; then
        # Calculate the depth of the file (number of directories from root)
        depth=$(echo "$file" | tr -cd '/' | wc -c)
        depth=$((depth - 1))  # Subtract 1 because the path starts with ./
        
        # Build the relative path
        if [ $depth -eq 0 ]; then
            script_path="./fix-hamburger.js"
        else
            script_path=""
            for ((i=0; i<depth; i++)); do
                script_path="../$script_path"
            done
            script_path="${script_path}fix-hamburger.js"
        fi
        
        # Only update if the path needs to change
        if [ "$script_path" != "./fix-hamburger.js" ]; then
            # Replace the path
            perl -i -pe "s|src=\"./fix-hamburger.js\"|src=\"$script_path\"|g" "$file"
            count=$((count + 1))
            echo "✅ Fixed: $file (depth: $depth, path: $script_path)"
        fi
    fi
done

echo ""
echo "======================================"
echo "✓ Path Fixing Complete!"
echo "======================================"
echo "Fixed $count nested files"
echo ""
