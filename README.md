# Daily Client Follow-up Planner

A responsive daily follow-up to-do website. It supports account sign-in, cloud-saved tasks, due dates/times, remarks, completion, editing, deletion, and a carry-forward view for overdue unfinished tasks.

## What "carry forward" means here
Uncompleted tasks are not silently changed or duplicated. If their due date is before today, they remain visible under **Pending + overdue** and are labelled **Carried forward** until you complete them or move them to tomorrow. This preserves the original follow-up date in your history.

## 1. Create the cloud database
1. Create a project at https://supabase.com/.
2. In the Supabase project, open **SQL Editor**.
3. Open `supabase.sql` from this folder, copy all its contents, paste into SQL Editor and run it.
4. Open **Project Settings → API** (or API Keys, depending on dashboard version).
5. Copy the **Project URL** and the **anon/public key**. Do not copy the `service_role` key.

## 2. Connect the website
1. Open `app.js`.
2. Replace `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE` with your Project URL.
3. Replace `PASTE_YOUR_SUPABASE_ANON_KEY_HERE` with your anon/public key.
4. Save the file.

The anon/public key is designed for browser use when Row Level Security is enabled. The SQL in this project enables RLS and restricts each signed-in user to their own tasks. Never expose a service_role/secret key in browser code.

## 3. Test on your computer
You can open `index.html` in a browser for a quick test. For a more reliable local test, run a simple local web server from this folder:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## 4. Publish it online
### Netlify (simple static hosting)
1. Sign in at https://www.netlify.com/.
2. Choose **Add new site → Deploy manually**.
3. Drag the complete project folder (after editing `app.js`) into the upload area.
4. Netlify will provide a public `*.netlify.app` address.
5. In Supabase Authentication settings, configure the site's URL and allowed redirect URLs to include your deployed website URL.

You can connect a custom domain later. Hosting and domain are separate: Netlify hosts the files; a domain is the address people type.

## Features
- Email/password account creation and sign-in
- Add, edit and delete follow-up tasks
- Client name, mobile, task, date, time and remarks
- Mark tasks complete or pending
- Move an unfinished task to tomorrow
- Overdue unfinished tasks remain visible as carried forward
- Filters for active, all and completed tasks
- Responsive layout for phone and computer
- Per-user database security through Supabase Row Level Security

## Important
- This starter app uses Supabase Auth email/password. Depending on your Supabase email-confirmation settings, a new account may need to confirm its email before signing in.
- If you use customer personal data, protect your login, restrict access, and follow applicable privacy requirements. Do not enter sensitive personal or financial information unless you have an appropriate lawful basis and safeguards.
- This project is a starter implementation, not yet deployed or connected to your Supabase project. You must complete the setup steps above before the login and cloud database work.
