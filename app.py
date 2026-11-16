import os
from flask import Flask, render_template
from . import auth

def create_app():

    app = Flask(__name__)
    
    app.register_blueprint(auth.bp)
    
    @app.route("/")
    def home_page():
        return render_template('home.html')

    return app
