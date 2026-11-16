import functools 
import json

from flask import (
        Blueprint, flash, g, redirect, render_template, request, session, url_for
        )

bp = Blueprint('dashboard', __name__, url_prefix='/dashboard')

@bp.route('/clients', methods=('GET', 'POST'))
def display_clients():
    #TODO change this path from hardcoded to the session user id once auth is working
    with open("./data/users/1/clients.json", "r+", encoding="utf-8") as file:
        store = json.load(file) 

    

