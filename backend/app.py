import os
from datetime import datetime
from flask import Flask, request, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///mailassistant.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

CORS(app, supports_credentials=True)
db = SQLAlchemy(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'


# Models
class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(120), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class Client(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), nullable=False)
    name = db.Column(db.String(100), nullable=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Template(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    content = db.Column(db.Text, nullable=False)  # JSON string of blocks
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Campaign(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    subject = db.Column(db.String(200), nullable=False)
    template_id = db.Column(db.Integer, db.ForeignKey('template.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    recipient_type = db.Column(db.String(20), default='all_clients')  # all_clients or manual
    manual_emails = db.Column(db.Text, nullable=True)  # comma-separated emails
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    sent_at = db.Column(db.DateTime, nullable=True)
    recipient_count = db.Column(db.Integer, default=0)
    status = db.Column(db.String(20), default='draft')  # draft, sent, failed


class Settings(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False, unique=True)
    smtp_host = db.Column(db.String(200), nullable=True)
    smtp_port = db.Column(db.Integer, nullable=True)
    smtp_username = db.Column(db.String(200), nullable=True)
    smtp_password = db.Column(db.String(200), nullable=True)
    smtp_from_email = db.Column(db.String(200), nullable=True)
    smtp_from_name = db.Column(db.String(200), nullable=True)
    openai_api_key = db.Column(db.String(500), nullable=True)
    anthropic_api_key = db.Column(db.String(500), nullable=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


# Auth routes
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Username already exists'}), 400

    user = User(username=data['username'])
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()

    login_user(user)
    return jsonify({'message': 'User created', 'user_id': user.id})


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(username=data['username']).first()

    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401

    login_user(user)
    return jsonify({'message': 'Logged in', 'user_id': user.id})


@app.route('/api/auth/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'Logged out'})


@app.route('/api/auth/me', methods=['GET'])
@login_required
def get_me():
    return jsonify({'id': current_user.id, 'username': current_user.username})


# Client routes
@app.route('/api/clients', methods=['GET'])
@login_required
def get_clients():
    clients = Client.query.filter_by(user_id=current_user.id).all()
    return jsonify([{'id': c.id, 'email': c.email, 'name': c.name, 'created_at': c.created_at.isoformat()} for c in clients])


@app.route('/api/clients', methods=['POST'])
@login_required
def create_client():
    data = request.json
    client = Client(email=data['email'], name=data.get('name'), user_id=current_user.id)
    db.session.add(client)
    db.session.commit()
    return jsonify({'id': client.id, 'email': client.email, 'name': client.name})


@app.route('/api/clients/<int:id>', methods=['DELETE'])
@login_required
def delete_client(id):
    client = Client.query.filter_by(id=id, user_id=current_user.id).first()
    if not client:
        return jsonify({'error': 'Client not found'}), 404
    db.session.delete(client)
    db.session.commit()
    return jsonify({'message': 'Client deleted'})


# Template routes
@app.route('/api/templates', methods=['GET'])
@login_required
def get_templates():
    templates = Template.query.filter_by(user_id=current_user.id).all()
    return jsonify([{
        'id': t.id,
        'name': t.name,
        'content': t.content,
        'created_at': t.created_at.isoformat(),
        'updated_at': t.updated_at.isoformat()
    } for t in templates])


@app.route('/api/templates', methods=['POST'])
@login_required
def create_template():
    data = request.json
    template = Template(
        name=data['name'],
        content=data['content'],
        user_id=current_user.id
    )
    db.session.add(template)
    db.session.commit()
    return jsonify({'id': template.id, 'name': template.name})


@app.route('/api/templates/<int:id>', methods=['PUT'])
@login_required
def update_template(id):
    template = Template.query.filter_by(id=id, user_id=current_user.id).first()
    if not template:
        return jsonify({'error': 'Template not found'}), 404

    data = request.json
    template.name = data.get('name', template.name)
    template.content = data.get('content', template.content)
    template.updated_at = datetime.utcnow()
    db.session.commit()
    return jsonify({'id': template.id, 'name': template.name})


@app.route('/api/templates/<int:id>', methods=['DELETE'])
@login_required
def delete_template(id):
    template = Template.query.filter_by(id=id, user_id=current_user.id).first()
    if not template:
        return jsonify({'error': 'Template not found'}), 404
    db.session.delete(template)
    db.session.commit()
    return jsonify({'message': 'Template deleted'})


# Campaign routes
@app.route('/api/campaigns', methods=['GET'])
@login_required
def get_campaigns():
    campaigns = Campaign.query.filter_by(user_id=current_user.id).order_by(Campaign.created_at.desc()).all()
    return jsonify([{
        'id': c.id,
        'name': c.name,
        'subject': c.subject,
        'template_id': c.template_id,
        'recipient_type': c.recipient_type,
        'sent_at': c.sent_at.isoformat() if c.sent_at else None,
        'recipient_count': c.recipient_count,
        'status': c.status
    } for c in campaigns])


@app.route('/api/campaigns', methods=['POST'])
@login_required
def create_campaign():
    data = request.json
    campaign = Campaign(
        name=data['name'],
        subject=data['subject'],
        template_id=data['template_id'],
        recipient_type=data.get('recipient_type', 'all_clients'),
        manual_emails=data.get('manual_emails', None),
        user_id=current_user.id
    )
    db.session.add(campaign)
    db.session.commit()
    return jsonify({'id': campaign.id, 'name': campaign.name})


@app.route('/api/campaigns/<int:id>/send', methods=['POST'])
@login_required
def send_campaign(id):
    campaign = Campaign.query.filter_by(id=id, user_id=current_user.id).first()
    if not campaign:
        return jsonify({'error': 'Campaign not found'}), 404

    template = Template.query.get(campaign.template_id)
    if not template:
        return jsonify({'error': 'Template not found'}), 404

    # Get clients based on recipient type
    if campaign.recipient_type == 'manual' and campaign.manual_emails:
        # Create fake client objects from manual emails
        manual_email_list = [e.strip() for e in campaign.manual_emails.split(',') if e.strip()]
        if not manual_email_list:
            return jsonify({'error': 'No manual emails provided'}), 400
        # Create a simple class to hold email addresses
        class FakeClient:
            def __init__(self, email):
                self.email = email
        clients = [FakeClient(email) for email in manual_email_list]
    else:
        clients = Client.query.filter_by(user_id=current_user.id).all()
        if not clients:
            return jsonify({'error': 'No clients to send to'}), 400

    # Get SMTP settings from database
    db_settings = Settings.query.filter_by(user_id=current_user.id).first()
    if not db_settings or not db_settings.smtp_host or not db_settings.smtp_username or not db_settings.smtp_password:
        return jsonify({'error': 'SMTP not configured. Please set up in Settings.'}), 500

    smtp_host = db_settings.smtp_host
    smtp_port = db_settings.smtp_port or 587
    smtp_user = db_settings.smtp_username
    smtp_password = db_settings.smtp_password
    smtp_from_email = db_settings.smtp_from_email or smtp_user
    smtp_from_name = db_settings.smtp_from_name or 'Mail Assistant'

    try:
        import smtplib
        from email.mime.text import MIMEText
        from email.mime.multipart import MIMEMultipart

        server = smtplib.SMTP(smtp_host, smtp_port)
        server.starttls()
        server.login(smtp_user, smtp_password)

        # Render template content
        content = template.content

        sent_count = 0
        for client in clients:
            msg = MIMEMultipart('alternative')
            msg['Subject'] = campaign.subject
            msg['From'] = f"{smtp_from_name} <{smtp_from_email}>"
            msg['To'] = client.email

            text_part = MIMEText("This email requires an HTML viewer.", 'plain', 'utf-8')
            html_part = MIMEText(content, 'html', 'utf-8')

            msg.attach(text_part)
            msg.attach(html_part)

            server.sendmail(smtp_from_email, client.email, msg.as_string())
            sent_count += 1

        server.quit()

        campaign.sent_at = datetime.utcnow()
        campaign.recipient_count = sent_count
        campaign.status = 'sent'
        db.session.commit()

        return jsonify({'message': f'Sent to {sent_count} recipients', 'count': sent_count})

    except Exception as e:
        campaign.status = 'failed'
        db.session.commit()
        return jsonify({'error': str(e)}), 500


# Settings
@app.route('/api/settings', methods=['GET'])
@login_required
def get_settings():
    settings = Settings.query.filter_by(user_id=current_user.id).first()
    if not settings:
        settings = Settings(user_id=current_user.id)
        db.session.add(settings)
        db.session.commit()

    return jsonify({
        'smtp_host': settings.smtp_host or '',
        'smtp_port': settings.smtp_port or 587,
        'smtp_username': settings.smtp_username or '',
        'smtp_password': settings.smtp_password or '',
        'smtp_from_email': settings.smtp_from_email or '',
        'smtp_from_name': settings.smtp_from_name or '',
        'openai_api_key': settings.openai_api_key or '',
        'anthropic_api_key': settings.anthropic_api_key or ''
    })


@app.route('/api/settings', methods=['PUT'])
@login_required
def update_settings():
    data = request.json
    settings = Settings.query.filter_by(user_id=current_user.id).first()
    if not settings:
        settings = Settings(user_id=current_user.id)
        db.session.add(settings)

    settings.smtp_host = data.get('smtp_host', settings.smtp_host)
    settings.smtp_port = data.get('smtp_port', settings.smtp_port)
    settings.smtp_username = data.get('smtp_username', settings.smtp_username)
    settings.smtp_password = data.get('smtp_password', settings.smtp_password)
    settings.smtp_from_email = data.get('smtp_from_email', settings.smtp_from_email)
    settings.smtp_from_name = data.get('smtp_from_name', settings.smtp_from_name)
    settings.openai_api_key = data.get('openai_api_key', settings.openai_api_key)
    settings.anthropic_api_key = data.get('anthropic_api_key', settings.anthropic_api_key)

    db.session.commit()
    return jsonify({'message': 'Settings updated'})


# AI Content Generation
@app.route('/api/ai/generate', methods=['POST'])
@login_required
def generate_content():
    data = request.json
    prompt = data.get('prompt', '')

    ollama_url = os.environ.get('OLLAMA_URL', 'http://localhost:11434')
    ollama_model = os.environ.get('OLLAMA_MODEL', 'llama2')
    ollama_api_key = os.environ.get('OLLAMA_API_KEY', '')

    try:
        import requests
        response = requests.post(
            f'{ollama_url}/v1/chat/completions',
            json={
                'model': ollama_model,
                'messages': [
                    {'role': 'system', 'content': 'You are a professional email marketing assistant.'},
                    {'role': 'user', 'content': f'Generate a professional marketing email in RAW HTML only (no JSON, no code blocks, just HTML). For: {prompt}. Keep it concise, engaging, include inline CSS styles, and add a call to action. Output ONLY the HTML, no explanations or markdown.'}
                ]
            },
            headers={
                'Authorization': f'Bearer {ollama_api_key}',
                'Content-Type': 'application/json'
            },
            timeout=60
        )

        if response.status_code == 200:
            result = response.json()
            content = result['choices'][0]['message']['content']

            # Handle JSON block format from some models (e.g., Qwen)
            import json as json_module
            try:
                parsed = json_module.loads(content)
                if isinstance(parsed, list):
                    # Extract content from block format
                    content = ''.join(block.get('content', '') for block in parsed if block.get('content'))
                elif isinstance(parsed, dict):
                    content = parsed.get('content', content)
            except (json_module.JSONDecodeError, TypeError):
                pass  # Already raw HTML/text

            return jsonify({'content': content})
        else:
            return jsonify({'error': f'LLM request failed: {response.text}'}), 500

    except Exception as e:
        return jsonify({'error': f'LLM unavailable: {str(e)}'}), 500


# Initialize database
with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
