from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class ReservationCreate(BaseModel):
    name: str
    email: str
    phone: str
    date: str
    time: str
    party_size: int
    special_requests: Optional[str] = None

class Reservation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    date: str
    time: str
    party_size: int
    special_requests: Optional[str] = None
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class OrderItemCreate(BaseModel):
    name: str
    price: float
    quantity: int

class OrderCreate(BaseModel):
    name: str
    email: str
    phone: str
    address: str
    items: List[OrderItemCreate]
    order_type: str  # delivery or pickup
    special_instructions: Optional[str] = None

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    address: str
    items: List[dict]
    order_type: str
    special_instructions: Optional[str] = None
    total: float
    status: str = "pending"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ContactCreate(BaseModel):
    name: str
    email: str
    message: str

class Contact(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    message: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

# Menu data (static for now)
MENU_ITEMS = [
    {"id": "1", "name": "Gyoza", "description": "Pan-fried pork dumplings with crispy bottoms", "price": 280, "category": "Sides", "image": "https://images.pexels.com/photos/2451081/pexels-photo-2451081.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "2", "name": "Nagasaki Ramen", "description": "Rich tonkotsu broth with chashu pork and soft-boiled egg", "price": 420, "category": "Ramen", "image": "https://images.pexels.com/photos/36156698/pexels-photo-36156698.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "3", "name": "Pork Katsudon", "description": "Breaded pork cutlet over rice with egg and onion", "price": 380, "category": "Mains", "image": "https://images.pexels.com/photos/5774002/pexels-photo-5774002.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "4", "name": "Ebi Tempura", "description": "Crispy battered shrimp with tentsuyu dipping sauce", "price": 450, "category": "Sides", "image": "https://images.pexels.com/photos/3345727/pexels-photo-3345727.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "5", "name": "Rainbow Roll", "description": "California roll topped with assorted sashimi", "price": 520, "category": "Sushi", "image": "https://images.pexels.com/photos/6531075/pexels-photo-6531075.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "6", "name": "Salmon Belly Bowl", "description": "Fresh salmon belly sashimi over seasoned rice", "price": 480, "category": "Mains", "image": "https://images.pexels.com/photos/36481289/pexels-photo-36481289.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "7", "name": "Donkatsu Curry Rice", "description": "Japanese curry with breaded pork cutlet", "price": 390, "category": "Mains", "image": "https://images.pexels.com/photos/5305438/pexels-photo-5305438.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "8", "name": "Miso Ramen", "description": "Savory miso broth with corn, butter and chashu", "price": 400, "category": "Ramen", "image": "https://images.pexels.com/photos/36156698/pexels-photo-36156698.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "9", "name": "Salmon Sashimi", "description": "Premium fresh salmon slices", "price": 450, "category": "Sushi", "image": "https://images.pexels.com/photos/6531075/pexels-photo-6531075.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
    {"id": "10", "name": "Takoyaki", "description": "Crispy octopus balls with bonito flakes", "price": 260, "category": "Sides", "image": "https://images.pexels.com/photos/2451081/pexels-photo-2451081.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"},
]

# Routes
@api_router.get("/")
async def root():
    return {"message": "Welcome to Umimatsu Japanese Restaurant API"}

@api_router.get("/menu")
async def get_menu():
    return {"items": MENU_ITEMS, "categories": ["All", "Ramen", "Sushi", "Mains", "Sides"]}

@api_router.get("/menu/{category}")
async def get_menu_by_category(category: str):
    if category.lower() == "all":
        return {"items": MENU_ITEMS}
    filtered = [item for item in MENU_ITEMS if item["category"].lower() == category.lower()]
    return {"items": filtered}

@api_router.post("/reservations", response_model=Reservation)
async def create_reservation(reservation: ReservationCreate):
    reservation_obj = Reservation(**reservation.model_dump())
    doc = reservation_obj.model_dump()
    await db.reservations.insert_one(doc)
    return reservation_obj

@api_router.get("/reservations", response_model=List[Reservation])
async def get_reservations():
    reservations = await db.reservations.find({}, {"_id": 0}).to_list(100)
    return reservations

@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate):
    total = sum(item.price * item.quantity for item in order.items)
    order_obj = Order(
        **order.model_dump(exclude={"items"}),
        items=[item.model_dump() for item in order.items],
        total=total
    )
    doc = order_obj.model_dump()
    await db.orders.insert_one(doc)
    return order_obj

@api_router.get("/orders", response_model=List[Order])
async def get_orders():
    orders = await db.orders.find({}, {"_id": 0}).to_list(100)
    return orders

@api_router.post("/contact", response_model=Contact)
async def create_contact(contact: ContactCreate):
    contact_obj = Contact(**contact.model_dump())
    doc = contact_obj.model_dump()
    await db.contacts.insert_one(doc)
    return contact_obj

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
