#!/bin/bash

echo "🚀 AI-First CRM HCP Module - Setup Script"
echo "=========================================="
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL first."
    exit 1
fi

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.9+ first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ All prerequisites are installed!"
echo ""

# Setup Backend
echo "📦 Setting up Backend..."
cd backend

# Create virtual environment
echo "Creating Python virtual environment..."
python3 -m venv venv

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env and add your GROQ_API_KEY"
fi

cd ..
echo "✅ Backend setup complete!"
echo ""

# Setup Database
echo "🗄️  Setting up Database..."
echo "Creating database 'ai_crm_hcp'..."
psql -U postgres -c "CREATE DATABASE ai_crm_hcp;" 2>/dev/null || echo "Database may already exist"

echo "Running database schema..."
psql -U postgres -d ai_crm_hcp -f backend/database/schema.sql

echo "✅ Database setup complete!"
echo ""

# Setup Frontend
echo "🎨 Setting up Frontend..."
cd frontend

echo "Installing Node.js dependencies..."
npm install

cd ..
echo "✅ Frontend setup complete!"
echo ""

# Print next steps
echo "=========================================="
echo "🎉 Setup Complete!"
echo "=========================================="
echo ""
echo "Next Steps:"
echo ""
echo "1. Add your GROQ API Key:"
echo "   Edit backend/.env and set: GROQ_API_KEY=your_api_key_here"
echo "   Get your API key from: https://console.groq.com"
echo ""
echo "2. Start the Backend:"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   uvicorn app.main:app --reload"
echo ""
echo "3. Start the Frontend (in a new terminal):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "4. Open your browser:"
echo "   Frontend: http://localhost:3000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "📚 For more information, see README.md"
