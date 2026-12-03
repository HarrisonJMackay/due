import json
import os
from flask import Flask, jsonify, request, session, redirect
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv 

load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY']= os.environ.get('SECRET_KEY')

def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

@app.before_request
def require_login():
    if 'user_id' in session:
        return
    if request.path in ('/dashboard', '/invoice', '/new_client', '/new_invoice'):
        return redirect('/login')
    if request.path.startswith('/api/'):
        return jsonify({'error': 'Not logged in'}), 401

@app.route("/")
def home():
    return app.send_static_file('html/home.html')

@app.route("/login")
def login():
    return app.send_static_file('html/auth/login.html')

@app.route("/dashboard")
def dashboard():
    return app.send_static_file('html/dash/dashboard.html')

@app.route("/invoice")
def invoice():
    return app.send_static_file('html/dash/invoice.html')

@app.route("/new_client")
def new_client():
    return app.send_static_file('html/forms/client-form.html')

@app.route("/new_invoice")
def new_invoice():
    return app.send_static_file('html/forms/invoice-form.html')

#================= API ====================#
@app.get("/api/clients")
def get_clients():
    print(f'Sending Client list for user_id: {session.get("user_id")}')
    return jsonify(load(f"./data/users/{session.get("user_id")}/clients.json"))

@app.post("/api/clients")
def add_client():
    path = f"./data/users/{session.get('user_id')}/clients.json"
    clients = load(path)
    data = request.get_json()

    if not data.get('name', '').strip() or not data.get('email', '').strip():
        return jsonify({'error': 'Client name and email are required'}), 400

    client = {
        'id': max((c['id'] for c in clients), default=0) + 1,
        'user_id': session.get('user_id'),
        'name': data['name'].strip(),
        'contact': data.get('contact', '').strip(),
        'email': data['email'].strip(),
        'phone': data.get('phone', '').strip(),
        'address': data.get('address', '').strip(),
    }
    clients.append(client)

    with open(path, 'w', encoding='utf-8') as f:
        json.dump(clients, f, indent=2, ensure_ascii=False)

    return jsonify(client), 201

@app.delete("/api/clients/<int:client_id>")
def remove_client(client_id):
    user_id = session.get('user_id')
    clients_path = f"./data/users/{user_id}/clients.json"
    invoices_path = f"./data/users/{user_id}/invoices.json"
    clients = load(clients_path)

    remaining = [c for c in clients if c['id'] != client_id]
    if len(remaining) == len(clients):
        return jsonify({'error': 'Client not found'}), 404

    # Remove the client's invoices too, so none point at a missing client
    invoices = [i for i in load(invoices_path) if i['client_id'] != client_id]

    with open(clients_path, 'w', encoding='utf-8') as f:
        json.dump(remaining, f, indent=2, ensure_ascii=False)
    with open(invoices_path, 'w', encoding='utf-8') as f:
        json.dump(invoices, f, indent=2, ensure_ascii=False)

    return jsonify({'removed': client_id}), 200

@app.get("/api/user")
def get_user():
    for user in load('./data/clients/clients.json'):
        if user['user_id'] == session.get('user_id'):
            return jsonify({'user_id': user['user_id'], 'name': user['name'], 'address': user['address'], 'email': user['email']})
    return jsonify({'error': 'Not logged in'}), 401

@app.get("/api/invoices")
def get_invoices():
    client_id = request.args.get('client_id', type=int)
    invoices = load(f"./data/users/{session.get('user_id')}/invoices.json")
    payload = []
    for invoice in invoices:
        if invoice['client_id'] == client_id:
            payload.append(invoice)
    print(f"Sending invoices for client_id: {client_id}")
    print(payload)
    return jsonify(payload)

@app.post("/api/invoices")
def add_invoice():
    user_id = session.get('user_id')
    path = f"./data/users/{user_id}/invoices.json"
    invoices = load(path)
    clients = load(f"./data/users/{user_id}/clients.json")
    data = request.get_json()

    if not any(c['id'] == data.get('client_id') for c in clients):
        return jsonify({'error': 'Choose one of your clients'}), 400
    if not data.get('issue_date') or not data.get('due_date'):
        return jsonify({'error': 'Issue date and due date are required'}), 400

    items = []
    for item in data.get('items', []):
        try:
            quantity = float(item['quantity'])
            unit_price = float(item['unit_price'])
        except (KeyError, TypeError, ValueError):
            return jsonify({'error': 'Every item needs a quantity and unit price'}), 400
        if not str(item.get('description', '')).strip():
            return jsonify({'error': 'Give every item a description'}), 400
        items.append({'description': item['description'].strip(), 'quantity': quantity, 'unit_price': unit_price})
    if not items:
        return jsonify({'error': 'Add at least one item'}), 400

    invoice = {
        'id': max((i['id'] for i in invoices), default=0) + 1,
        'user_id': user_id,
        'client_id': data['client_id'],
        # Next number after this user's highest, e.g. INV-007 -> INV-008
        'number': f"INV-{max((int(i['number'][4:]) for i in invoices), default=0) + 1:03d}",
        'issue_date': data['issue_date'],
        'due_date': data['due_date'],
        'paid': bool(data.get('paid')),
        'items': items,
        'total': round(sum(i['quantity'] * i['unit_price'] for i in items), 2),
    }
    invoices.append(invoice)

    with open(path, 'w', encoding='utf-8') as f:
        json.dump(invoices, f, indent=2, ensure_ascii=False)

    return jsonify(invoice), 201

@app.delete("/api/invoices/<int:invoice_id>")
def remove_invoice(invoice_id):
    path = f"./data/users/{session.get('user_id')}/invoices.json"
    invoices = load(path)

    remaining = [i for i in invoices if i['id'] != invoice_id]
    if len(remaining) == len(invoices):
        return jsonify({'error': 'Invoice not found'}), 404

    with open(path, 'w', encoding='utf-8') as f:
        json.dump(remaining, f, indent=2, ensure_ascii=False)

    return jsonify({'removed': invoice_id}), 200

@app.get("/api/invoice/id")
def get_invoice_by_id():
    invoice_id = request.args.get('id', type=int)
    invoices = load(f"./data/users/{session.get('user_id')}/invoices.json")
    for invoice in invoices:
        if invoice['id'] == invoice_id:
            print(invoice)
            return jsonify(invoice)
    return jsonify({"error": "Invoice not found"}), 404
            
@app.route("/favicon.ico")
def favicon():
    return app.send_static_file("favicon.ico")
#================== AUTH ==================#
@app.post("/auth/login")
def authenticate():
    users = load('./data/clients/clients.json')
    auth = request.form

    for user in users:
        if user["email"] == auth.get('email') and check_password_hash(user['password'], auth.get('password', '')):
            session['user_id'] = user['user_id']
            return jsonify({'user_id': user['user_id']}), 200


    return jsonify({'error': 'Invalid email or password'}), 401

@app.post("/auth/register")
def register():
    users_path = './data/clients/clients.json'
    users = load(users_path)
    form = request.form
    email = form.get('email', '').strip()
    password = form.get('password', '')
    name = form.get('name', '').strip()

    if not email or not password or not name:
        return jsonify({'error': 'Email, password and business name are required'}), 400
    if any(u['email'] == email for u in users):
        return jsonify({'error': 'An account with that email already exists'}), 409

    user_id = max((u['user_id'] for u in users), default=0) + 1
    users.append({
        'user_id': user_id,
        'name': name,
        'address': form.get('address', '').strip(),
        'email': email,
        'password': generate_password_hash(password),
    })
    with open(users_path, 'w', encoding='utf-8') as f:
        json.dump(users, f, indent=4, ensure_ascii=False)

    # Give the new user their own folder with empty client and invoice lists
    user_dir = f"./data/users/{user_id}"
    os.makedirs(user_dir, exist_ok=True)
    for filename in ('clients.json', 'invoices.json'):
        with open(f"{user_dir}/{filename}", 'w', encoding='utf-8') as f:
            json.dump([], f)

    session['user_id'] = user_id
    return jsonify({'user_id': user_id}), 201
