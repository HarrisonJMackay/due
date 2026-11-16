import functools 
import json

from flask import (
        Blueprint, flash, g, redirect, render_template, request, session, url_for
        )

bp = Blueprint('auth', __name__, url_prefix='/auth')

@bp.route('/login', methods=('GET', 'POST'))
def login():
    email = request.form['email']
    password = request.form['password']
    error = None

    #open and read the auth file, for the final version this needs to be stored only on the server
    with open("./data/auth/auth.json", "r+", encoding="utf-8") as file:
        store = json.load(file) 

    if not email:
            error = 'Email is required.'
    elif not password:
        error = 'Password is required.'

    if error is None:
        user = None
        for element in store:
            #if the email is already in use set that as the user
            if element.email == email:
                user = element
                print(f"User found: {user}")
            else:
                #if the user isn't in the list add them to the list
                user = {"user_id": len(store)+1, "email": email, "password": password}
                store.append(user)
                print(f"Added user: {user}")

    if user != None and user.get("password") == password:
        session.clear()
        session['user_id'] = user['id']
    



    return render_template('auth/login.html')
