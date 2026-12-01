import os
from flask import Flask, render_template, jsonify, request

app = Flask(__name__, static_folder='static', template_folder='templates')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/health')
def health():
    return jsonify({'status': 'ok', 'game': 'SimBounce - OOO Simulation'})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    print(f"Starting SimBounce Server on http://127.0.0.1:{port}")
    app.run(host='0.0.0.0', port=port, debug=True)
