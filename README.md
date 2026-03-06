# AI-First CRM HCP Module

An AI-powered Customer Relationship Management system for Healthcare Professionals (HCP) that enables field representatives to log interactions with doctors using both structured forms and conversational AI chat.

## 🎯 Project Overview

This project implements an AI-first CRM system with the following key features:
- **Dual Input Methods**: Structured form logging AND conversational AI chat
- **LangGraph AI Agent**: Intelligent orchestration layer with 5+ specialized tools
- **Groq LLM Integration**: Powered by gemma2-9b-it and llama-3.3-70b-versatile models
- **Full-Stack Architecture**: React + Redux frontend, FastAPI backend, PostgreSQL database

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND (React + Redux)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  Dashboard  │  │  HCP List   │  │Log Interaction│  │    AI Chat Window   │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │ HCP Profile │  │ Interaction │  │ Edit Inter- │  │  Interaction        │ │
│  │   Page      │  │   Timeline  │  │   action    │  │    Timeline         │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       │ HTTP/REST API
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND (FastAPI + Python)                         │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                      API Endpoints Layer                             │    │
│  │  POST /ai/chat  │  POST /interactions  │  GET /hcp  │  GET /interactions│    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                       │                                      │
│                                       ▼                                      │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     LANGGRAPH AI AGENT                               │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │    │
│  │  │   Agent     │  │  Tool Exec  │  │   State     │  │   Router    │ │    │
│  │  │   Node      │──│    Node     │──│   Graph     │──│   Logic     │ │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘ │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                       │                                      │
│                                       ▼                                      │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                      AI TOOLS (5+ Tools)                             │    │
│  │  1. Log Interaction    │  2. Edit Interaction   │  3. Fetch HCP      │    │
│  │  4. Summarize History  │  5. Schedule Follow-up │  6. Search HCP     │    │
│  │  7. Get Products       │                                                │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                       │                                      │
│                                       ▼                                      │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                      GROQ LLM (via LangChain)                        │    │
│  │         gemma2-9b-it  │  llama-3.3-70b-versatile                     │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       │ SQLAlchemy ORM
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         DATABASE (PostgreSQL)                                │
│  ┌─────────┐  ┌─────────────┐  ┌──────────┐  ┌─────────────────┐           │
│  │   HCP   │  │ Interactions│  │ Products │  │ Interaction_    │           │
│  │  Table  │  │    Table    │  │  Table   │  │   Products      │           │
│  └─────────┘  └─────────────┘  └──────────┘  └─────────────────┘           │
│  ┌─────────────┐                                                             │
│  │ Follow_ups  │                                                             │
│  └─────────────┘                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 🧠 LangGraph AI Agent - Core Intelligence Layer

The LangGraph agent is the heart of this CRM system. It orchestrates workflows and provides intelligent assistance to sales representatives.

### Agent Workflow

```
User Input
    │
    ▼
┌─────────────────┐
│  Agent Node     │───► Processes user intent using LLM
│  (LLM + Tools)  │
└─────────────────┘
    │
    ├─── Has Tool Calls? ───► YES ───► Tool Executor Node
    │                                      │
    │                                      ▼
    │                              Execute Tool with DB Access
    │                                      │
    │                                      ▼
    │                              Return Results to Agent
    │                                      │
    └─── NO ──────────────────────────────┘
    │
    ▼
Generate Response
    │
    ▼
Return to User
```

### 7 AI Tools Implemented

#### 1. 🔵 Log Interaction Tool (REQUIRED)
**Purpose**: Extract structured interaction data from natural language and save to database

**Example Usage**:
```
User: "I met Dr. Sharma today and discussed our new diabetes drug. 
       He seemed interested but wants more clinical data."

Agent Actions:
- Extracts: doctor_name="Dr. Sharma", date="today"
- Identifies: topic="diabetes drug", sentiment="interested"
- Detects: follow_up="Send clinical study"
- Creates: New interaction record in database

Response: "✅ Interaction logged successfully!
          Doctor: Dr. Sharma
          Date: 2025-03-06
          Topic: Diabetes drug discussion
          Sentiment: Interested
          Follow-up: Send clinical study"
```

**Implementation**: `execute_log_interaction()` in `ai_agent.py`

#### 2. 🟢 Edit Interaction Tool (REQUIRED)
**Purpose**: Modify existing interaction records through natural language

**Example Usage**:
```
User: "Change the follow-up date for Dr. Sharma to next Monday"

Agent Actions:
- Finds: Most recent interaction with Dr. Sharma
- Parses: "next Monday" → 2025-03-10
- Updates: follow_up_date in database

Response: "✅ Interaction updated successfully!
          Follow-up date changed to 2025-03-10"
```

**Implementation**: `execute_edit_interaction()` in `ai_agent.py`

#### 3. 🟣 Fetch HCP Profile Tool
**Purpose**: Retrieve complete doctor profile with interaction history

**Example Usage**:
```
User: "Show me Dr. Patel's profile"

Agent Actions:
- Queries: HCP table for Dr. Patel
- Fetches: All interactions (sorted by date)
- Fetches: Pending follow-ups
- Compiles: Complete profile response

Response: "👤 HCP Profile: Dr. Patel
          Specialization: Cardiology
          Hospital: Fortis Hospital
          Total Interactions: 5
          [Recent interactions list]"
```

**Implementation**: `execute_fetch_hcp_profile()` in `ai_agent.py`

#### 4. 🟠 Interaction Summary Tool
**Purpose**: Generate AI-powered summaries of past interactions

**Example Usage**:
```
User: "Summarize my last 3 meetings with Dr. Rao"

Agent Actions:
- Fetches: Last 3 interactions with Dr. Rao
- Sends: Data to LLM for summarization
- Generates: Comprehensive summary with insights

Response: "📊 Interaction Summary for Dr. Rao
          Total Interactions Analyzed: 3
          
          Summary: Dr. Rao has shown consistent interest 
          in our oncology products. Recent discussions 
          focused on patient assistance programs and 
          clinical efficacy data.
          
          Key Topics: OncoTarget, patient support
          Sentiment Trend: Positive
          Recommended Actions: Provide sample kits"
```

**Implementation**: `execute_summarize_interactions()` in `ai_agent.py`

#### 5. 🟡 Schedule Follow-Up Tool
**Purpose**: Create follow-up reminders for future meetings

**Example Usage**:
```
User: "Follow up with Dr. Mehta in 2 weeks"

Agent Actions:
- Parses: "in 2 weeks" → date calculation
- Creates: Follow-up record in database
- Links: To most recent interaction

Response: "✅ Follow-up scheduled successfully!
          Doctor: Dr. Mehta
          Follow-up Date: 2025-03-20
          Status: Pending"
```

**Implementation**: `execute_schedule_follow_up()` in `ai_agent.py`

#### 6. 🔍 Search HCP Tool (BONUS)
**Purpose**: Find doctors by name, specialization, hospital, or location

**Example Usage**:
```
User: "Find all cardiologists in Delhi"

Agent Actions:
- Queries: HCP table with filters
- Returns: Matching results

Response: "🔍 Search Results for 'cardiologists in Delhi':
          Dr. Patel - Cardiology - Fortis Hospital"
```

**Implementation**: `execute_search_hcp()` in `ai_agent.py`

#### 7. 💊 Get Products Tool (BONUS)
**Purpose**: List available products, optionally filtered by category

**Example Usage**:
```
User: "What diabetes products do we have?"

Agent Actions:
- Queries: Products table
- Filters: By category if specified
- Returns: Product list

Response: "💊 Available Products:
          DiabetesCare Plus - Diabetes category"
```

**Implementation**: `execute_get_products()` in `ai_agent.py`

## 📁 Project Structure

```
ai-crm-hcp/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application & endpoints
│   │   ├── models.py            # SQLAlchemy database models
│   │   ├── schemas.py           # Pydantic request/response schemas
│   │   └── ai_agent.py          # LangGraph AI Agent with 7 tools
│   ├── database/
│   │   └── schema.sql           # PostgreSQL database schema
│   ├── .env.example             # Environment variables template
│   └── requirements.txt         # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout/
│   │   │       ├── Layout.jsx
│   │   │       ├── Sidebar.jsx
│   │   │       └── Header.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── HCP/
│   │   │   │   ├── HCPList.jsx
│   │   │   │   └── HCPDetail.jsx
│   │   │   ├── Interactions/
│   │   │   │   ├── InteractionList.jsx
│   │   │   │   └── LogInteraction.jsx
│   │   │   └── AIChat/
│   │   │       └── AIChat.jsx
│   │   ├── store/
│   │   │   ├── store.js
│   │   │   └── slices/
│   │   │       ├── hcpSlice.js
│   │   │       ├── interactionSlice.js
│   │   │       ├── chatSlice.js
│   │   │       └── uiSlice.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL 14+
- Groq API Key (get from https://console.groq.com)

### Backend Setup

1. **Create virtual environment**:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. **Install dependencies**:
```bash
pip install -r requirements.txt
```

3. **Set up environment variables**:
```bash
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
```

4. **Create PostgreSQL database**:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE ai_crm_hcp;

# Exit and run schema
psql -U postgres -d ai_crm_hcp -f database/schema.sql
```

5. **Run the backend**:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: http://localhost:8000
API Documentation: http://localhost:8000/docs

### Frontend Setup

1. **Install dependencies**:
```bash
cd frontend
npm install
```

2. **Set up environment variables** (optional):
```bash
# Create .env file
echo "VITE_API_URL=http://localhost:8000" > .env
```

3. **Run the frontend**:
```bash
npm run dev
```

Frontend will be available at: http://localhost:3000

## 📡 API Endpoints

### HCP Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/hcp` | List all HCPs |
| GET | `/hcp/{id}` | Get HCP by ID |
| GET | `/hcp/{id}/profile` | Get HCP profile with history |
| POST | `/hcp` | Create new HCP |
| PUT | `/hcp/{id}` | Update HCP |
| DELETE | `/hcp/{id}` | Delete HCP |

### Interaction Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/interactions` | List all interactions |
| GET | `/interactions/{id}` | Get interaction by ID |
| POST | `/interactions` | Create new interaction |
| PUT | `/interactions/{id}` | Update interaction |
| DELETE | `/interactions/{id}` | Delete interaction |
| GET | `/interactions/summary/{hcp_id}` | Get AI summary |

### AI Chat Endpoint
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ai/chat` | Chat with AI agent |

**Request Body**:
```json
{
  "message": "I met Dr. Sharma today...",
  "conversation_history": []
}
```

**Response**:
```json
{
  "response": "✅ Interaction logged successfully!...",
  "tool_calls": ["log_interaction"],
  "success": true
}
```

## 💬 Example Chat Interactions

### Example 1: Log an Interaction
```
User: I met Dr. Sharma today and discussed our new diabetes drug.
       He seemed interested but wants more clinical data.

AI: ✅ Interaction logged successfully!

    Doctor: Dr. Sharma
    Date: 2025-03-06
    Type: meeting
    Summary: Discussed DiabetesCare Plus with Dr. Sharma
    Sentiment: interested
    Follow-up: Send clinical study
```

### Example 2: Edit an Interaction
```
User: Update my last meeting with Dr. Rao and set follow up next Monday.

AI: ✅ Interaction updated successfully!

    Doctor: Dr. Rao
    Interaction ID: 3
    Changes Made:
    - Follow-up date updated to 2025-03-10
```

### Example 3: View Profile
```
User: Show my last interactions with Dr. Mehta.

AI: 👤 HCP Profile: Dr. Mehta
    Specialization: Neurology
    Hospital: Max Hospital
    
    📊 Statistics:
    - Total Interactions: 3
    - Pending Follow-ups: 1
    
    📝 Recent Interactions:
    1. 2025-03-04 - EMAIL
       Summary: Email exchange about NeuroBalance
       Sentiment: neutral
```

### Example 4: Get Summary
```
User: Summarize my meetings with Dr. Patel.

AI: 📊 Interaction Summary for Dr. Patel
    Total Interactions Analyzed: 5
    
    Dr. Patel has shown consistent interest in CardioShield.
    Recent discussions focused on efficacy data and pricing.
    
    Recommended Actions:
    - Provide detailed efficacy report
    - Schedule product demonstration
```

## 🎨 UI Components

### 1. Dashboard
- Statistics cards (Total HCPs, Interactions, Follow-ups)
- Recent activity feed
- Quick action buttons

### 2. HCP Directory
- Grid/list view of all doctors
- Search and filter by specialization
- Quick profile access

### 3. HCP Profile Page
- Doctor details card
- Interaction statistics
- Recent interactions list
- Pending follow-ups

### 4. Log Interaction Form
- HCP selection dropdown
- Interaction type (meeting/call/email/video)
- Date picker
- Summary and notes fields
- Sentiment selection
- Product discussion tracking
- Follow-up date

### 5. AI Chat Window
- Real-time messaging interface
- Message history
- Tool usage indicators
- Quick action suggestions
- Typing indicators

### 6. Interaction Timeline
- Chronological list of all interactions
- Filter by type, sentiment, date
- Edit and delete actions
- HCP linking

## 🔧 Technologies Used

### Frontend
- **React 18** - UI library
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Vite** - Build tool
- **Lucide React** - Icons
- **date-fns** - Date formatting

### Backend
- **FastAPI** - Web framework
- **SQLAlchemy** - ORM
- **Pydantic** - Data validation
- **PostgreSQL** - Database
- **LangGraph** - AI agent framework
- **LangChain** - LLM integration
- **Groq** - LLM provider

### AI/ML
- **LangGraph** - Agent orchestration
- **LangChain** - LLM toolkit
- **Gemma2-9b-it** - Primary LLM model
- **Llama-3.3-70b-versatile** - Advanced model (optional)

## 📝 Key Features

1. **AI-Powered Logging**: Natural language to structured data
2. **Intelligent Extraction**: Auto-extracts entities, sentiment, follow-ups
3. **Context Awareness**: Maintains conversation history
4. **Multi-Tool Orchestration**: Seamlessly switches between tools
5. **Real-time Feedback**: Shows which tools were used
6. **Responsive Design**: Works on desktop and mobile
7. **Type Safety**: Full TypeScript-like validation with Pydantic

## 🔒 Security Considerations

- Environment variables for sensitive data
- CORS configuration for frontend access
- Input validation with Pydantic schemas
- SQL injection prevention via SQLAlchemy ORM
- XSS protection through React's built-in escaping

## 🧪 Testing

Run backend tests:
```bash
cd backend
pytest
```

## 📦 Deployment

### Docker Deployment (Optional)

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: ai_crm_hcp
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
  
  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://postgres:password@db:5432/ai_crm_hcp
      GROQ_API_KEY: ${GROQ_API_KEY}
    ports:
      - "8000:8000"
    depends_on:
      - db
  
  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
```

## 📄 License

This project is created for educational purposes as part of the AI-First CRM HCP Module assignment.

## 👨‍💻 Author

Built with AI assistance using:
- LangGraph for agent orchestration
- Groq for LLM inference
- React + FastAPI for full-stack development

---

**Note**: This implementation uses LangGraph + LLM (Groq) as required. The AI agent has 7 tools (5 required + 2 bonus) that work together to provide a comprehensive CRM experience for healthcare sales representatives.
