#!/bin/bash

echo "Replacing 'Rithwik' with 'Lorem Ipsum' and email addresses..."
echo ""

# Count files to process
total=$(find . -name "*.html" -type f | wc -l | tr -d ' ')
echo "Found $total HTML files to process"
echo ""

# Replace Rithwik (case insensitive)
echo "1. Replacing 'Rithwik' with 'Lorem Ipsum'..."
find . -name "*.html" -type f -exec sed -i '' 's/Rithwik/Lorem Ipsum/g' {} \;
find . -name "*.html" -type f -exec sed -i '' 's/rithwik/lorem ipsum/g' {} \;
find . -name "*.html" -type f -exec sed -i '' 's/RITHWIK/LOREM IPSUM/g' {} \;

# Replace email addresses
echo "2. Replacing email addresses..."
find . -name "*.html" -type f -exec sed -i '' 's/support@hellointerview\.com/support@example.com/g' {} \;
find . -name "*.html" -type f -exec sed -i '' 's/[a-zA-Z0-9._%+-]\+@hellointerview\.com/contact@example.com/g' {} \;

# Replace any other common email patterns
find . -name "*.html" -type f -exec sed -i '' 's/mailto:[a-zA-Z0-9._%+-]\+@hellointerview\.com/mailto:contact@example.com/g' {} \;

echo ""
echo "✓ Replacement complete!"
echo ""
echo "Verifying changes..."
echo "Remaining 'Rithwik' instances: $(grep -r "Rithwik" . --include="*.html" 2>/dev/null | wc -l | tr -d ' ')"
echo "Remaining '@hellointerview.com' instances: $(grep -r "@hellointerview.com" . --include="*.html" 2>/dev/null | wc -l | tr -d ' ')"
