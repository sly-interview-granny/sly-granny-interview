# Sly Granny Interview Website

This is a React single-page application hosted on GitHub Pages.

## 🌐 Live Site

**The website is live at: https://sly-interview-granny.github.io/sly-granny-interview/**

👉 **Use the live GitHub Pages URL above** - the hamburger menu and all interactive features work perfectly there!

## ⚠️ Important: Why Opening index.html Directly Doesn't Work

When you open `index.html` directly in your browser (using `file://` protocol), you'll see issues like:
- ❌ Hamburger menu not clickable
- ❌ Page appears small or broken
- ❌ Navigation doesn't work
- ❌ JavaScript features are broken

**Why?** This is a React application where:
1. JavaScript needs proper execution context (browsers restrict `file://` protocol)
2. Event handlers (like hamburger menu clicks) require the React runtime
3. External resources and routing need HTTP/HTTPS protocol

## ✅ How to View Locally (If Needed)

If you need to test locally, use a web server:

### Option 1: Python (Easiest)
```bash
python3 -m http.server 8000
```
Then open: http://localhost:8000

### Option 2: Node.js
```bash
npx serve .
```
Then open the URL shown in terminal

### Option 3: PHP
```bash
php -S localhost:8000
```
Then open: http://localhost:8000

## 🔧 Troubleshooting

### "Hamburger menu not working"
**Solution:** Don't open index.html directly. Either:
1. Use the live GitHub Pages URL (recommended)
2. Run a local web server (see options above)

### "Page looks small or broken"
**Solution:** Same as above - use HTTP/HTTPS, not file:// protocol

### "How do I test the responsive design?"
1. Open the GitHub Pages URL
2. Use browser DevTools (F12)
3. Toggle device toolbar (Ctrl+Shift+M or Cmd+Shift+M)
4. Resize the viewport to see the hamburger menu appear

## 📦 GitHub Pages Deployment

The site is automatically deployed from the `main` branch.

### To Update the Site:
1. Make changes to files
2. Commit: `git add . && git commit -m "Your message"`
3. Push: `git push`
4. Wait 1-2 minutes for GitHub Pages to rebuild

### Check Deployment Status:
```bash
gh api repos/sly-interview-granny/sly-granny-interview/pages
```

Look for `"status": "built"` in the response.

## 📱 Testing Responsive Features

The hamburger menu appears when the viewport is smaller than 1024px (the `lg:` breakpoint).

To test:
1. Open https://sly-interview-granny.github.io/sly-granny-interview/
2. Open browser DevTools (F12)
3. Click the device toolbar icon or press Ctrl+Shift+M (Cmd+Shift+M on Mac)
4. Resize to mobile/tablet size
5. Click the hamburger menu - it should open the sidebar!

## 🎯 Summary

- ✅ **Live site works perfectly:** https://sly-interview-granny.github.io/sly-granny-interview/
- ❌ **Don't open index.html directly** - it won't work properly
- ✅ **For local testing:** Use a web server (Python, Node, or PHP)
- ✅ **Hamburger menu works** on the live site when viewport is < 1024px wide
