# Clarks Amer - ODC & Comp Off App

## Step 1: Google Sheet + Apps Script
1. Nayi Google Sheet banayein (naam: ODC App).
2. Extensions > Apps Script. `Code.gs` ka poora code paste karein. (Optional: Project Settings me "Show appsscript.json" ON karke `appsscript.json` bhi paste karein.)
3. Function dropdown se **setup** select karke Run karein (permission Allow karein). Teen sheets headers ke saath ban jayengi.
4. Deploy > New deployment > Web app > Execute as: **Me**, Who has access: **Anyone** > Deploy. Web App URL copy karein.

## Step 2: GitHub
1. Naya repo banayein, is zip ki files upload karein (index.html, README.md, .nojekyll).
2. `index.html` me `PASTE_YOUR_WEB_APP_URL_HERE` ki jagah Web App URL daalein.
3. Settings > Pages > Branch: main, folder: / (root) > Save. Link: `https://<username>.github.io/<repo>/`

## Sheet Headers
**Staff:** Emp ID | Name | Department | Designation | Mobile | Joining Date | Weekly Off | Shift | Address | Status
**ODC_Entries:** Entry ID | Timestamp | Emp ID | Staff Name | Date | In Time | Out Time | Total Hrs | Duty | Amount | Remarks
**Adjustment_Entries:** Entry ID | Timestamp | Emp ID | Staff Name | Date | In Time | Out Time | Total Hrs | Duty | Type | Remarks

Rule: 8 Hrs = 1 Duty. ODC rate = Rs 500 / 8 hrs. Staff sheet me naye employees add karein, app me turant dikhenge. Code.gs update karne par "Manage deployments" se new version deploy karein.
