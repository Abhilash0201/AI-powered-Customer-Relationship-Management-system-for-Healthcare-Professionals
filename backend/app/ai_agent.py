# AI-First CRM HCP Module - LangGraph AI Agent
# Core AI layer with 5+ tools for HCP interaction management

import os
from dotenv import load_dotenv
load_dotenv()
import json
from typing import TypedDict, Annotated, List, Optional, Dict, Any
from datetime import datetime, timedelta
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage, ToolMessage
from langchain_core.tools import tool
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from sqlalchemy.orm import Session
from . import models, schemas

# Initialize Groq LLM
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
llm = ChatGroq(
    api_key=GROQ_API_KEY,
    model="llama-3.3-70b-versatile",
    temperature=0.2,
    max_tokens=4096
)

# Optional: More powerful model for complex tasks
llm_advanced = ChatGroq(
    api_key=GROQ_API_KEY,
    model="llama-3.3-70b-versatile",
    temperature=0.2,
    max_tokens=4096
)

# ============================================================================
# STATE DEFINITION
# ============================================================================

class DbSession:
    """Wrapper for database session to pass through LangGraph"""
    def __init__(self, session: Session):
        self.session = session

class AgentState(TypedDict):
    messages: List[Any]
    db_session: Optional[DbSession]
    extracted_data: Optional[Dict[str, Any]]
    action_result: Optional[str]
    tool_calls: List[str]

# ============================================================================
# TOOL 1: LOG INTERACTION TOOL (REQUIRED)
# ============================================================================

@tool
def log_interaction(
    doctor_name: str,
    interaction_text: str,
    interaction_date: Optional[str] = None,
    meeting_type: Optional[str] = None
) -> str:
    """
    Extract structured interaction data from natural language and log it to the CRM database.
    
    Args:
        doctor_name: Name of the doctor (e.g., "Dr. Sharma")
        interaction_text: The full description of the interaction
        interaction_date: Date of interaction (can be 'today', 'yesterday', or YYYY-MM-DD)
        meeting_type: Type of interaction - 'meeting', 'call', 'email', 'video_call'
    
    Returns:
        Confirmation message with extracted details
    """
    return f"LOG_INTERACTION_TOOL_CALLED: doctor={doctor_name}, text={interaction_text[:100]}..."

# ============================================================================
# TOOL 2: EDIT INTERACTION TOOL (REQUIRED)
# ============================================================================

@tool
def edit_interaction(
    doctor_name: str,
    edit_request: str,
    interaction_id: Optional[int] = None
) -> str:
    """
    Edit an existing interaction in the CRM database based on natural language request.
    
    Args:
        doctor_name: Name of the doctor whose interaction needs to be edited
        edit_request: Description of what needs to be changed (e.g., "change follow-up date to next Monday")
        interaction_id: Optional specific interaction ID to edit
    
    Returns:
        Confirmation of the edit made
    """
    return f"EDIT_INTERACTION_TOOL_CALLED: doctor={doctor_name}, request={edit_request}"

# ============================================================================
# TOOL 3: FETCH HCP PROFILE TOOL
# ============================================================================

@tool
def fetch_hcp_profile(doctor_name: str) -> str:
    """
    Fetch complete profile and interaction history for a Healthcare Professional.
    
    Args:
        doctor_name: Name of the doctor to look up (e.g., "Dr. Sharma")
    
    Returns:
        JSON string with doctor profile, past interactions, and pending follow-ups
    """
    return f"FETCH_HCP_PROFILE_TOOL_CALLED: doctor={doctor_name}"

# ============================================================================
# TOOL 4: INTERACTION SUMMARY TOOL
# ============================================================================

@tool
def summarize_interactions(doctor_name: str, num_interactions: int = 5) -> str:
    """
    Generate an AI summary of recent interactions with a doctor.
    
    Args:
        doctor_name: Name of the doctor
        num_interactions: Number of recent interactions to summarize (default: 5)
    
    Returns:
        Summary of interactions with key insights and recommended next actions
    """
    return f"SUMMARIZE_INTERACTIONS_TOOL_CALLED: doctor={doctor_name}, count={num_interactions}"

# ============================================================================
# TOOL 5: SCHEDULE FOLLOW-UP TOOL
# ============================================================================

@tool
def schedule_follow_up(
    doctor_name: str,
    follow_up_description: str,
    follow_up_date: Optional[str] = None,
    days_from_now: Optional[int] = None
) -> str:
    """
    Schedule a follow-up reminder for a doctor.
    
    Args:
        doctor_name: Name of the doctor
        follow_up_description: What needs to be followed up on
        follow_up_date: Specific date (YYYY-MM-DD) or relative (e.g., "next Monday")
        days_from_now: Number of days from today for follow-up
    
    Returns:
        Confirmation of scheduled follow-up
    """
    return f"SCHEDULE_FOLLOW_UP_TOOL_CALLED: doctor={doctor_name}, description={follow_up_description}"

# ============================================================================
# TOOL 6: SEARCH HCP TOOL (BONUS)
# ============================================================================

@tool
def search_hcp(search_query: str, search_by: Optional[str] = "name") -> str:
    """
    Search for Healthcare Professionals by name, specialization, hospital, or location.
    
    Args:
        search_query: The search term
        search_by: Field to search by - 'name', 'specialization', 'hospital', 'location'
    
    Returns:
        List of matching HCPs
    """
    return f"SEARCH_HCP_TOOL_CALLED: query={search_query}, by={search_by}"

# ============================================================================
# TOOL 7: GET PRODUCTS TOOL (BONUS)
# ============================================================================

@tool
def get_products(category: Optional[str] = None) -> str:
    """
    Get list of available products, optionally filtered by category.
    
    Args:
        category: Optional product category to filter by
    
    Returns:
        List of products with details
    """
    return f"GET_PRODUCTS_TOOL_CALLED: category={category}"

# Collect all tools
tools = [
    log_interaction,
    edit_interaction,
    fetch_hcp_profile,
    summarize_interactions,
    schedule_follow_up,
    search_hcp,
    get_products
]

# Bind tools to LLM
llm_with_tools = llm.bind_tools(tools)

# ============================================================================
# AGENT NODES
# ============================================================================

def agent_node(state: AgentState) -> AgentState:
    """
    Main agent node that processes user input and decides which tools to call.
    """
    messages = state["messages"]
    
    # System prompt for the AI agent
    system_prompt = """You are an AI assistant for a Healthcare Professional (HCP) CRM system.
    
Your role is to help sales representatives manage their interactions with doctors efficiently.

You have access to the following tools:
1. log_interaction - Extract and log interaction details from natural language
2. edit_interaction - Modify existing interaction records
3. fetch_hcp_profile - Get doctor profile and history
4. summarize_interactions - Generate summaries of past interactions
5. schedule_follow_up - Create follow-up reminders
6. search_hcp - Find doctors in the system
7. get_products - List available products

When a user describes an interaction:
- Extract key details (doctor name, date, topics, sentiment, follow-ups)
- Use the appropriate tool to log or modify data
- Provide clear confirmation of actions taken

Always be helpful, professional, and concise."""
    
    # Create prompt with system message and conversation history
    prompt = ChatPromptTemplate.from_messages([
        SystemMessage(content=system_prompt),
        MessagesPlaceholder(variable_name="messages")
    ])
    
    # Generate response
    chain = prompt | llm_with_tools
    response = chain.invoke({"messages": messages})
    
    # Update state with response
    state["messages"].append(response)
    
    return state

def tool_executor_node(state: AgentState) -> AgentState:
    """
    Execute tool calls from the LLM response.
    """
    messages = state["messages"]
    db_session = state.get("db_session")
    
    # Get the last message (should be AIMessage with tool calls)
    last_message = messages[-1]
    
    if not hasattr(last_message, 'tool_calls') or not last_message.tool_calls:
        return state
    
    tool_results = []
    
    for tool_call in last_message.tool_calls:
        tool_name = tool_call["name"]
        tool_args = tool_call["args"]
        
        state["tool_calls"].append(tool_name)
        
        # Execute the appropriate tool with database access
        result = execute_tool_with_db(tool_name, tool_args, db_session)
        tool_results.append(ToolMessage(content=result, tool_call_id=tool_call["id"]))
    
    # Add tool results to messages
    state["messages"].extend(tool_results)
    
    return state

def execute_tool_with_db(tool_name: str, tool_args: Dict, db_session: Optional[DbSession]) -> str:
    """
    Execute a tool with full database access.
    """
    if db_session is None:
        return f"Error: Database session not available"
    
    session = db_session.session
    
    try:
        if tool_name == "log_interaction":
            return execute_log_interaction(session, tool_args)
        elif tool_name == "edit_interaction":
            return execute_edit_interaction(session, tool_args)
        elif tool_name == "fetch_hcp_profile":
            return execute_fetch_hcp_profile(session, tool_args)
        elif tool_name == "summarize_interactions":
            return execute_summarize_interactions(session, tool_args)
        elif tool_name == "schedule_follow_up":
            return execute_schedule_follow_up(session, tool_args)
        elif tool_name == "search_hcp":
            return execute_search_hcp(session, tool_args)
        elif tool_name == "get_products":
            return execute_get_products(session, tool_args)
        else:
            return f"Unknown tool: {tool_name}"
    except Exception as e:
        return f"Error executing {tool_name}: {str(e)}"

# ============================================================================
# TOOL EXECUTION FUNCTIONS WITH DATABASE ACCESS
# ============================================================================

def execute_log_interaction(session: Session, args: Dict) -> str:
    """Execute log interaction with database"""
    doctor_name = args.get("doctor_name", "")
    interaction_text = args.get("interaction_text", "")
    interaction_date_str = args.get("interaction_date", "today")
    meeting_type = args.get("meeting_type", "meeting")
    
    # Find or create HCP
    hcp = session.query(models.HCP).filter(models.HCP.name.ilike(f"%{doctor_name}%")).first()
    if not hcp:
        # Create new HCP
        hcp = models.HCP(name=doctor_name, specialization="Unknown")
        session.add(hcp)
        session.flush()
    
    # Parse date
    interaction_date = parse_date(interaction_date_str)
    
    # Use LLM to extract structured information
    extraction_prompt = f"""Extract structured information from this interaction:
    
Doctor: {doctor_name}
Interaction: {interaction_text}

Extract and return ONLY a JSON object with these fields:
- summary: Brief summary of the interaction
- sentiment: One of [very_interested, interested, neutral, not_interested]
- follow_up_actions: Any follow-up actions mentioned
- notes: Additional details
- products_discussed: List of product names mentioned"""
    
    extraction_response = llm.invoke([HumanMessage(content=extraction_prompt)])
    
    # Parse extracted data
    try:
        extracted = json.loads(extraction_response.content)
    except:
        extracted = {
            "summary": interaction_text[:200],
            "sentiment": "neutral",
            "follow_up_actions": None,
            "notes": interaction_text,
            "products_discussed": []
        }
    
    # Create interaction
    interaction = models.Interaction(
        hcp_id=hcp.id,
        interaction_type=meeting_type.lower() if meeting_type else "meeting",
        summary=extracted.get("summary", interaction_text[:200]),
        notes=extracted.get("notes", interaction_text),
        sentiment=extracted.get("sentiment", "neutral"),
        interaction_date=interaction_date,
        follow_up_date=None,
        created_by="ai_agent"
    )
    session.add(interaction)
    session.flush()
    
    # Handle products discussed
    products_discussed = extracted.get("products_discussed", [])
    for product_name in products_discussed:
        product = session.query(models.Product).filter(
            models.Product.product_name.ilike(f"%{product_name}%")
        ).first()
        if product:
            ip = models.InteractionProduct(
                interaction_id=interaction.id,
                product_id=product.id,
                discussion_notes=f"Discussed {product_name}"
            )
            session.add(ip)
    
    # Handle follow-up if mentioned
    follow_up = extracted.get("follow_up_actions")
    if follow_up:
        follow_up_date = interaction_date + timedelta(days=7)
        fu = models.FollowUp(
            hcp_id=hcp.id,
            interaction_id=interaction.id,
            follow_up_date=follow_up_date,
            description=follow_up,
            status="pending"
        )
        session.add(fu)
        interaction.follow_up_date = follow_up_date
    
    session.commit()
    
    return f"""✅ Interaction logged successfully!

**Doctor:** {hcp.name}
**Date:** {interaction_date.strftime('%Y-%m-%d')}
**Type:** {interaction.interaction_type}
**Summary:** {interaction.summary}
**Sentiment:** {interaction.sentiment}
**Follow-up:** {follow_up if follow_up else 'None scheduled'}"""

def execute_edit_interaction(session: Session, args: Dict) -> str:
    """Execute edit interaction with database"""
    doctor_name = args.get("doctor_name", "")
    edit_request = args.get("edit_request", "")
    interaction_id = args.get("interaction_id")
    
    # Find HCP
    hcp = session.query(models.HCP).filter(models.HCP.name.ilike(f"%{doctor_name}%")).first()
    if not hcp:
        return f"❌ Doctor '{doctor_name}' not found in the system."
    
    # Find interaction
    if interaction_id:
        interaction = session.query(models.Interaction).filter(
            models.Interaction.id == interaction_id,
            models.Interaction.hcp_id == hcp.id
        ).first()
    else:
        # Get most recent interaction
        interaction = session.query(models.Interaction).filter(
            models.Interaction.hcp_id == hcp.id
        ).order_by(models.Interaction.interaction_date.desc()).first()
    
    if not interaction:
        return f"❌ No interaction found for {doctor_name}."
    
    # Use LLM to understand the edit request
    edit_prompt = f"""Given this edit request: "{edit_request}"
    
Current interaction data:
- Date: {interaction.interaction_date}
- Type: {interaction.interaction_type}
- Summary: {interaction.summary}
- Notes: {interaction.notes}
- Follow-up Date: {interaction.follow_up_date}

What field(s) should be updated and to what value? Return ONLY a JSON with the fields to update."""
    
    edit_response = llm.invoke([HumanMessage(content=edit_prompt)])
    
    # Apply updates
    updates_made = []
    
    if "date" in edit_request.lower() or "follow-up" in edit_request.lower():
        new_date = parse_relative_date(edit_request)
        if new_date:
            interaction.follow_up_date = new_date
            updates_made.append(f"Follow-up date updated to {new_date.strftime('%Y-%m-%d')}")
    
    if "summary" in edit_request.lower():
        # Extract new summary from request
        interaction.summary = edit_request.split("summary to")[-1].strip().strip('"')
        updates_made.append("Summary updated")
    
    if "notes" in edit_request.lower():
        interaction.notes = edit_request.split("notes to")[-1].strip().strip('"')
        updates_made.append("Notes updated")
    
    if "sentiment" in edit_request.lower():
        for sentiment in ["very_interested", "interested", "neutral", "not_interested"]:
            if sentiment in edit_request.lower():
                interaction.sentiment = sentiment
                updates_made.append(f"Sentiment updated to {sentiment}")
                break
    
    interaction.updated_at = datetime.utcnow()
    session.commit()
    
    if updates_made:
        return f"""✅ Interaction updated successfully!

**Doctor:** {hcp.name}
**Interaction ID:** {interaction.id}
**Changes Made:**
{chr(10).join(['- ' + u for u in updates_made])}

**Updated Interaction:**
- Date: {interaction.interaction_date}
- Type: {interaction.interaction_type}
- Summary: {interaction.summary}
- Sentiment: {interaction.sentiment}
- Follow-up: {interaction.follow_up_date}"""
    else:
        return f"⚠️ Could not determine what to update. Please be more specific (e.g., 'change follow-up date to next Monday')."

def execute_fetch_hcp_profile(session: Session, args: Dict) -> str:
    """Execute fetch HCP profile with database"""
    doctor_name = args.get("doctor_name", "")
    
    hcp = session.query(models.HCP).filter(models.HCP.name.ilike(f"%{doctor_name}%")).first()
    if not hcp:
        return f"❌ Doctor '{doctor_name}' not found in the system."
    
    # Get interactions
    interactions = session.query(models.Interaction).filter(
        models.Interaction.hcp_id == hcp.id
    ).order_by(models.Interaction.interaction_date.desc()).limit(10).all()
    
    # Get follow-ups
    follow_ups = session.query(models.FollowUp).filter(
        models.FollowUp.hcp_id == hcp.id,
        models.FollowUp.status == "pending"
    ).order_by(models.FollowUp.follow_up_date).all()
    
    # Build profile response
    profile = f"""👤 **HCP Profile: {hcp.name}**

**Specialization:** {hcp.specialization or 'Not specified'}
**Hospital:** {hcp.hospital or 'Not specified'}
**Location:** {hcp.location or 'Not specified'}
**Contact:** {hcp.contact_email or 'N/A'} | {hcp.contact_phone or 'N/A'}

**📊 Statistics:**
- Total Interactions: {len(interactions)}
- Pending Follow-ups: {len(follow_ups)}

**📝 Recent Interactions:**
"""
    
    for i, inter in enumerate(interactions[:5], 1):
        profile += f"""
{i}. **{inter.interaction_date}** - {inter.interaction_type.upper()}
   - Summary: {inter.summary or 'No summary'}
   - Sentiment: {inter.sentiment or 'Not recorded'}
"""
    
    if follow_ups:
        profile += """
**📅 Pending Follow-ups:**
"""
        for fu in follow_ups:
            profile += f"""
- **{fu.follow_up_date}**: {fu.description}
"""
    
    return profile

def execute_summarize_interactions(session: Session, args: Dict) -> str:
    """Execute summarize interactions with database"""
    doctor_name = args.get("doctor_name", "")
    num_interactions = args.get("num_interactions", 5)
    
    hcp = session.query(models.HCP).filter(models.HCP.name.ilike(f"%{doctor_name}%")).first()
    if not hcp:
        return f"❌ Doctor '{doctor_name}' not found in the system."
    
    # Get recent interactions
    interactions = session.query(models.Interaction).filter(
        models.Interaction.hcp_id == hcp.id
    ).order_by(models.Interaction.interaction_date.desc()).limit(num_interactions).all()
    
    if not interactions:
        return f"No interactions found for {doctor_name}."
    
    # Build context for LLM summarization
    interactions_text = "\n\n".join([
        f"Date: {i.interaction_date}\nType: {i.interaction_type}\nSummary: {i.summary}\nNotes: {i.notes}\nSentiment: {i.sentiment}"
        for i in interactions
    ])
    
    summary_prompt = f"""Summarize the following interactions with {hcp.name} ({hcp.specialization}):

{interactions_text}

Provide:
1. A brief overall summary (2-3 sentences)
2. Key topics discussed (bullet points)
3. Sentiment trend
4. Recommended next actions (bullet points)

Format as a professional summary for a sales representative."""
    
    summary_response = llm.invoke([HumanMessage(content=summary_prompt)])
    
    return f"""📊 **Interaction Summary for {hcp.name}**

**Total Interactions Analyzed:** {len(interactions)}
**Date Range:** {interactions[-1].interaction_date} to {interactions[0].interaction_date}

{summary_response.content}
"""

def execute_schedule_follow_up(session: Session, args: Dict) -> str:
    """Execute schedule follow-up with database"""
    doctor_name = args.get("doctor_name", "")
    follow_up_description = args.get("follow_up_description", "")
    follow_up_date_str = args.get("follow_up_date")
    days_from_now = args.get("days_from_now")
    
    hcp = session.query(models.HCP).filter(models.HCP.name.ilike(f"%{doctor_name}%")).first()
    if not hcp:
        return f"❌ Doctor '{doctor_name}' not found in the system."
    
    # Parse follow-up date
    if days_from_now:
        follow_up_date = datetime.now().date() + timedelta(days=days_from_now)
    elif follow_up_date_str:
        follow_up_date = parse_relative_date(follow_up_date_str)
    else:
        follow_up_date = datetime.now().date() + timedelta(days=7)
    
    # Get most recent interaction
    interaction = session.query(models.Interaction).filter(
        models.Interaction.hcp_id == hcp.id
    ).order_by(models.Interaction.interaction_date.desc()).first()
    
    # Create follow-up
    follow_up = models.FollowUp(
        hcp_id=hcp.id,
        interaction_id=interaction.id if interaction else None,
        follow_up_date=follow_up_date,
        description=follow_up_description,
        status="pending"
    )
    session.add(follow_up)
    session.commit()
    
    return f"""✅ Follow-up scheduled successfully!

**Doctor:** {hcp.name}
**Follow-up Date:** {follow_up_date.strftime('%Y-%m-%d')}
**Description:** {follow_up_description}
**Status:** Pending

You'll be reminded to follow up on this date."""

def execute_search_hcp(session: Session, args: Dict) -> str:
    """Execute search HCP with database"""
    search_query = args.get("search_query", "")
    search_by = args.get("search_by", "name")
    
    query = session.query(models.HCP)
    
    if search_by == "name":
        query = query.filter(models.HCP.name.ilike(f"%{search_query}%"))
    elif search_by == "specialization":
        query = query.filter(models.HCP.specialization.ilike(f"%{search_query}%"))
    elif search_by == "hospital":
        query = query.filter(models.HCP.hospital.ilike(f"%{search_query}%"))
    elif search_by == "location":
        query = query.filter(models.HCP.location.ilike(f"%{search_query}%"))
    
    hcps = query.limit(10).all()
    
    if not hcps:
        return f"No HCPs found matching '{search_query}'."
    
    result = f"🔍 **Search Results for '{search_query}':**\n\n"
    for hcp in hcps:
        result += f"""**{hcp.name}**
- Specialization: {hcp.specialization or 'N/A'}
- Hospital: {hcp.hospital or 'N/A'}
- Location: {hcp.location or 'N/A'}

"""
    
    return result

def execute_get_products(session: Session, args: Dict) -> str:
    """Execute get products with database"""
    category = args.get("category")
    
    query = session.query(models.Product)
    if category:
        query = query.filter(models.Product.category.ilike(f"%{category}%"))
    
    products = query.all()
    
    if not products:
        return "No products found."
    
    result = "💊 **Available Products:**\n\n"
    for product in products:
        result += f"""**{product.product_name}**
- Category: {product.category or 'N/A'}
- Description: {product.description or 'N/A'}

"""
    
    return result

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def parse_date(date_str: str) -> datetime.date:
    """Parse date string to date object"""
    date_str = date_str.lower().strip()
    
    if date_str == "today":
        return datetime.now().date()
    elif date_str == "yesterday":
        return (datetime.now() - timedelta(days=1)).date()
    
    try:
        return datetime.strptime(date_str, "%Y-%m-%d").date()
    except:
        return datetime.now().date()

def parse_relative_date(text: str) -> datetime.date:
    """Parse relative date references"""
    text = text.lower()
    today = datetime.now().date()
    
    if "tomorrow" in text:
        return today + timedelta(days=1)
    elif "next week" in text:
        return today + timedelta(days=7)
    elif "next monday" in text:
        days_ahead = 0 - today.weekday() + 7
        return today + timedelta(days=days_ahead)
    elif "next friday" in text:
        days_ahead = 4 - today.weekday() + 7
        return today + timedelta(days=days_ahead)
    elif "in 2 weeks" in text or "two weeks" in text:
        return today + timedelta(days=14)
    elif "in 1 week" in text or "one week" in text:
        return today + timedelta(days=7)
    
    # Try to extract number of days
    import re
    match = re.search(r'(\d+)\s*days?', text)
    if match:
        days = int(match.group(1))
        return today + timedelta(days=days)
    
    return today + timedelta(days=7)  # Default to 1 week

# ============================================================================
# BUILD THE GRAPH
# ============================================================================

def should_continue(state: AgentState) -> str:
    """Determine if we should continue to tools or end"""
    messages = state["messages"]
    last_message = messages[-1]
    
    if hasattr(last_message, 'tool_calls') and last_message.tool_calls:
        return "tools"
    return "end"

# Create the graph
workflow = StateGraph(AgentState)

# Add nodes
workflow.add_node("agent", agent_node)
workflow.add_node("tools", tool_executor_node)

# Set entry point
workflow.set_entry_point("agent")

# Add conditional edges
workflow.add_conditional_edges(
    "agent",
    should_continue,
    {
        "tools": "tools",
        "end": END
    }
)

# Add edge from tools back to agent (to process tool results)
workflow.add_edge("tools", "agent")

# Compile the graph
agent_graph = workflow.compile()

# ============================================================================
# MAIN INTERFACE FUNCTION
# ============================================================================

def process_chat_message(message: str, db_session: Session, conversation_history: List = None) -> Dict[str, Any]:
    """
    Main entry point for processing chat messages through the AI agent.
    
    Args:
        message: User's message
        db_session: SQLAlchemy database session
        conversation_history: Optional list of previous messages
    
    Returns:
        Dict with response and any action data
    """
    # Initialize state
    state = {
        "messages": [],
        "db_session": DbSession(db_session),
        "extracted_data": None,
        "action_result": None,
        "tool_calls": []
    }
    
    # Add conversation history if provided
    if conversation_history:
        state["messages"].extend(conversation_history)
    
    # Add user message
    state["messages"].append(HumanMessage(content=message))
    
    # Run the agent graph
    final_state = agent_graph.invoke(state)
    
    # Extract the final response
    final_message = final_state["messages"][-1]
    
    # Get the last AI message (not tool message)
    response_content = ""
    for msg in reversed(final_state["messages"]):
        if isinstance(msg, AIMessage) and not hasattr(msg, 'tool_calls'):
            response_content = msg.content
            break
        elif isinstance(msg, AIMessage):
            response_content = msg.content
            break
    
    if not response_content:
        response_content = final_message.content if hasattr(final_message, 'content') else str(final_message)
    
    return {
        "response": response_content,
        "tool_calls": final_state.get("tool_calls", []),
        "conversation_history": final_state["messages"]
    }
