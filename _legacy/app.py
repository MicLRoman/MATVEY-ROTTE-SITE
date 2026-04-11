from flask import Flask, render_template

app = Flask(__name__)

# Главная страница
@app.route('/')
def home():
    return render_template('index.html')

# Пример дополнительного роута (на будущее)
# @app.route('/blog')
# def blog():
#     return render_template('blog.html')

if __name__ == '__main__':
    # debug=True позволяет серверу перезагружаться при изменении кода
    app.run(debug=True, port=5000)