# How to Update Your Portfolio

Everything shown on your website lives in one file: **`content.json`**. You never need to edit the `.html`, `.css`, or `.js` files to update your text, links, projects, or certifications.

Two golden rules when editing `content.json`:
1. **Only change the text inside `"quotes"` on the right side of `:`** — leave the label names on the left (like `"title"`, `"email"`, `"stack"`) unchanged.
2. **Leave `""` empty if you do not want something shown yet** — any empty field is automatically hidden on the site.

---

## 1. Editing text in `content.json`

Open `content.json` in Notepad, VS Code, or any plain text editor, change the wording inside the quotes, and save the file.

**Example — updating your headline:**

Before:
```json
"headline": "Computer science postgraduate building software, from machine learning models to web applications and connected devices."
```

After:
```json
"headline": "Computer science postgraduate building applied AI, security, and full-stack software."
```

If you need quotation marks inside a sentence, use single quotes (`'...'`) instead of double quotes (`"..."`) so you do not accidentally break the file.

---

## 2. Filling in empty links

Your social, profile, and project links start as `""`. Paste the full web address (`https://...`) inside the quotes to make a link appear. Leave it as `""` to keep it hidden.

**Example — adding your LinkedIn and GitHub in the `"site"` section:**

Before:
```json
"email": "harini8422@gmail.com",
"profiles": [
  {"label": "LinkedIn", "url": ""},
  {"label": "GitHub", "url": ""},
  {"label": "LeetCode", "url": ""},
  {"label": "Kaggle", "url": ""},
  {"label": "HackerRank", "url": ""}
],
"resume": ""
```

After:
```json
"email": "harini8422@gmail.com",
"profiles": [
  {"label": "LinkedIn", "url": "https://www.linkedin.com/in/your-username"},
  {"label": "GitHub", "url": "https://github.com/your-username"},
  {"label": "LeetCode", "url": ""},
  {"label": "Kaggle", "url": ""},
  {"label": "HackerRank", "url": ""}
],
"resume": ""
```

The same rule applies to `"github"` and `"demo"` inside each project in `"projects"`.

---

## 3. Adding a project

Find the `"projects": [ ... ]` list in `content.json`. Copy an existing project block `{ ... }`, put a **comma** after the previous project's closing `}`, and paste your new project block before the closing `]`.

Give `"id"` a short lowercase name with hyphens and no spaces (this is used for links like `work.html#my-project`).

**Example — adding a new project after `"carbon-footprint"`:**

```json
    {
      "id": "carbon-footprint",
      "title": "Carbon Footprint Monitoring System",
      "stack": ["Arduino IDE", "Python", "ThingSpeak"],
      "short": "An IoT system that measures the carbon dioxide released by an electronic application.",
      "problem": "The carbon dioxide released by an electronic application is hard to see without measurement.",
      "built": "An IoT system that collects readings with Arduino, analyses them in Python and sends them to ThingSpeak for monitoring over time.",
      "result": "The amount of carbon dioxide released by an electronic application.",
      "github": "",
      "demo": ""
    },
    {
      "id": "network-monitor",
      "title": "Local Network Traffic Monitor",
      "stack": ["Python", "SQLite"],
      "short": "Logs and summarises packet activity on a small local network.",
      "problem": "Unusual local traffic spikes are hard to spot from raw logs alone.",
      "built": "A Python script that captures basic traffic counts and stores hourly summaries in SQLite.",
      "result": "Clear daily summaries of active hosts and traffic volume.",
      "github": "https://github.com/your-username/network-monitor",
      "demo": ""
    }
```

Notice the comma between the two `{ ... }` blocks, and **no comma** after the last one.

---

## 4. Adding a certification

Find `"certifications"` in `content.json`. Certifications are grouped by topic (`"AI and machine learning"` or `"Security and networking"`). Add a new `{ "name": ..., "issuer": ..., "year": ... }` entry inside the `"items"` list of the matching group.

**Example — adding a new certificate under `"Security and networking"`:**

```json
    {"group": "Security and networking", "items": [
      {"name": "Practical Network Defense", "issuer": "Coursera", "year": "2026"},
      {"name": "Generative AI: Boost Your Cybersecurity Career", "issuer": "Coursera", "year": "2026"},
      {"name": "Demystifying Networks", "issuer": "NPTEL", "year": "2025"},
      {"name": "Google Cybersecurity Professional Certificate", "issuer": "Coursera", "year": "2024"}]}
```

Remember to put a comma between items, and no comma after the final item in `"items"`.

---

## 5. Adding your resume PDF

1. Copy your PDF file directly into your portfolio folder (the same folder as `index.html` and `content.json`). Use a simple filename with no spaces, such as `Harini-K-Resume.pdf`.
2. In `content.json`, under `"site"`, put that exact filename in `"resume"`.

**Example:**

```json
"resume": "Harini-K-Resume.pdf"
```

Once saved, a **Resume** link will automatically appear in the Home intro and the footer on every page. When you update your resume later, just replace the PDF file with the same name.

---

## 6. Previewing your site locally

Because the browser needs a local web server to read `content.json`, **double-clicking `index.html` will show a loading error instead of your content**. Always preview using a quick local server:

1. Open Command Prompt or PowerShell inside your `portfolio` folder.
2. Run:

```powershell
python -m http.server
```

3. Open your browser and go to: `http://localhost:8000`
4. Refresh the page whenever you edit `content.json`.
5. When you are done previewing, go back to the terminal window and press `Ctrl + C` to stop the server.

---

## 7. Checking `content.json` for mistakes

If the page looks blank or shows an error message after an edit, there is usually a tiny typo in `content.json` (like a missing comma, an extra comma at the end of a list, or a missing `"`).

You can check the file in two easy ways:

**Option A — in your terminal (inside the `portfolio` folder):**

```powershell
python -m json.tool content.json > $null
```

- If nothing prints (or you see no error), your JSON is valid.
- If there is a mistake, Python prints the exact line and column number where the problem is.

*(Example error output: `Expecting ',' delimiter: line 28 column 5` means line 27 or 28 is missing a comma.)*

**Option B — in your browser:**
Copy the contents of `content.json` and paste it into a free validator like `https://jsonlint.com`, then click **Validate JSON** to highlight the exact line with a mistake.

---

## 8. Publishing your site

Your site has no build step—you publish the whole `portfolio` folder just as it is. Make sure `index.html`, `work.html`, `about.html`, `404.html`, `style.css`, `site.js`, `content.json`, `favicon.svg`, and the `fonts` folder are all included.

### Option A: Netlify (drag and drop — fastest)

1. Sign in at `https://app.netlify.com` and open **Sites** (or go directly to `https://app.netlify.com/drop`).
2. Drag your entire `portfolio` folder from File Explorer onto the upload box on the page.
3. Netlify will publish the site in a few seconds and give you a live `https://....netlify.app` link.
4. **To update later:** Open your site in Netlify, go to the **Deploys** tab, and drag the updated `portfolio` folder onto the deploy area again.

### Option B: GitHub Pages

1. Sign in at `https://github.com` and create a new **Public** repository (for example, `portfolio` or `yourusername.github.io`).
2. Click **uploading an existing file**, drag all files from your `portfolio` folder—**including the `fonts` folder**—into the upload box, and click **Commit changes**.
   *(Tip: Check on GitHub that you see a `fonts` folder containing the `.woff2` files alongside `index.html` and `content.json`.)*
3. In your repository, go to **Settings** → **Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
5. Wait 1–2 minutes and refresh the **Pages** settings screen to see your live website link.
6. **To update later:** Open `content.json` in your GitHub repository, click the pencil icon to edit (or upload your updated `content.json`), and click **Commit changes**. Your site updates automatically in about a minute.

