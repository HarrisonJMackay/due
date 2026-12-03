# Due: Running the App

Due is a Flask web app for managing clients and invoices. It stores its data in JSON files under `data/`, so no database is needed.

## Requirements

- **Python 3.12 or newer.** `app.py` puts double quotes inside an f-string, which older versions reject with a syntax error.
- pip and the `venv` module. These come with Python. On Debian/Ubuntu you may need `sudo apt install python3-venv`.

## 1. Get the code

```bash
git clone <repo-url> due
cd due
```

If you already have the folder, `cd` into it. Run every command below from the project root, the folder that contains `app.py`. The app opens `./data/...` by relative path, so it fails if you start it from anywhere else.

## 2. Create a virtual environment and install dependencies

```bash
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## 3. Create the `.env` file

The session cookie is signed with `SECRET_KEY`. `.env` is git-ignored, so a fresh clone won't have one. Create it in the project root:

```bash
python3 -c "import secrets; print('SECRET_KEY=' + secrets.token_hex(32))" > .env
```

If `SECRET_KEY` is missing, the pages still load, but login fails because Flask can't create a session.

## 4. Start the server

Either run the helper script:

```bash
./run.sh                     # first time: chmod +x compile.sh
```

or run Flask directly, with the virtual environment active:

```bash
flask --app app --debug run
```

Both start the server in debug mode at **http://127.0.0.1:5000**. Debug mode is for local development only. Press `Ctrl+C` to stop the server.

If port 5000 is taken (on macOS, AirPlay Receiver uses it), add `--port 5001` and open that port instead.

## 5. Log in

Open http://127.0.0.1:5000 and go to **/login**. There are two sample accounts:

| Account | Email           |Password
|---------|-----------------|-----------
| User 1  | `user1@test.ca` |`$User1@11`
| User 2  | `user2@test.ca` |`$User2@22`

Passwords are stored only as scrypt hashes in `data/clients/clients.json`. The login form only accepts passwords that are at least 8 characters long and include an uppercase letter, a lowercase letter, a digit and a symbol.

To set a new password for an account, replace that account's `"password"` value with a fresh hash:

```bash
python3 -c "from werkzeug.security import generate_password_hash as h; print(h('NewPass123!'))"
```

You may also create a new account to test features by going through the "sign up" process.

## 6. Using the app

- **Dashboard** (`/dashboard`): your clients appear as tabs. Click a tab to see that client's invoices.
- **New client** (`/new_client`): name and email are required.
- **New invoice** (`/new_invoice`): pick a client, set the dates and add line items. The server assigns the invoice number.
- Deleting a client also deletes that client's invoices.

Changes are written straight to `data/users/<user_id>/`. To reset evrything run:  
`git reset --hard HEAD
git clean -fd`

## Troubleshooting

| Symptom | Fix |
|---|---|
| `SyntaxError: f-string: expecting '}'` | Your Python is older than 3.12. Upgrade it. |
| `ModuleNotFoundError: flask` / `dotenv` | Activate `.venv` (step 2). |
| Login always fails or kicks you back to `/login` | Check that `.env` exists and contains `SECRET_KEY` (step 3). |
| `FileNotFoundError: ./data/...` | Start the server from the project root. |
| `Address already in use` | Use `--port 5001`. |
