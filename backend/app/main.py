# AI-First CRM HCP Module - FastAPI Backend
# Main application entry point

import os
from dotenv import load_dotenv
load_dotenv()
import sys
from contextlib import asynccontextmanager
from typing import List, Optional
from datetime import date, datetime

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import models, schemas
from app.models import get_db, engine, Base
from app.ai_agent import process_chat_message

# Create database tables on startup
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown

app = FastAPI(
    title="AI-First CRM HCP Module",
    description="Healthcare Professional CRM with AI-powered interaction logging",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# ROOT ENDPOINT
# ============================================================================

@app.get("/")
def read_root():
    return {
        "message": "AI-First CRM HCP Module API",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": {
            "hcp": "/hcp",
            "interactions": "/interactions",
            "ai_chat": "/ai/chat"
        }
    }

# ============================================================================
# HCP ENDPOINTS
# ============================================================================

@app.get("/hcp", response_model=List[schemas.HCPResponse])
def get_all_hcp(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get all HCPs with optional search"""
    query = db.query(models.HCP)
    
    if search:
        query = query.filter(
            models.HCP.name.ilike(f"%{search}%") |
            models.HCP.specialization.ilike(f"%{search}%") |
            models.HCP.hospital.ilike(f"%{search}%")
        )
    
    return query.offset(skip).limit(limit).all()

@app.get("/hcp/{hcp_id}", response_model=schemas.HCPResponse)
def get_hcp(hcp_id: int, db: Session = Depends(get_db)):
    """Get a specific HCP by ID"""
    hcp = db.query(models.HCP).filter(models.HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp

@app.get("/hcp/{hcp_id}/profile", response_model=schemas.HCPProfileResponse)
def get_hcp_profile(hcp_id: int, db: Session = Depends(get_db)):
    """Get complete HCP profile with interaction history"""
    hcp = db.query(models.HCP).filter(models.HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    
    # Get all interactions
    interactions = db.query(models.Interaction).filter(
        models.Interaction.hcp_id == hcp_id
    ).order_by(models.Interaction.interaction_date.desc()).all()
    
    # Get pending follow-ups
    follow_ups = db.query(models.FollowUp).filter(
        models.FollowUp.hcp_id == hcp_id,
        models.FollowUp.status == "pending"
    ).order_by(models.FollowUp.follow_up_date).all()
    
    return {
        "hcp": hcp,
        "total_interactions": len(interactions),
        "recent_interactions": interactions[:10],
        "pending_follow_ups": follow_ups,
        "interaction_summary": None
    }

@app.post("/hcp", response_model=schemas.HCPResponse)
def create_hcp(hcp: schemas.HCPCreate, db: Session = Depends(get_db)):
    """Create a new HCP"""
    db_hcp = models.HCP(**hcp.dict())
    db.add(db_hcp)
    db.commit()
    db.refresh(db_hcp)
    return db_hcp

@app.put("/hcp/{hcp_id}", response_model=schemas.HCPResponse)
def update_hcp(hcp_id: int, hcp_update: schemas.HCPUpdate, db: Session = Depends(get_db)):
    """Update an existing HCP"""
    db_hcp = db.query(models.HCP).filter(models.HCP.id == hcp_id).first()
    if not db_hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    
    update_data = hcp_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_hcp, field, value)
    
    db_hcp.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_hcp)
    return db_hcp

@app.delete("/hcp/{hcp_id}")
def delete_hcp(hcp_id: int, db: Session = Depends(get_db)):
    """Delete an HCP"""
    db_hcp = db.query(models.HCP).filter(models.HCP.id == hcp_id).first()
    if not db_hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    
    db.delete(db_hcp)
    db.commit()
    return {"message": "HCP deleted successfully"}

# ============================================================================
# INTERACTION ENDPOINTS
# ============================================================================

@app.get("/interactions", response_model=List[schemas.InteractionResponse])
def get_all_interactions(
    skip: int = 0,
    limit: int = 100,
    hcp_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Get all interactions with optional HCP filter"""
    query = db.query(models.Interaction)
    
    if hcp_id:
        query = query.filter(models.Interaction.hcp_id == hcp_id)
    
    return query.order_by(models.Interaction.interaction_date.desc()).offset(skip).limit(limit).all()

@app.get("/interactions/{interaction_id}", response_model=schemas.InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Get a specific interaction by ID"""
    interaction = db.query(models.Interaction).filter(models.Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction

@app.post("/interactions", response_model=schemas.InteractionResponse)
def create_interaction(interaction: schemas.InteractionCreate, db: Session = Depends(get_db)):
    """Create a new interaction (form-based logging)"""
    # Verify HCP exists
    hcp = db.query(models.HCP).filter(models.HCP.id == interaction.hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    
    # Create interaction
    db_interaction = models.Interaction(
        hcp_id=interaction.hcp_id,
        interaction_type=interaction.interaction_type,
        summary=interaction.summary,
        notes=interaction.notes,
        sentiment=interaction.sentiment,
        interaction_date=interaction.interaction_date,
        follow_up_date=interaction.follow_up_date,
        created_by=interaction.created_by or "system"
    )
    db.add(db_interaction)
    db.flush()
    
    # Add products if provided
    for product_data in interaction.products or []:
        product = db.query(models.Product).filter(models.Product.id == product_data.product_id).first()
        if product:
            ip = models.InteractionProduct(
                interaction_id=db_interaction.id,
                product_id=product_data.product_id,
                discussion_notes=product_data.discussion_notes
            )
            db.add(ip)
    
    db.commit()
    db.refresh(db_interaction)
    return db_interaction

@app.put("/interactions/{interaction_id}", response_model=schemas.InteractionResponse)
def update_interaction(
    interaction_id: int,
    interaction_update: schemas.InteractionUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing interaction"""
    db_interaction = db.query(models.Interaction).filter(models.Interaction.id == interaction_id).first()
    if not db_interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    update_data = interaction_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_interaction, field, value)
    
    db_interaction.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_interaction)
    return db_interaction

@app.delete("/interactions/{interaction_id}")
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Delete an interaction"""
    db_interaction = db.query(models.Interaction).filter(models.Interaction.id == interaction_id).first()
    if not db_interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    db.delete(db_interaction)
    db.commit()
    return {"message": "Interaction deleted successfully"}

# ============================================================================
# AI CHAT ENDPOINTS
# ============================================================================

class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[dict]] = []

class ChatResponse(BaseModel):
    response: str
    tool_calls: List[str]
    success: bool

@app.post("/ai/chat", response_model=ChatResponse)
def ai_chat(chat_request: ChatRequest, db: Session = Depends(get_db)):
    """
    AI Chat endpoint for conversational interaction logging.
    This is the core AI-powered endpoint that uses LangGraph.
    """
    try:
        # Convert conversation history to proper format
        history = []
        for msg in chat_request.conversation_history or []:
            if msg.get("role") == "user":
                from langchain_core.messages import HumanMessage
                history.append(HumanMessage(content=msg.get("content", "")))
            elif msg.get("role") == "assistant":
                from langchain_core.messages import AIMessage
                history.append(AIMessage(content=msg.get("content", "")))
        
        # Process through AI agent
        result = process_chat_message(
            message=chat_request.message,
            db_session=db,
            conversation_history=history
        )
        
        return ChatResponse(
            response=result["response"],
            tool_calls=result.get("tool_calls", []),
            success=True
        )
    
    except Exception as e:
        return ChatResponse(
            response=f"I apologize, but I encountered an error: {str(e)}. Please try again.",
            tool_calls=[],
            success=False
        )

# ============================================================================
# PRODUCT ENDPOINTS
# ============================================================================

@app.get("/products", response_model=List[schemas.ProductResponse])
def get_all_products(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get all products with optional category filter"""
    query = db.query(models.Product)
    
    if category:
        query = query.filter(models.Product.category.ilike(f"%{category}%"))
    
    return query.offset(skip).limit(limit).all()

@app.get("/products/{product_id}", response_model=schemas.ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get a specific product by ID"""
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.post("/products", response_model=schemas.ProductResponse)
def create_product(product: schemas.ProductCreate, db: Session = Depends(get_db)):
    """Create a new product"""
    db_product = models.Product(**product.dict())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

# ============================================================================
# FOLLOW-UP ENDPOINTS
# ============================================================================

@app.get("/follow-ups", response_model=List[schemas.FollowUpResponse])
def get_all_follow_ups(
    skip: int = 0,
    limit: int = 100,
    hcp_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get all follow-ups with optional filters"""
    query = db.query(models.FollowUp)
    
    if hcp_id:
        query = query.filter(models.FollowUp.hcp_id == hcp_id)
    if status:
        query = query.filter(models.FollowUp.status == status)
    
    return query.order_by(models.FollowUp.follow_up_date).offset(skip).limit(limit).all()

@app.post("/follow-ups", response_model=schemas.FollowUpResponse)
def create_follow_up(follow_up: schemas.FollowUpCreate, db: Session = Depends(get_db)):
    """Create a new follow-up"""
    db_follow_up = models.FollowUp(**follow_up.dict())
    db.add(db_follow_up)
    db.commit()
    db.refresh(db_follow_up)
    return db_follow_up

@app.put("/follow-ups/{follow_up_id}", response_model=schemas.FollowUpResponse)
def update_follow_up(
    follow_up_id: int,
    follow_up_update: schemas.FollowUpUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing follow-up"""
    db_follow_up = db.query(models.FollowUp).filter(models.FollowUp.id == follow_up_id).first()
    if not db_follow_up:
        raise HTTPException(status_code=404, detail="Follow-up not found")
    
    update_data = follow_up_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_follow_up, field, value)
    
    db_follow_up.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_follow_up)
    return db_follow_up

# ============================================================================
# SUMMARY ENDPOINTS
# ============================================================================

@app.get("/interactions/summary/{hcp_id}", response_model=schemas.InteractionSummaryResponse)
def get_interaction_summary(hcp_id: int, num_interactions: int = 5, db: Session = Depends(get_db)):
    """Get AI-generated summary of interactions with an HCP"""
    hcp = db.query(models.HCP).filter(models.HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    
    interactions = db.query(models.Interaction).filter(
        models.Interaction.hcp_id == hcp_id
    ).order_by(models.Interaction.interaction_date.desc()).limit(num_interactions).all()
    
    # Generate summary using AI
    from app.ai_agent import llm
    from langchain_core.messages import HumanMessage
    
    interactions_text = "\n\n".join([
        f"Date: {i.interaction_date}, Type: {i.interaction_type}, Summary: {i.summary}, Sentiment: {i.sentiment}"
        for i in interactions
    ])
    
    summary_prompt = f"Summarize these interactions with {hcp.name}:\n{interactions_text}"
    summary_response = llm.invoke([HumanMessage(content=summary_prompt)])
    
    # Analyze sentiment trend
    sentiments = [i.sentiment for i in interactions if i.sentiment]
    sentiment_trend = "neutral"
    if sentiments:
        positive = sum(1 for s in sentiments if s in ["interested", "very_interested"])
        if positive / len(sentiments) > 0.6:
            sentiment_trend = "positive"
        elif positive / len(sentiments) < 0.3:
            sentiment_trend = "negative"
    
    return {
        "hcp_id": hcp_id,
        "hcp_name": hcp.name,
        "total_interactions": len(interactions),
        "summary": summary_response.content,
        "key_topics": [],
        "sentiment_trend": sentiment_trend,
        "recommended_actions": ["Schedule follow-up", "Share product information"]
    }

# ============================================================================
# DASHBOARD ENDPOINTS
# ============================================================================

@app.get("/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    """Get dashboard statistics"""
    total_hcp = db.query(models.HCP).count()
    total_interactions = db.query(models.Interaction).count()
    pending_follow_ups = db.query(models.FollowUp).filter(models.FollowUp.status == "pending").count()
    
    # Recent interactions
    recent_interactions = db.query(models.Interaction).order_by(
        models.Interaction.created_at.desc()
    ).limit(5).all()
    
    return {
        "total_hcp": total_hcp,
        "total_interactions": total_interactions,
        "pending_follow_ups": pending_follow_ups,
        "recent_interactions": [
            {
                "id": i.id,
                "hcp_name": i.hcp.name if i.hcp else "Unknown",
                "type": i.interaction_type,
                "date": i.interaction_date.isoformat(),
                "summary": i.summary
            }
            for i in recent_interactions
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
