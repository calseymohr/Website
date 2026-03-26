from fastapi import FastAPI, APIRouter, HTTPException, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Stripe config
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')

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
    order_type: str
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
    payment_status: str = "unpaid"
    payment_session_id: Optional[str] = None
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

class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_id: str
    session_id: str
    amount: float
    currency: str
    status: str = "initiated"
    payment_status: str = "pending"
    metadata: Optional[Dict[str, str]] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class CheckoutRequest(BaseModel):
    order_id: str
    origin_url: str

class AdminLogin(BaseModel):
    password: str

class UpdateStatus(BaseModel):
    status: str

class UpdatePaymentMethod(BaseModel):
    payment_method: str
    payment_status: Optional[str] = None

# Menu data (static)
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

# Email template helper
def get_reservation_email_html(reservation: dict) -> str:
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: 'Outfit', Arial, sans-serif; background-color: #F9F9F8; margin: 0; padding: 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; background: white; border: 1px solid #E5E5E5; }}
            .header {{ background-color: #1A1A1A; color: white; padding: 30px; text-align: center; }}
            .header h1 {{ margin: 0; font-size: 28px; }}
            .content {{ padding: 30px; }}
            .detail {{ margin-bottom: 15px; }}
            .label {{ color: #666666; font-size: 14px; }}
            .value {{ color: #0F0F0F; font-size: 16px; font-weight: 500; }}
            .highlight {{ background-color: #E63946; color: white; padding: 15px; text-align: center; margin: 20px 0; }}
            .footer {{ padding: 20px; text-align: center; color: #666666; font-size: 14px; border-top: 1px solid #E5E5E5; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Umimatsu</h1>
                <p style="margin: 5px 0 0 0; opacity: 0.8;">Reservation Confirmation</p>
            </div>
            <div class="content">
                <p>Dear {reservation['name']},</p>
                <p>Thank you for your reservation at Umimatsu Japanese Restaurant. Here are your booking details:</p>
                
                <div class="highlight">
                    <strong>{reservation['date']} at {reservation['time']}</strong><br>
                    Party of {reservation['party_size']}
                </div>
                
                <div class="detail">
                    <div class="label">Name</div>
                    <div class="value">{reservation['name']}</div>
                </div>
                <div class="detail">
                    <div class="label">Email</div>
                    <div class="value">{reservation['email']}</div>
                </div>
                <div class="detail">
                    <div class="label">Phone</div>
                    <div class="value">{reservation['phone']}</div>
                </div>
                {f'<div class="detail"><div class="label">Special Requests</div><div class="value">{reservation.get("special_requests", "None")}</div></div>' if reservation.get('special_requests') else ''}
                
                <p style="margin-top: 20px;">If you need to modify or cancel your reservation, please contact us at <strong>0954 157 7355</strong>.</p>
                <p>We look forward to serving you!</p>
            </div>
            <div class="footer">
                UG/F Active Fun Building, 9th Ave corner 28th St, Taguig<br>
                Open Daily: 11:00 AM - 3:00 AM<br>
                © 2026 Umimatsu Japanese Restaurant
            </div>
        </div>
    </body>
    </html>
    """

def get_order_email_html(order: dict) -> str:
    items_html = ""
    for item in order['items']:
        items_html += f"<tr><td style='padding: 10px; border-bottom: 1px solid #E5E5E5;'>{item['name']}</td><td style='padding: 10px; border-bottom: 1px solid #E5E5E5; text-align: center;'>{item['quantity']}</td><td style='padding: 10px; border-bottom: 1px solid #E5E5E5; text-align: right;'>₱{item['price'] * item['quantity']:.2f}</td></tr>"
    
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: 'Outfit', Arial, sans-serif; background-color: #F9F9F8; margin: 0; padding: 20px; }}
            .container {{ max-width: 600px; margin: 0 auto; background: white; border: 1px solid #E5E5E5; }}
            .header {{ background-color: #1A1A1A; color: white; padding: 30px; text-align: center; }}
            .header h1 {{ margin: 0; font-size: 28px; }}
            .content {{ padding: 30px; }}
            table {{ width: 100%; border-collapse: collapse; }}
            th {{ background-color: #F9F9F8; padding: 10px; text-align: left; }}
            .total {{ font-size: 20px; color: #E63946; font-weight: bold; }}
            .footer {{ padding: 20px; text-align: center; color: #666666; font-size: 14px; border-top: 1px solid #E5E5E5; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Umimatsu</h1>
                <p style="margin: 5px 0 0 0; opacity: 0.8;">Order Confirmation</p>
            </div>
            <div class="content">
                <p>Dear {order['name']},</p>
                <p>Thank you for your order! Here's your order summary:</p>
                
                <p><strong>Order Type:</strong> {order['order_type'].capitalize()}</p>
                {f"<p><strong>Delivery Address:</strong> {order['address']}</p>" if order['order_type'] == 'delivery' else ''}
                
                <table>
                    <thead>
                        <tr>
                            <th>Item</th>
                            <th style="text-align: center;">Qty</th>
                            <th style="text-align: right;">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items_html}
                    </tbody>
                </table>
                
                <div style="text-align: right; margin-top: 20px;">
                    <span class="total">Total: ₱{order['total']:.2f}</span>
                </div>
                
                {f"<p style='margin-top: 20px;'><strong>Special Instructions:</strong> {order.get('special_instructions', '')}</p>" if order.get('special_instructions') else ''}
                
                <p style="margin-top: 20px;">For any questions about your order, please contact us at <strong>0954 157 7355</strong>.</p>
            </div>
            <div class="footer">
                UG/F Active Fun Building, 9th Ave corner 28th St, Taguig<br>
                © 2026 Umimatsu Japanese Restaurant
            </div>
        </div>
    </body>
    </html>
    """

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
    
    # Send confirmation email (non-blocking) - MOCKED for now since no Resend key
    logger.info(f"Reservation confirmation email would be sent to {reservation.email}")
    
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
    
    # Send confirmation email (non-blocking) - MOCKED for now
    logger.info(f"Order confirmation email would be sent to {order.email}")
    
    return order_obj

@api_router.get("/orders", response_model=List[Order])
async def get_orders():
    orders = await db.orders.find({}, {"_id": 0}).to_list(100)
    return orders

@api_router.put("/orders/{order_id}/payment-method")
async def update_order_payment_method(order_id: str, payment_update: UpdatePaymentMethod):
    update_data = {"payment_method": payment_update.payment_method}
    if payment_update.payment_status:
        update_data["payment_status"] = payment_update.payment_status
    
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": update_data}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"success": True, "message": "Payment method updated"}

@api_router.post("/contact", response_model=Contact)
async def create_contact(contact: ContactCreate):
    contact_obj = Contact(**contact.model_dump())
    doc = contact_obj.model_dump()
    await db.contacts.insert_one(doc)
    return contact_obj

# Payment endpoints
@api_router.post("/checkout/create-session")
async def create_checkout_session(request: CheckoutRequest, http_request: Request):
    # Get order from database
    order = await db.orders.find_one({"id": request.order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check if already paid
    if order.get('payment_status') == 'paid':
        raise HTTPException(status_code=400, detail="Order already paid")
    
    # Initialize Stripe
    host_url = request.origin_url
    webhook_url = f"{str(http_request.base_url)}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Create checkout session
    success_url = f"{host_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{host_url}/payment-cancelled?order_id={request.order_id}"
    
    # Convert PHP to USD (approximate rate) - amount must be float
    amount_usd = float(order['total']) / 56.0  # Approximate PHP to USD
    
    checkout_request = CheckoutSessionRequest(
        amount=round(amount_usd, 2),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "order_id": request.order_id,
            "customer_email": order['email'],
            "customer_name": order['name']
        }
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction record
    transaction = PaymentTransaction(
        order_id=request.order_id,
        session_id=session.session_id,
        amount=round(amount_usd, 2),
        currency="usd",
        status="initiated",
        payment_status="pending",
        metadata={"order_id": request.order_id}
    )
    await db.payment_transactions.insert_one(transaction.model_dump())
    
    # Update order with session ID
    await db.orders.update_one(
        {"id": request.order_id},
        {"$set": {"payment_session_id": session.session_id}}
    )
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, http_request: Request):
    # Initialize Stripe
    webhook_url = f"{str(http_request.base_url)}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Get checkout status
    status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction and order if paid
    if status.payment_status == "paid":
        # Check if already processed
        transaction = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        if transaction and transaction.get('payment_status') != 'paid':
            # Update transaction
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"status": "completed", "payment_status": "paid"}}
            )
            
            # Update order
            order_id = status.metadata.get('order_id')
            if order_id:
                await db.orders.update_one(
                    {"id": order_id},
                    {"$set": {"payment_status": "paid", "status": "confirmed"}}
                )
    
    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount_total": status.amount_total,
        "currency": status.currency,
        "metadata": status.metadata
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    webhook_url = f"{str(request.base_url)}api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        
        if webhook_response.payment_status == "paid":
            order_id = webhook_response.metadata.get('order_id')
            if order_id:
                await db.orders.update_one(
                    {"id": order_id},
                    {"$set": {"payment_status": "paid", "status": "confirmed"}}
                )
                await db.payment_transactions.update_one(
                    {"session_id": webhook_response.session_id},
                    {"$set": {"status": "completed", "payment_status": "paid"}}
                )
        
        return {"status": "success"}
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

# Admin endpoints
@api_router.post("/admin/login")
async def admin_login(login: AdminLogin):
    if login.password == ADMIN_PASSWORD:
        return {"success": True, "message": "Login successful"}
    raise HTTPException(status_code=401, detail="Invalid password")

@api_router.get("/admin/reservations")
async def admin_get_reservations():
    reservations = await db.reservations.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"reservations": reservations}

@api_router.put("/admin/reservations/{reservation_id}/status")
async def admin_update_reservation_status(reservation_id: str, status_update: UpdateStatus):
    result = await db.reservations.update_one(
        {"id": reservation_id},
        {"$set": {"status": status_update.status}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return {"success": True, "message": "Status updated"}

@api_router.delete("/admin/reservations/{reservation_id}")
async def admin_delete_reservation(reservation_id: str):
    result = await db.reservations.delete_one({"id": reservation_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return {"success": True, "message": "Reservation deleted"}

@api_router.get("/admin/orders")
async def admin_get_orders():
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"orders": orders}

@api_router.put("/admin/orders/{order_id}/status")
async def admin_update_order_status(order_id: str, status_update: UpdateStatus):
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status_update.status}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"success": True, "message": "Status updated"}

@api_router.get("/admin/stats")
async def admin_get_stats():
    total_reservations = await db.reservations.count_documents({})
    pending_reservations = await db.reservations.count_documents({"status": "pending"})
    confirmed_reservations = await db.reservations.count_documents({"status": "confirmed"})
    
    total_orders = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"status": "pending"})
    paid_orders = await db.orders.count_documents({"payment_status": "paid"})
    
    # Calculate revenue
    paid_orders_list = await db.orders.find({"payment_status": "paid"}, {"_id": 0, "total": 1}).to_list(1000)
    total_revenue = sum(order.get('total', 0) for order in paid_orders_list)
    
    return {
        "reservations": {
            "total": total_reservations,
            "pending": pending_reservations,
            "confirmed": confirmed_reservations
        },
        "orders": {
            "total": total_orders,
            "pending": pending_orders,
            "paid": paid_orders,
            "revenue": total_revenue
        }
    }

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
