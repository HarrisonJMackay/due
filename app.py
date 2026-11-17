import json
from flask import Flask, jsonify

app = Flask(__name__)

def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

@app.route("/")
def home():
    return app.send_static_file('html/home.html')

@app.route("/login")
def login():
    return app.send_static_file('html/auth/login.html')

@app.route("/dashboard")
def dashboard():
    return app.send_static_file('html/dash/dashboard.html')

#================= API ====================#
@app.get("/api/clients")
def get_clients():
    print('Sending Client list...')
    return jsonify(load("./data/users/1/clients.json"))
