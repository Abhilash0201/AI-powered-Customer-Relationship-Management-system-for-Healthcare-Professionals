# AI-First CRM HCP Module - Pydantic Schemas
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime
from enum import Enum

# Enums
class InteractionType(str, Enum):
    MEETING = "meeting"
    CALL = "call"
    EMAIL = "email"
    VIDEO_CALL = "video_call"

class Sentiment(str, Enum):
    VERY_INTERESTED = "very_interested"
    INTERESTED = "interested"
    NEUTRAL = "neutral"
    NOT_INTERESTED = "not_interested"

class FollowUpStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

# HCP Schemas
class HCPBase(BaseModel):
    name: str
    specialization: Optional[str] = None
    hospital: Optional[str] = None
    location: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None

class HCPCreate(HCPBase):
    pass

class HCPUpdate(BaseModel):
    name: Optional[str] = None
    specialization: Optional[str] = None
    hospital: Optional[str] = None
    location: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None

class HCPResponse(HCPBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# Product Schemas
class ProductBase(BaseModel):
    product_name: str
    description: Optional[str] = None
    category: Optional[str] = None

class ProductCreate(ProductBase):
    pass

class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Interaction Product Schemas
class InteractionProductBase(BaseModel):
    product_id: int
    discussion_notes: Optional[str] = None

class InteractionProductCreate(InteractionProductBase):
    pass

class InteractionProductResponse(InteractionProductBase):
    id: int
    created_at: datetime
    product: Optional[ProductResponse] = None
    
    class Config:
        from_attributes = True

# Interaction Schemas
class InteractionBase(BaseModel):
    hcp_id: int
    interaction_type: InteractionType
    summary: Optional[str] = None
    notes: Optional[str] = None
    sentiment: Optional[Sentiment] = None
    interaction_date: date
    follow_up_date: Optional[date] = None

class InteractionCreate(InteractionBase):
    products: Optional[List[InteractionProductCreate]] = []
    created_by: Optional[str] = "system"

class InteractionUpdate(BaseModel):
    hcp_id: Optional[int] = None
    interaction_type: Optional[InteractionType] = None
    summary: Optional[str] = None
    notes: Optional[str] = None
    sentiment: Optional[Sentiment] = None
    interaction_date: Optional[date] = None
    follow_up_date: Optional[date] = None

class InteractionResponse(InteractionBase):
    id: int
    created_by: Optional[str]
    created_at: datetime
    updated_at: datetime
    hcp: Optional[HCPResponse] = None
    interaction_products: List[InteractionProductResponse] = []
    
    class Config:
        from_attributes = True

# Follow-up Schemas
class FollowUpBase(BaseModel):
    hcp_id: int
    interaction_id: Optional[int] = None
    follow_up_date: date
    description: Optional[str] = None
    status: FollowUpStatus = FollowUpStatus.PENDING

class FollowUpCreate(FollowUpBase):
    pass

class FollowUpUpdate(BaseModel):
    follow_up_date: Optional[date] = None
    description: Optional[str] = None
    status: Optional[FollowUpStatus] = None

class FollowUpResponse(FollowUpBase):
    id: int
    created_at: datetime
    updated_at: datetime
    hcp: Optional[HCPResponse] = None
    interaction: Optional[InteractionResponse] = None
    
    class Config:
        from_attributes = True

# AI Chat Schemas
class ChatMessage(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str
    timestamp: Optional[datetime] = None

class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[ChatMessage]] = []

class ChatResponse(BaseModel):
    response: str
    action_taken: Optional[str] = None
    data: Optional[dict] = None

# AI Extracted Interaction Schema
class ExtractedInteraction(BaseModel):
    doctor_name: Optional[str] = Field(None, description="Name of the doctor")
    interaction_date: Optional[str] = Field(None, description="Date of interaction (can be relative like 'today', 'yesterday')")
    meeting_type: Optional[str] = Field(None, description="Type of interaction: meeting, call, email, video_call")
    discussion_topics: Optional[List[str]] = Field(None, description="Topics discussed")
    products_discussed: Optional[List[str]] = Field(None, description="Products mentioned")
    sentiment: Optional[str] = Field(None, description="Sentiment: very_interested, interested, neutral, not_interested")
    follow_up_actions: Optional[str] = Field(None, description="Any follow-up actions needed")
    notes: Optional[str] = Field(None, description="Additional notes")

# HCP Profile with History
class HCPProfileResponse(BaseModel):
    hcp: HCPResponse
    total_interactions: int
    recent_interactions: List[InteractionResponse]
    pending_follow_ups: List[FollowUpResponse]
    interaction_summary: Optional[str] = None

# Summary Response
class InteractionSummaryResponse(BaseModel):
    hcp_id: int
    hcp_name: str
    total_interactions: int
    summary: str
    key_topics: List[str]
    sentiment_trend: str
    recommended_actions: List[str]
