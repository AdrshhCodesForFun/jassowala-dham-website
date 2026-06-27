from fastapi import FastAPI, APIRouter, HTTPException, Request, Query, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import razorpay
import resend
import asyncio
import bcrypt
import requests
import urllib.parse
import re
import html




ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Razorpay client
razorpay_client = razorpay.Client(auth=(os.environ.get('RAZORPAY_KEY_ID'), os.environ.get('RAZORPAY_KEY_SECRET')))

def is_razorpay_mocked():
    key_id = os.environ.get('RAZORPAY_KEY_ID', '')
    return not key_id or "xxxx" in key_id or key_id == "your_razorpay_key_id" or os.environ.get('BYPASS_PAYMENT', '').lower() == 'true'


# Resend setup
resend.api_key = os.environ.get('RESEND_API_KEY')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
CONTACT_RECEIVER_EMAIL = os.environ.get('CONTACT_RECEIVER_EMAIL', 'contact@jassowala.org')

# JWT and Security Settings
SECRET_KEY = os.environ.get("SECRET_KEY", "jassowala_default_secret_key_change_me_in_production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 hours
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "adarsh031")

security = HTTPBearer()
limiter = Limiter(key_func=get_remote_address)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        role = payload.get("role")
        email = payload.get("sub")
        if not email:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload"
            )
        return {"email": email, "role": role}
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

async def require_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden: Admin role required"
        )
    return current_user

# Create the main app
app = FastAPI()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ===================== MODELS =====================

class PujaBooking(BaseModel):
    booking_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    puja_name: str
    puja_amount: int
    devotee_name: str
    devotee_email: EmailStr
    devotee_phone: str
    devotee_address: Optional[str] = None
    special_instructions: Optional[str] = None
    payment_status: str = "pending"
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PujaBookingCreate(BaseModel):
    puja_name: str
    puja_amount: int
    devotee_name: str
    devotee_email: EmailStr
    devotee_phone: str
    devotee_address: Optional[str] = None
    special_instructions: Optional[str] = None

class DonationOrder(BaseModel):
    amount: int
    purpose: str
    donor_name: str
    donor_email: EmailStr
    donor_phone: str

class ContactForm(BaseModel):
    name: str
    email: EmailStr
    phone: str
    subject: str
    message: str

class SevaRegistration(BaseModel):
    seva_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    phone: str
    city: str
    seva_type: str
    availability: str
    message: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SevaRegistrationCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    city: str
    seva_type: str
    availability: str
    message: Optional[str] = None

class KundaliRequest(BaseModel):
    request_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    full_name: str
    date_of_birth: str
    time_of_birth: str
    place_of_birth: str
    gender: str
    email: EmailStr
    phone: str
    request_type: str = "kundali"
    payment_status: str = "pending"
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class KundaliRequestCreate(BaseModel):
    full_name: str
    date_of_birth: str
    time_of_birth: str
    place_of_birth: str
    gender: str
    email: EmailStr
    phone: str
    request_type: str = "kundali"

class KundaliMilanRequest(BaseModel):
    request_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    boy_name: str
    boy_dob: str
    boy_time: str
    boy_place: str
    girl_name: str
    girl_dob: str
    girl_time: str
    girl_place: str
    email: EmailStr
    phone: str
    payment_status: str = "pending"
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class KundaliMilanRequestCreate(BaseModel):
    boy_name: str
    boy_dob: str
    boy_time: str
    boy_place: str
    girl_name: str
    girl_dob: str
    girl_time: str
    girl_place: str
    email: EmailStr
    phone: str

class NewsletterSubscription(BaseModel):
    subscription_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NewsletterSubscriptionCreate(BaseModel):
    email: EmailStr

class PaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    booking_id: str

class DonationPaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

# --- New models ---

class GalleryItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    image_url: str
    category: str
    tags: Optional[List[str]] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GalleryItemCreate(BaseModel):
    title: str
    description: str
    image_url: str
    category: str
    tags: Optional[List[str]] = []

class YouTubeVideo(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    youtube_url: str
    category: str  # darshan / teaching / event / bhajan
    description: str
    is_live: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class YouTubeVideoCreate(BaseModel):
    title: str
    youtube_url: str
    category: str
    description: str
    is_live: bool = False

class GalleryItemUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None

class YouTubeVideoUpdate(BaseModel):
    title: Optional[str] = None
    youtube_url: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    is_live: Optional[bool] = None

class EventRegistration(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    event_id: str
    name: str
    email: EmailStr
    phone: str
    num_attendees: int = 1
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EventRegistrationCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    num_attendees: int = 1

class TestimonialCreate(BaseModel):
    name: str
    location: str
    text: str
    rating: int = 5

class PujaCreate(BaseModel):
    name: str
    category: str
    description: str
    duration: str
    dakshina: int
    benefits: List[str]

class PujaUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    duration: Optional[str] = None
    dakshina: Optional[int] = None
    benefits: Optional[List[str]] = None

class EventCreate(BaseModel):
    title: str
    category: str
    date: str
    time: str
    description: str
    location: str
    image_placeholder: Optional[str] = None
    image_url: Optional[str] = None

class EventUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    image_placeholder: Optional[str] = None
    image_url: Optional[str] = None


class UserCreate(BaseModel):
    name: str = Field(..., max_length=100)
    email: EmailStr
    phone: str = Field(..., pattern=r"^\d{10}$")
    password: str = Field(..., min_length=8, max_length=100)

class UserLogin(BaseModel):
    email: str = Field(..., max_length=254)
    password: str = Field(..., max_length=100)



# --- Product models ---

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str
    image_url: str
    rating: float = 4.5
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image_url: str

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    image_url: Optional[str] = None


# --- Shop Checkout models ---

class ShopOrderItem(BaseModel):
    id: str
    name: str
    price: float
    quantity: int

class ShopOrderCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str
    address: str
    city: str
    state: str
    pincode: str
    items: List[ShopOrderItem]
    amount: float

class ShopPaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


# ===================== SEED DATA =====================

SEED_PUJAS = [
    {
        "id": "kali-maha-puja",
        "name": "Kali Maha Puja",
        "category": "Kali Pujas",
        "description": "Complete Mahakali worship with tantric rituals, offerings, and havan for removing obstacles and receiving divine blessings.",
        "duration": "3 hours",
        "dakshina": 2100,
        "benefits": ["Removes negative energies", "Brings prosperity", "Divine protection"]
    },
    {
        "id": "navratri-havan",
        "name": "Navratri Special Havan",
        "category": "Festivals",
        "description": "Sacred fire ceremony during Navratri with 108 offerings to Maa Kali for spiritual elevation and material prosperity.",
        "duration": "2 hours",
        "dakshina": 1500,
        "benefits": ["Festival blessings", "Family harmony", "Success in endeavors"]
    },
    {
        "id": "rudra-abhishek",
        "name": "Rudra Abhishek",
        "category": "Abhishek",
        "description": "Abhishek of Shivling with milk, honey, and sacred items while chanting Rudra mantras for health and peace.",
        "duration": "1.5 hours",
        "dakshina": 1100,
        "benefits": ["Health improvement", "Mental peace", "Spiritual growth"]
    },
    {
        "id": "satyanarayan-katha",
        "name": "Satyanarayan Katha",
        "category": "Kathas",
        "description": "Traditional Satyanarayan puja and katha for family well-being, prosperity, and fulfillment of wishes.",
        "duration": "2 hours",
        "dakshina": 900,
        "benefits": ["Wish fulfillment", "Family happiness", "Financial stability"]
    },
    {
        "id": "baglamukhi-puja",
        "name": "Baglamukhi Puja",
        "category": "Kali Pujas",
        "description": "Powerful puja to Maa Baglamukhi for victory over enemies, legal matters, and protection from negative forces.",
        "duration": "2.5 hours",
        "dakshina": 1800,
        "benefits": ["Victory in legal matters", "Enemy protection", "Success in competitions"]
    },
    {
        "id": "mahamrityunjaya-havan",
        "name": "Mahamrityunjaya Havan",
        "category": "Havans",
        "description": "Sacred havan with Mahamrityunjaya mantra for health, longevity, and protection from illness.",
        "duration": "2 hours",
        "dakshina": 1300,
        "benefits": ["Health protection", "Long life", "Disease prevention"]
    },
    {
        "id": "kali-ashtami-special",
        "name": "Kali Ashtami Special Puja",
        "category": "Festivals",
        "description": "Special tantric puja performed on Kali Ashtami for receiving Maa's powerful blessings and transformation.",
        "duration": "4 hours",
        "dakshina": 2500,
        "benefits": ["Spiritual transformation", "Powerful blessings", "Karma cleansing"]
    },
    {
        "id": "sunderkand-path",
        "name": "Sunderkand Path",
        "category": "Kathas",
        "description": "Recitation of Sunderkand from Ramcharitmanas for removing obstacles and bringing Hanuman Ji's blessings.",
        "duration": "2 hours",
        "dakshina": 700,
        "benefits": ["Obstacle removal", "Courage and strength", "Divine protection"]
    }
]

SEED_EVENTS = [
    {
        "id": "navratri-2025",
        "title": "Navratri Mahapuja 2025",
        "category": "Festival",
        "date": "2025-09-21",
        "time": "6:00 AM - 9:00 AM",
        "description": "Nine days of divine celebration with special pujas, havans, and darshan of Maa Kali in her nine forms.",
        "location": "Main Temple Hall",
        "image_placeholder": "navratri"
    },
    {
        "id": "kali-ashtami-2025",
        "title": "Kali Ashtami Special Havan",
        "category": "Festival",
        "date": "2025-08-15",
        "time": "11:00 PM - 2:00 AM",
        "description": "Midnight tantric rituals and havan for Maa Kali on this most auspicious night.",
        "location": "Havan Kund",
        "image_placeholder": "kali_ashtami"
    },
    {
        "id": "guru-purnima-2025",
        "title": "Guru Purnima Celebration",
        "category": "Festival",
        "date": "2025-07-13",
        "time": "5:00 AM - 12:00 PM",
        "description": "Honor the Guru tradition with special puja, discourse by Peethadheeshwar, and community seva.",
        "location": "Temple Complex",
        "image_placeholder": "guru_purnima"
    },
    {
        "id": "monthly-havan",
        "title": "Monthly Community Havan",
        "category": "Havan",
        "date": "2025-06-01",
        "time": "7:00 AM - 9:00 AM",
        "description": "Open to all devotees. Join us for collective prayers and sacred fire ceremony.",
        "location": "Havan Kund",
        "image_placeholder": "havan"
    },
    {
        "id": "spiritual-discourse",
        "title": "Spiritual Discourse - The Path of Bhakti",
        "category": "Discourse",
        "date": "2025-06-15",
        "time": "6:00 PM - 8:00 PM",
        "description": "Enlightening discourse by Pt. Abhishek Gaur Ji on the essence of devotion and surrender.",
        "location": "Satsang Hall",
        "image_placeholder": "discourse"
    }
]

SEED_TESTIMONIALS = [
    {
        "id": "1",
        "name": "Priya Sharma",
        "location": "Delhi",
        "text": "The divine energy at Jassowala Dham is beyond words. After the Kali Maha Puja, my life completely transformed. I found peace and prosperity that I had been seeking for years.",
        "rating": 5,
        "status": "approved"
    },
    {
        "id": "2",
        "name": "Rajesh Kumar",
        "location": "Mumbai",
        "text": "Pt. Abhishek Gaur Ji's guidance has been life-changing. The kundali consultation helped me make important life decisions. Highly recommended for anyone seeking spiritual direction.",
        "rating": 5,
        "status": "approved"
    },
    {
        "id": "3",
        "name": "Anita Verma",
        "location": "Jaipur",
        "text": "I participated in Navratri celebrations at Jassowala Dham and felt Maa's presence so strongly. The rituals are performed with such devotion and authenticity. Jai Maa Kali!",
        "rating": 5,
        "status": "approved"
    },
    {
        "id": "4",
        "name": "Vikram Singh",
        "location": "Lucknow",
        "text": "The Mahamrityunjaya Havan for my father's health brought miraculous results. Forever grateful to Maa Kali and the sacred rituals performed here.",
        "rating": 5,
        "status": "approved"
    },
    {
        "id": "5",
        "name": "Meera Patel",
        "location": "Ahmedabad",
        "text": "Doing seva at the temple has been the most fulfilling experience of my life. The community is warm and welcoming. This is truly a divine abode.",
        "rating": 5,
        "status": "approved"
    }
]

SEED_TEACHINGS = [
    {
        "id": "1",
        "title": "The Sacred Feminine: Understanding Maa Kali",
        "category": "Devotion",
        "author": "Pt. Abhishek Gaur Ji",
        "date": "2025-05-20",
        "excerpt": "Maa Kali represents the ultimate reality beyond form and formlessness. She is the destroyer of ego and the giver of liberation...",
        "read_time": "8 min",
        "image_placeholder": "kali_wisdom",
        "content": (
            "Maa Kali represents the ultimate reality beyond form and formlessness. She is the destroyer of ego "
            "and the giver of liberation. In the Shakta tradition, Kali is not merely a deity to be feared—She is "
            "the Divine Mother who annihilates the illusions that bind the soul. Her dark complexion symbolises the "
            "infinite void from which all creation emerges, and Her garland of skulls represents the letters of the "
            "Sanskrit alphabet, the very building blocks of manifest reality.\n\n"
            "To worship Maa Kali is to embrace transformation. The sincere devotee learns to surrender every "
            "attachment, every false identity, at Her lotus feet. She strips away the layers of conditioning and "
            "reveals the luminous Self within. The tantric texts teach that Kali is Shakti Herself—the dynamic "
            "power that moves through all of existence. Without Her, even Lord Shiva remains inert, a shava "
            "(corpse). Together they represent the inseparable union of consciousness and energy.\n\n"
            "In our daily sadhana at Jassowala Dham, we invoke Maa Kali not out of fear but out of profound love. "
            "Every mantra, every offering, is an act of devotion that brings us closer to Her infinite grace. "
            "Whether you chant the simple 'Krim' bija mantra or perform elaborate rituals, the essence remains "
            "the same: total surrender to the Divine Mother. She promises that those who take refuge in Her will "
            "never perish. Jai Maa Kali!"
        )
    },
    {
        "id": "2",
        "title": "The Power of Mantra Sadhana",
        "category": "Sadhana",
        "author": "Pt. Abhishek Gaur Ji",
        "date": "2025-05-15",
        "excerpt": "Mantra is not just sound—it is the vibration of consciousness itself. Regular mantra practice can transform your entire being...",
        "read_time": "6 min",
        "image_placeholder": "mantra",
        "content": (
            "Mantra is not just sound—it is the vibration of consciousness itself. The ancient rishis discovered "
            "that certain sound patterns, when chanted with the correct intonation, rhythm, and devotion, can "
            "unlock dormant energies within the human body and mind. The word 'mantra' itself is derived from "
            "'manas' (mind) and 'tra' (instrument of liberation), meaning that which liberates the mind.\n\n"
            "Regular mantra practice rewires the neural pathways in your brain and purifies the subtle energy "
            "channels (nadis) in your body. When you sit in meditation and repeat your mantra with single-pointed "
            "focus, the scattered energies of the mind begin to converge. Over time, the mantra takes on a life of "
            "its own—it begins to chant itself even when you are not consciously practising. This is called ajapa "
            "japa, and it is a sign that the mantra has taken root in your consciousness.\n\n"
            "At Jassowala Dham, we emphasise the importance of receiving mantra diksha (initiation) from a "
            "qualified guru. A mantra that has been energised through the guru's own tapasya carries a living "
            "shakti that greatly accelerates the devotee's spiritual progress. Begin with as little as 108 "
            "repetitions daily, preferably during the brahma muhurta (4:00–6:00 AM), and gradually increase "
            "your practice. The fruits of consistent mantra sadhana are immeasurable—peace, clarity, and "
            "ultimately, liberation."
        )
    },
    {
        "id": "3",
        "title": "Tantric Worship: Beyond Misconceptions",
        "category": "Tantra",
        "author": "Pt. Abhishek Gaur Ji",
        "date": "2025-05-10",
        "excerpt": "Tantra is the science of expansion. It teaches us to see the divine in everything and transcend the duality of existence...",
        "read_time": "10 min",
        "image_placeholder": "tantra",
        "content": (
            "Tantra is the science of expansion. It teaches us to see the divine in everything and transcend the "
            "duality of existence. Unfortunately, centuries of misrepresentation have reduced this profound "
            "spiritual science to sensationalist caricatures in popular culture. In truth, Tantra is one of the "
            "most systematic and comprehensive paths to self-realisation available to seekers.\n\n"
            "The tantric worldview holds that the material world is not an obstacle to spiritual growth but a "
            "vehicle for it. Unlike renunciant traditions that ask you to withdraw from the world, Tantra invites "
            "you to engage with life fully and consciously. Every experience—from the taste of food to the beauty "
            "of nature—can become a doorway to the divine when approached with awareness. The tantric practitioner "
            "learns to see Shakti (divine energy) pulsating in every atom of creation.\n\n"
            "At Jassowala Dham, we follow the Kaula and Siddha traditions of tantric worship. Our rituals honour "
            "the five elements, invoke the ten Mahavidyas, and utilise yantras, mantras, and mudras to create "
            "powerful fields of spiritual energy. The goal is always the same: to awaken the Kundalini Shakti "
            "resting at the base of the spine and guide Her upward through the chakras until She unites with "
            "Shiva at the crown. This union is the ultimate liberation—moksha."
        )
    },
    {
        "id": "4",
        "title": "Living with Devotion in Modern Times",
        "category": "Lifestyle",
        "author": "Pt. Abhishek Gaur Ji",
        "date": "2025-05-05",
        "excerpt": "Bhakti doesn't require leaving the world. It's about bringing the divine into every moment of your daily life...",
        "read_time": "7 min",
        "image_placeholder": "devotion",
        "content": (
            "Bhakti doesn't require leaving the world. It's about bringing the divine into every moment of your "
            "daily life. In our fast-paced modern existence, many devotees feel torn between their worldly "
            "responsibilities and their longing for spiritual depth. The great acharyas have always taught that "
            "true bhakti is not about running away from life but about transforming every action into an offering.\n\n"
            "Start your day with a simple prayer and a few minutes of meditation. Offer your morning tea as "
            "prasad before drinking it. When you drive to work, chant a mantra instead of listening to the news. "
            "When you face a difficult colleague, see Maa Kali testing your patience and compassion. These small "
            "shifts in awareness accumulate over time and gradually transform your entire relationship with life.\n\n"
            "The Bhagavad Gita teaches 'Yogah karmasu kaushalam'—yoga is excellence in action. You don't need to "
            "sit in a cave to attain God. Cook your family's meal with love and it becomes bhog (divine offering). "
            "Serve your parents and it becomes the highest seva. Perform your professional duties with integrity "
            "and it becomes karma yoga. At Jassowala Dham, we encourage every devotee to build a daily routine "
            "that weaves spiritual practice into the fabric of ordinary life. This is the path of the householder "
            "saint—and it is available to everyone."
        )
    },
    {
        "id": "5",
        "title": "The Significance of Navratri",
        "category": "Festivals",
        "author": "Pt. Abhishek Gaur Ji",
        "date": "2025-04-28",
        "excerpt": "Nine nights of divine worship represent the nine forms of Shakti and the journey from darkness to light...",
        "read_time": "9 min",
        "image_placeholder": "navratri_teaching",
        "content": (
            "Nine nights of divine worship represent the nine forms of Shakti and the journey from darkness to "
            "light. Navratri is far more than a cultural festival—it is a spiritual technology designed by the "
            "ancient sages to harness the cosmic energies that are at their peak during the equinoxes. The nine "
            "nights correspond to the nine forms of the Divine Mother, each representing a distinct aspect of "
            "Shakti: from Shailaputri (the daughter of the mountain) to Siddhidatri (the bestower of perfection).\n\n"
            "During Navratri, the Earth's magnetic field undergoes subtle changes that make the human body more "
            "receptive to spiritual practices. This is why fasting, mantra japa, and meditation performed during "
            "these nine nights yield exponentially greater results than at other times. The three cycles of three "
            "days represent the three gunas: the first three days invoke Maa Durga (tamas-destroying energy), "
            "the next three honour Maa Lakshmi (rajas-balancing energy), and the final three worship Maa "
            "Saraswati (sattva-enhancing energy).\n\n"
            "At Jassowala Dham, Navratri is celebrated with unbroken devotion. Each evening, the temple resonates "
            "with the sound of hundreds of devotees chanting the Durga Saptashati. Elaborate alankar (decoration) "
            "of the Goddess, special bhog preparations, and the lighting of 108 lamps create an atmosphere of "
            "transcendent beauty. We invite every devotee to immerse themselves fully in these nine nights—for "
            "Maa promises: 'Those who worship Me during Navratri with pure heart shall be freed from all sorrows.'"
        )
    },
    {
        "id": "6",
        "title": "Karma and Liberation",
        "category": "Philosophy",
        "author": "Pt. Abhishek Gaur Ji",
        "date": "2025-04-22",
        "excerpt": "Understanding karma is the first step to liberation. Every action plants a seed in the field of consciousness...",
        "read_time": "11 min",
        "image_placeholder": "karma",
        "content": (
            "Understanding karma is the first step to liberation. Every action plants a seed in the field of "
            "consciousness, and in due season, that seed bears fruit. The law of karma is not a system of "
            "punishment or reward—it is simply the universe's way of maintaining balance. What you sow, you "
            "reap; what you give, returns to you. This is the fundamental principle that governs all of "
            "manifest existence.\n\n"
            "There are three types of karma that every seeker must understand. Sanchita karma is the accumulated "
            "storehouse of all actions from all past lives. Prarabdha karma is the portion of sanchita that has "
            "begun to bear fruit and is responsible for your current life circumstances—your body, family, talents, "
            "and challenges. Kriyamana karma is the new karma you are creating right now through your present "
            "actions. While prarabdha must be experienced, kriyamana can be consciously shaped.\n\n"
            "The great teachers tell us that liberation (moksha) is not about escaping karma but about "
            "transcending it. Through selfless action (nishkama karma), devotion (bhakti), knowledge (jnana), "
            "and the grace of the guru, we can exhaust our karmic debts and awaken to our true nature—which is "
            "beyond birth and death. At Jassowala Dham, we teach that every moment is an opportunity to create "
            "good karma: serve without expectation, love without condition, and surrender the fruits of all "
            "actions to the Divine Mother. This is the path to eternal freedom."
        )
    }
]

SEED_GALLERY = [
    {
        "id": "gal-1",
        "title": "Maa Kali Idol - Main Sanctum",
        "description": "The magnificent idol of Maa Kali in the main sanctum of Jassowala Dham, adorned with flowers and jewellery.",
        "image_url": "https://content.jdmagicbox.com/comp/dehradun/y1/9999px135.x135.221014231457.l1y1/catalogue/shivshakti-mhakali-sidh-peth-jassowaladhaam-dehradun-temples-w3aqyocp0e.jpg",
        "category": "Temple",
        "tags": ["kali", "sanctum", "idol"],
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "gal-2",
        "title": "Jassowala Dham Divya Darbar Live",
        "description": "Footage from the live Divya Darbar ceremony showing the temple gathering and proceedings.",
        "image_url": "https://img.youtube.com/vi/mjFoHSN_gq8/maxresdefault.jpg",
        "category": "Community",
        "tags": ["darbar", "live", "devotees"],
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "gal-3",
        "title": "Temple Architecture at Sunset",
        "description": "The ornate temple architecture bathed in the golden light of sunset, showcasing traditional craftsmanship.",
        "image_url": "https://content.jdmagicbox.com/comp/dehradun/y1/9999px135.x135.221014231457.l1y1/catalogue/shivshakti-mhakali-sidh-peth-jassowaladhaam-dehradun-temples-17f93hmlsx.jpg",
        "category": "Temple",
        "tags": ["architecture", "sunset", "exterior"],
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "gal-4",
        "title": "Devotees During Aarti",
        "description": "Devotees gathered for the evening aarti, their faces glowing in the light of oil lamps.",
        "image_url": "https://content.jdmagicbox.com/comp/dehradun/y1/9999px135.x135.221014231457.l1y1/catalogue/shivshakti-mhakali-sidh-peth-jassowaladhaam-dehradun-temples-o2t780ojls.jpg",
        "category": "Devotees",
        "tags": ["aarti", "devotees", "evening"],
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "gal-5",
        "title": "Maa Kaali Sadhna Discourse",
        "description": "Pt. Abhishek Gaur Ji explaining the significance of Maa Kaali and Yogini sadhnas at Jassowala Dham.",
        "image_url": "https://img.youtube.com/vi/LBi1OBg644E/maxresdefault.jpg",
        "category": "Teachings",
        "tags": ["sadhna", "kali", "discourse"],
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "gal-6",
        "title": "Guru Gyan & Weekly Satsang",
        "description": "Spiritual wisdom and guidance shared by Pt. Abhishek Gaur Ji during the weekly satsang at Jassowala Dham.",
        "image_url": "https://img.youtube.com/vi/XrZWQIiKhnE/maxresdefault.jpg",
        "category": "Teachings",
        "tags": ["satsang", "guru", "teachings"],
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "gal-7",
        "title": "Morning Abhishek",
        "description": "The sacred Shivling being bathed with milk and honey during the morning Rudra Abhishek ceremony.",
        "image_url": "https://content.jdmagicbox.com/comp/dehradun/y1/9999px135.x135.221014231457.l1y1/catalogue/shivshakti-mhakali-sidh-peth-jassowaladhaam-dehradun-temples-rtalpbu22s.jpg",
        "category": "Rituals",
        "tags": ["abhishek", "shivling", "morning"],
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "gal-8",
        "title": "Flower Garlands and Offerings",
        "description": "Vibrant flower garlands prepared as offerings for the deities during special pujas.",
        "image_url": "https://content.jdmagicbox.com/comp/dehradun/y1/9999px135.x135.221014231457.l1y1/catalogue/shivshakti-mhakali-sidh-peth-jassowaladhaam-dehradun-temples-im0fv3ji2c.jpg",
        "category": "Rituals",
        "tags": ["flowers", "garlands", "offerings"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
]

SEED_VIDEOS = [
    {
        "id": str(uuid.uuid4()),
        "title": "Jassowala Dham - Live Darshan",
        "youtube_url": "https://www.youtube.com/embed/live_stream?channel=UCSRqVH3IzLgp5EwvEuI1gaw",
        "category": "darshan",
        "description": "Live darshan from the main sanctum of Jassowala Dham. Experience the divine presence of Maa Kali from anywhere in the world.",
        "is_live": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Hanuman Chalisa - Divine Chanting",
        "youtube_url": "https://www.youtube.com/embed/AETFvQonfV8",
        "category": "bhajan",
        "description": "Soulful rendition of Hanuman Chalisa chanted with devotion by the temple priests.",
        "is_live": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Kali Maa Aarti - Om Jai Kali Maa",
        "youtube_url": "https://www.youtube.com/embed/i1gxPDwlBGI",
        "category": "bhajan",
        "description": "The powerful evening aarti of Maa Kali with traditional instruments and devotional singing.",
        "is_live": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "The Path of Bhakti - Spiritual Discourse",
        "youtube_url": "https://www.youtube.com/embed/1iYROVKmEIo",
        "category": "teaching",
        "description": "Pt. Abhishek Gaur Ji explains the essence of bhakti yoga and how to practise devotion in modern life.",
        "is_live": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Mahamrityunjaya Mantra - 108 Times",
        "youtube_url": "https://www.youtube.com/embed/ZDHOQOqOd9I",
        "category": "bhajan",
        "description": "Powerful chanting of the Mahamrityunjaya mantra 108 times for health, longevity, and inner peace.",
        "is_live": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Navratri 2025 Highlights",
        "youtube_url": "https://www.youtube.com/embed/3Lx2FeOBfhU",
        "category": "event",
        "description": "Highlights from the grand Navratri celebrations at Jassowala Dham with special pujas and cultural events.",
        "is_live": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
]

SEED_PRODUCTS = [
    {
        "id": "prod-1",
        "name": "Ek Mukhi Rudraksh (1 Mukhi)",
        "description": "Highly auspicious certified natural 1-Mukhi Rudraksh bead, representing Lord Shiva. Energized with custom Vedic mantras at Jassowala Dham.",
        "price": 5100.0,
        "category": "Rudraksh",
        "image_url": "https://images.unsplash.com/photo-1609137144814-722374e2d3bb?q=80&w=600&auto=format&fit=crop",
        "rating": 4.9,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-2",
        "name": "Panch Mukhi Rudraksh Mala",
        "description": "Premium 108+1 beads Panch Mukhi (5-Mukhi) Rudraksh Japa Mala for daily chanting, meditation, health, and spiritual alignment.",
        "price": 501.0,
        "category": "Malas",
        "image_url": "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?q=80&w=600&auto=format&fit=crop",
        "rating": 4.8,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-3",
        "name": "Natural Yellow Sapphire (Pukhraj)",
        "description": "Certified natural yellow sapphire gemstone of planet Jupiter (Guru). Energized for wisdom, good fortune, and academic or business success.",
        "price": 15000.0,
        "category": "Gemstones",
        "image_url": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=600&auto=format&fit=crop",
        "rating": 4.7,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-4",
        "name": "Natural Ruby Gemstone (Manik)",
        "description": "Certified natural ruby gemstone of the Sun planet (Surya). Energized for power, leadership qualities, confidence, and vital energy.",
        "price": 12000.0,
        "category": "Gemstones",
        "image_url": "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=600&auto=format&fit=crop",
        "rating": 4.9,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-5",
        "name": "Energized Sphatik Mala",
        "description": "Pure quartz crystal (Sphatik) mala for cooling body energy, bringing mental peace, enhancing concentration, and performing Japa.",
        "price": 1200.0,
        "category": "Malas",
        "image_url": "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?q=80&w=600&auto=format&fit=crop",
        "rating": 4.6,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-6",
        "name": "Brass Maa Kali Idol",
        "description": "Stunning handcrafted solid brass idol of Goddess Kali. Energized at Jassowala Dham for protection, strength, and warding off negativity.",
        "price": 3500.0,
        "category": "Yantras & Idols",
        "image_url": "https://images.unsplash.com/photo-1608976328267-e673d3ec06ce?q=80&w=600&auto=format&fit=crop",
        "rating": 4.9,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-7",
        "name": "Siddha Maa Kali Yantra",
        "description": "Energized copper plate yantra of Goddess Kali for home or office altar, offering ultimate protection from negative energy and black magic.",
        "price": 2100.0,
        "category": "Yantras & Idols",
        "image_url": "https://images.unsplash.com/photo-1576016770956-debb63d90029?q=80&w=600&auto=format&fit=crop",
        "rating": 4.8,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": "prod-8",
        "name": "Sacred Tulsi Mala",
        "description": "Handmade sacred Tulsi wood beads mala for neck-wearing or chanting Krishna/Rama and Vishnu mantras.",
        "price": 250.0,
        "category": "Malas",
        "image_url": "https://images.unsplash.com/photo-1596178060810-72cb7a618f83?q=80&w=600&auto=format&fit=crop",
        "rating": 4.7,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
]


# ===================== DATABASE SEEDING =====================

@app.on_event("startup")
async def seed_database():
    """Populate MongoDB collections with initial data if they are empty."""
    try:
        # Seed pujas
        if await db.pujas.count_documents({}) == 0:
            await db.pujas.insert_many(SEED_PUJAS)
            logger.info("Seeded pujas collection with %d items", len(SEED_PUJAS))

        # Seed events
        if await db.events.count_documents({}) == 0:
            await db.events.insert_many(SEED_EVENTS)
            logger.info("Seeded events collection with %d items", len(SEED_EVENTS))

        # Seed testimonials
        if await db.testimonials.count_documents({}) == 0:
            await db.testimonials.insert_many(SEED_TESTIMONIALS)
            logger.info("Seeded testimonials collection with %d items", len(SEED_TESTIMONIALS))

        # Seed teachings
        if await db.teachings.count_documents({}) == 0:
            await db.teachings.insert_many(SEED_TEACHINGS)
            logger.info("Seeded teachings collection with %d items", len(SEED_TEACHINGS))

        # Seed gallery
        if await db.gallery.count_documents({}) == 0:
            await db.gallery.insert_many(SEED_GALLERY)
            logger.info("Seeded gallery collection with %d items", len(SEED_GALLERY))

        # Seed videos
        if await db.videos.count_documents({}) == 0:
            await db.videos.insert_many(SEED_VIDEOS)
            logger.info("Seeded videos collection with %d items", len(SEED_VIDEOS))

        # Seed home images
        if await db.home_images.count_documents({}) == 0:
            await db.home_images.insert_one({
                "hero_bg": "https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/6b19dddf20b891863fcd4fbbe41fe0be05d39c1314e0bf9b20d5b3c4327e459b.png",
                "about_guru": "https://images.unsplash.com/photo-1606298855672-3efb63017be8",
                "seva_bg": "https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/d3a650fb492e8166a25e4417b8e448aae22f7888ba3f4354c6884247b955fadf.png"
            })
            logger.info("Seeded home_images collection with default URLs")

        # Seed products
        if await db.products.count_documents({}) == 0:
            await db.products.insert_many(SEED_PRODUCTS)
            logger.info("Seeded products collection with %d items", len(SEED_PRODUCTS))

        logger.info("Database seeding check complete.")
    except Exception as e:
        logger.error(f"Error during database seeding: {e}")


# ===================== HELPER FUNCTIONS =====================

def esc(val) -> str:
    if val is None:
        return ""
    return html.escape(str(val))

async def send_email_async(to_email: str, subject: str, html_content: str):
    """Send email using Resend API"""
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [to_email],
            "subject": subject,
            "html": html_content
        }
        email = await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Email sent to {to_email}: {email.get('id')}")
        return {"status": "success", "email_id": email.get("id")}
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return {"status": "error", "message": str(e)}


# ===================== API ROUTES =====================

@api_router.get("/")
async def root():
    return {"message": "Jai Maa Kali - Welcome to Jassowala Dham API"}


# ============ DEVOTEE AUTHENTICATION ============

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

class AdminLoginRequest(BaseModel):
    password: str

@api_router.post("/admin/login")
@limiter.limit("3/minute")
async def admin_login(request: Request, credentials: AdminLoginRequest):
    """Authenticate admin and return JWT token"""
    if credentials.password != ADMIN_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid admin password"
        )
    access_token = create_access_token(data={"sub": "admin", "role": "admin"})
    return {
        "status": "success",
        "message": "Admin login successful",
        "access_token": access_token,
        "token_type": "bearer"
    }

@api_router.post("/auth/signup")
@limiter.limit("5/minute")
async def register_devotee(request: Request, user: UserCreate):
    """Register a new devotee user account"""
    try:
        # Check if user already exists by email or phone
        existing_email = await db.users.find_one({"email": user.email})
        if existing_email:
            raise HTTPException(status_code=400, detail="An account with this email already exists.")
            
        existing_phone = await db.users.find_one({"phone": user.phone})
        if existing_phone:
            raise HTTPException(status_code=400, detail="An account with this phone number already exists.")

        user_doc = {
            "id": str(uuid.uuid4()),
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "password_hash": get_password_hash(user.password),
            "created_at": datetime.now(timezone.utc).isoformat()
        }

        await db.users.insert_one(user_doc)

        access_token = create_access_token(data={"sub": user.email, "role": "devotee"})

        return {
            "status": "success",
            "message": "Registration successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user_doc["id"],
                "name": user_doc["name"],
                "email": user_doc["email"],
                "phone": user_doc["phone"],
                "created_at": user_doc["created_at"]
            }
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Failed to register devotee: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error during registration.")

@api_router.post("/auth/login")
@limiter.limit("5/minute")
async def login_devotee(request: Request, credentials: UserLogin):
    """Authenticate devotee login"""
    try:
        # Search by email or phone
        user = await db.users.find_one({
            "$or": [
                {"email": credentials.email},
                {"phone": credentials.email}
            ]
        })

        if not user or not verify_password(credentials.password, user.get("password_hash", "")):
            raise HTTPException(status_code=400, detail="Invalid email/mobile number or password.")

        access_token = create_access_token(data={"sub": user["email"], "role": "devotee"})

        return {
            "status": "success",
            "message": "Login successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "phone": user["phone"],
                "created_at": user.get("created_at")
            }
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Failed to authenticate devotee: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error during login.")

@api_router.get("/user/payments")
async def get_user_payments(
    email: str = Query(..., description="Devotee email to fetch payments for"),
    current_user: dict = Depends(get_current_user)
):
    """Get all completed puja bookings, donations, and consultations associated with an email"""
    if current_user.get("role") != "admin" and current_user.get("email") != email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: You can only access your own payment records"
        )
    try:
        payments = []

        # 1. Fetch completed puja bookings
        bookings = await db.puja_bookings.find(
            {"devotee_email": email, "payment_status": "completed"}
        ).to_list(length=100)
        for b in bookings:
            payments.append({
                "id": b.get("booking_id"),
                "category": "Puja Booking",
                "name": b.get("puja_name"),
                "amount": b.get("puja_amount"),
                "payment_id": b.get("razorpay_payment_id"),
                "date": b.get("created_at"),
                "details": f"Special instructions: {b.get('special_instructions') or 'None'}"
            })

        # 2. Fetch completed donations
        donations = await db.donations.find(
            {"donor_email": email, "payment_status": "completed"}
        ).to_list(length=100)
        for d in donations:
            payments.append({
                "id": d.get("donation_id"),
                "category": "Donation",
                "name": f"Donation - {d.get('purpose')}",
                "amount": d.get("amount"),
                "payment_id": d.get("razorpay_payment_id"),
                "date": d.get("created_at"),
                "details": f"Donor: {d.get('donor_name')}"
            })

        # 3. Fetch completed Kundali requests
        kundalis = await db.kundali_requests.find(
            {"email": email, "payment_status": "completed"}
        ).to_list(length=100)
        for k in kundalis:
            payments.append({
                "id": k.get("request_id"),
                "category": "Astrology Consultation",
                "name": "Personal Kundali Assistance",
                "amount": 1500,
                "payment_id": k.get("razorpay_payment_id"),
                "date": k.get("created_at"),
                "details": f"Name: {k.get('full_name')}, Birth: {k.get('date_of_birth')} {k.get('time_of_birth')}"
            })

        # 4. Fetch completed Kundali Milan requests
        milans = await db.kundali_milan_requests.find(
            {"email": email, "payment_status": "completed"}
        ).to_list(length=100)
        for m in milans:
            payments.append({
                "id": m.get("request_id"),
                "category": "Astrology Matchmaking",
                "name": "Kundali Milan Analysis",
                "amount": 1500,
                "payment_id": m.get("razorpay_payment_id"),
                "date": m.get("created_at"),
                "details": f"Match: {m.get('boy_name')} & {m.get('girl_name')}"
            })

        # Sort payments by date descending (latest first)
        payments.sort(key=lambda x: x.get("date") or "", reverse=True)

        return {"payments": payments}
    except Exception as e:
        logger.error(f"Failed to fetch devotee payments: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error fetching payments history.")



# ============ PUJA BOOKING & RAZORPAY ============

@api_router.post("/puja/create-order")
async def create_puja_order(booking: PujaBookingCreate):
    """Create Razorpay order for puja booking"""
    try:
        # Validate and lookup puja price from database to prevent price manipulation
        puja_item = await db.pujas.find_one({"name": booking.puja_name})
        if not puja_item:
            raise HTTPException(status_code=404, detail="Puja type not found in database")
        
        expected_amount = int(puja_item.get("dakshina", 0))
        booking.puja_amount = expected_amount

        if is_razorpay_mocked():
            order_id = f"order_mock_{uuid.uuid4().hex[:14]}"
            booking_obj = PujaBooking(
                **booking.model_dump(),
                razorpay_order_id=order_id
            )
            doc = booking_obj.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.puja_bookings.insert_one(doc)
            return {
                "order_id": order_id,
                "amount": booking.puja_amount * 100,
                "currency": "INR",
                "booking_id": booking_obj.booking_id,
                "key_id": "rzp_test_mock_key_id",
                "is_mock": True
            }

        # Create Razorpay order
        order_data = {
            "amount": booking.puja_amount * 100,  # Convert to paise
            "currency": "INR",
            "payment_capture": 1,
            "notes": {
                "puja_name": booking.puja_name,
                "devotee_name": booking.devotee_name
            }
        }

        razorpay_order = razorpay_client.order.create(order_data)

        # Save booking to database
        booking_obj = PujaBooking(
            **booking.model_dump(),
            razorpay_order_id=razorpay_order["id"]
        )

        doc = booking_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.puja_bookings.insert_one(doc)

        return {
            "order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "booking_id": booking_obj.booking_id,
            "key_id": os.environ.get('RAZORPAY_KEY_ID'),
            "is_mock": False
        }
    except Exception as e:
        logger.error(f"Failed to create order: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error creating order")


@api_router.post("/puja/verify-payment")
async def verify_puja_payment(payment: PaymentVerification):
    """Verify Razorpay payment and update booking"""
    try:
        if is_razorpay_mocked():
            logger.info(f"Bypassing payment verification for mock order: {payment.razorpay_order_id}")
        elif payment.razorpay_order_id.startswith("order_mock_"):
            raise HTTPException(status_code=400, detail="Mock payment IDs are not allowed in production")
        else:
            # Verify payment signature
            params_dict = {
                'razorpay_order_id': payment.razorpay_order_id,
                'razorpay_payment_id': payment.razorpay_payment_id,
                'razorpay_signature': payment.razorpay_signature
            }
            razorpay_client.utility.verify_payment_signature(params_dict)

        # Update booking status
        result = await db.puja_bookings.update_one(
            {"booking_id": payment.booking_id},
            {
                "$set": {
                    "payment_status": "completed",
                    "razorpay_payment_id": payment.razorpay_payment_id
                }
            }
        )

        # Get booking details for email
        booking = await db.puja_bookings.find_one({"booking_id": payment.booking_id}, {"_id": 0})

        if booking:
            # Send confirmation email
            email_html = f"""
            <h2>Puja Booking Confirmation - Jassowala Dham</h2>
            <p>Jai Maa Kali, {esc(booking['devotee_name'])}!</p>
            <p>Your puja booking has been confirmed.</p>
            <h3>Booking Details:</h3>
            <ul>
                <li><strong>Puja:</strong> {esc(booking['puja_name'])}</li>
                <li><strong>Amount:</strong> ₹{esc(booking['puja_amount'])}</li>
                <li><strong>Booking ID:</strong> {esc(booking['booking_id'])}</li>
                <li><strong>Payment ID:</strong> {esc(payment.razorpay_payment_id)}</li>
            </ul>
            <p>We will perform the puja with utmost devotion. You will receive updates via email.</p>
            <p>Om Jai Maa Kali</p>
            """
            await send_email_async(booking['devotee_email'], "Puja Booking Confirmed - Jassowala Dham", email_html)

        return {"status": "success", "message": "Payment verified successfully"}
    except Exception as e:
        logger.error(f"Payment verification failed: {str(e)}")
        raise HTTPException(status_code=400, detail="Payment verification failed")


@api_router.post("/donation/create-order")
async def create_donation_order(donation: DonationOrder):
    """Create Razorpay order for donation"""
    try:
        if is_razorpay_mocked():
            order_id = f"order_mock_{uuid.uuid4().hex[:14]}"
            donation_doc = {
                "donation_id": str(uuid.uuid4()),
                **donation.model_dump(),
                "razorpay_order_id": order_id,
                "payment_status": "pending",
                "created_at": datetime.now(timezone.utc).isoformat()
            }
            await db.donations.insert_one(donation_doc)
            return {
                "order_id": order_id,
                "amount": donation.amount * 100,
                "currency": "INR",
                "key_id": "rzp_test_mock_key_id",
                "is_mock": True
            }

        order_data = {
            "amount": donation.amount * 100,
            "currency": "INR",
            "payment_capture": 1,
            "notes": {
                "purpose": donation.purpose,
                "donor_name": donation.donor_name
            }
        }

        razorpay_order = razorpay_client.order.create(order_data)

        # Save donation record
        donation_doc = {
            "donation_id": str(uuid.uuid4()),
            **donation.model_dump(),
            "razorpay_order_id": razorpay_order["id"],
            "payment_status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.donations.insert_one(donation_doc)

        return {
            "order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "key_id": os.environ.get('RAZORPAY_KEY_ID'),
            "is_mock": False
        }
    except Exception as e:
        logger.error(f"Failed to create donation order: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error creating donation order")


@api_router.post("/donation/verify-payment")
async def verify_donation_payment(payment: DonationPaymentVerification):
    """Verify Razorpay payment for donation and update record"""
    try:
        if is_razorpay_mocked():
            logger.info(f"Bypassing payment verification for mock order: {payment.razorpay_order_id}")
        elif payment.razorpay_order_id.startswith("order_mock_"):
            raise HTTPException(status_code=400, detail="Mock payment IDs are not allowed in production")
        else:
            params_dict = {
                'razorpay_order_id': payment.razorpay_order_id,
                'razorpay_payment_id': payment.razorpay_payment_id,
                'razorpay_signature': payment.razorpay_signature
            }
            razorpay_client.utility.verify_payment_signature(params_dict)

        # Update donation status
        await db.donations.update_one(
            {"razorpay_order_id": payment.razorpay_order_id},
            {
                "$set": {
                    "payment_status": "completed",
                    "razorpay_payment_id": payment.razorpay_payment_id
                }
            }
        )

        # Get donation details for email
        donation = await db.donations.find_one({"razorpay_order_id": payment.razorpay_order_id}, {"_id": 0})

        if donation:
            email_html = f"""
            <h2>Donation Confirmation - Jassowala Dham</h2>
            <p>Jai Maa Kali, {esc(donation.get('donor_name', 'Devotee'))}!</p>
            <p>Your generous donation has been received.</p>
            <h3>Donation Details:</h3>
            <ul>
                <li><strong>Amount:</strong> ₹{esc(donation.get('amount', 'N/A'))}</li>
                <li><strong>Purpose:</strong> {esc(donation.get('purpose', 'General'))}</li>
                <li><strong>Payment ID:</strong> {esc(payment.razorpay_payment_id)}</li>
            </ul>
            <p>May Maa Kali bless you abundantly for your generosity.</p>
            <p>Om Jai Maa Kali</p>
            """
            await send_email_async(donation.get('donor_email', ''), "Donation Confirmed - Jassowala Dham", email_html)

        return {"status": "success", "message": "Donation payment verified successfully"}
    except Exception as e:
        logger.error(f"Donation payment verification failed: {str(e)}")
        raise HTTPException(status_code=400, detail="Payment verification failed")


# ============ CONTACT FORM ============

@api_router.post("/contact")
async def submit_contact_form(contact: ContactForm):
    """Handle contact form submission"""
    try:
        # Save to database
        contact_doc = {
            "contact_id": str(uuid.uuid4()),
            **contact.model_dump(),
            "status": "new",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.contacts.insert_one(contact_doc)

        # Send email to temple
        email_html = f"""
        <h2>New Contact Form Submission - Jassowala Dham</h2>
        <p><strong>Name:</strong> {esc(contact.name)}</p>
        <p><strong>Email:</strong> {esc(contact.email)}</p>
        <p><strong>Phone:</strong> {esc(contact.phone)}</p>
        <p><strong>Subject:</strong> {esc(contact.subject)}</p>
        <p><strong>Message:</strong></p>
        <p>{esc(contact.message)}</p>
        """
        await send_email_async(CONTACT_RECEIVER_EMAIL, f"New Contact: {esc(contact.subject)}", email_html)

        # Send confirmation to user
        user_email_html = f"""
        <h2>Thank You for Contacting Jassowala Dham</h2>
        <p>Jai Maa Kali, {esc(contact.name)}!</p>
        <p>We have received your message and will respond soon.</p>
        <p><strong>Your Message:</strong></p>
        <p>{esc(contact.message)}</p>
        <p>Om Jai Maa Kali</p>
        """
        await send_email_async(contact.email, "Message Received - Jassowala Dham", user_email_html)

        return {"status": "success", "message": "Contact form submitted successfully"}
    except Exception as e:
        logger.error(f"Failed to submit contact form: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error submitting contact form")


# ============ SEVA REGISTRATION ============

@api_router.post("/seva/register")
async def register_seva(seva: SevaRegistrationCreate):
    """Register for seva/volunteer"""
    try:
        seva_obj = SevaRegistration(**seva.model_dump())
        doc = seva_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.seva_registrations.insert_one(doc)

        # Send confirmation email
        email_html = f"""
        <h2>Seva Registration Confirmation - Jassowala Dham</h2>
        <p>Jai Maa Kali, {esc(seva.name)}!</p>
        <p>Thank you for registering for seva. Your devotion and service will contribute to the divine work.</p>
        <h3>Registration Details:</h3>
        <ul>
            <li><strong>Seva Type:</strong> {esc(seva.seva_type)}</li>
            <li><strong>Availability:</strong> {esc(seva.availability)}</li>
            <li><strong>City:</strong> {esc(seva.city)}</li>
        </ul>
        <p>We will contact you soon with further details.</p>
        <p>Om Jai Maa Kali</p>
        """
        await send_email_async(seva.email, "Seva Registration Confirmed - Jassowala Dham", email_html)

        return {"status": "success", "message": "Seva registration successful", "seva_id": seva_obj.seva_id}
    except Exception as e:
        logger.error(f"Failed to register seva: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error registering seva")


# ============ KUNDALI SERVICES ============

import hashlib
import random

ZODIAC_SIGNS = [
    "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
    "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
]

NAKSHATRAS = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", 
    "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", 
    "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", 
    "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", 
    "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
]

PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"]

GUNA_INFO = [
    {"name": "Varna", "max_points": 1, "desc": "Mental compatibility and natural work alignment."},
    {"name": "Vashya", "max_points": 2, "desc": "Mutual attraction, influence, and control."},
    {"name": "Tara", "max_points": 3, "desc": "Destiny, health, and mutual longevity."},
    {"name": "Yoni", "max_points": 4, "desc": "Physical intimacy and biological compatibility."},
    {"name": "Maitri", "max_points": 5, "desc": "Friendship, intellectual compatibility, and mutual respect."},
    {"name": "Gana", "max_points": 6, "desc": "Temperament, behavior, and spiritual levels."},
    {"name": "Bhakoot", "max_points": 7, "desc": "Emotional bonding, prosperity, and family growth."},
    {"name": "Nadi", "max_points": 8, "desc": "Genetic compatibility, progeny, and physiological match."}
]

def get_deterministic_seed(text: str) -> int:
    return int(hashlib.md5(text.encode('utf-8')).hexdigest(), 16) % (2**32)

def standardize_date(date_str: str) -> str:
    if not date_str:
        return ""
    # Try YYYY-MM-DD or YYYY-DD-MM
    m = re.match(r'^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$', date_str)
    if m:
        val1 = int(m.group(2))
        val2 = int(m.group(3))
        if val1 > 12 and val2 <= 12:
            # Format is YYYY-DD-MM, swap to DD/MM/YYYY
            return f"{val1:02d}/{val2:02d}/{m.group(1)}"
        return f"{val2:02d}/{val1:02d}/{m.group(1)}"
    # Try DD-MM-YYYY or MM-DD-YYYY
    m = re.match(r'^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$', date_str)
    if m:
        val1 = int(m.group(1))
        val2 = int(m.group(2))
        if val2 > 12 and val1 <= 12:
            # Format is MM-DD-YYYY, swap to DD/MM/YYYY
            return f"{val2:02d}/{val1:02d}/{m.group(3)}"
        return f"{val1:02d}/{val2:02d}/{m.group(3)}"
    return date_str

def geocode_location(place_name):
    if not place_name:
        return 28.6139, 77.2090
    url = f"https://nominatim.openstreetmap.org/search?q={urllib.parse.quote(place_name)}&format=json&limit=1"
    headers = { 'User-Agent': 'JassowalaDhamTempleWebsite/1.0 (contact@jassowala.org)' }
    try:
        r = requests.get(url, headers=headers, timeout=5)
        if r.status_code == 200 and r.json():
            data = r.json()[0]
            return float(data['lat']), float(data['lon'])
    except Exception as e:
        logger.error(f"Geocoding error for {place_name}: {str(e)}")
    return 28.6139, 77.2090

def get_timezone_offset(lat, lon):
    url = f"https://timeapi.io/api/TimeZone/coordinate?latitude={lat}&longitude={lon}"
    try:
        r = requests.get(url, timeout=5)
        if r.status_code == 200:
            data = r.json()
            offset_seconds = data['standardUtcOffset']['seconds']
            is_neg = offset_seconds < 0
            abs_secs = abs(offset_seconds)
            h = abs_secs // 3600
            m = (abs_secs % 3600) // 60
            sign = "-" if is_neg else "+"
            return f"{sign}{h:02d}:{m:02d}"
    except Exception as e:
        logger.error(f"Timezone error for coordinates {lat}, {lon}: {str(e)}")
    return "+05:30"

def parse_planet_value(val):
    parts = val.split(":")
    sign_name = parts[0].strip()
    degree_str = parts[1].strip()
    nums = re.findall(r'\d+', degree_str)
    deg = int(nums[0]) if len(nums) > 0 else 0
    minute = int(nums[1]) if len(nums) > 1 else 0
    sec = int(nums[2]) if len(nums) > 2 else 0
    return sign_name, deg, minute, sec

def calculate_kundali_chart(date_of_birth: str, time_of_birth: str, place_of_birth: str):
    lat, lon = geocode_location(place_of_birth)
    offset = get_timezone_offset(lat, lon)
    date_formatted = standardize_date(date_of_birth)
        
    url_planets = f"https://api.vedastro.org/api/Calculate/AllPlanetRasiSigns/Location/{lon},{lat}/Time/{time_of_birth}/{date_formatted}/{offset}"
    url_houses = f"https://api.vedastro.org/api/Calculate/AllHouseRasiSigns/Location/{lon},{lat}/Time/{time_of_birth}/{date_formatted}/{offset}"
    headers = { 'x-api-key': 'FreeAPIUser' }
    
    planets_raw = []
    try:
        r = requests.get(url_planets, headers=headers, timeout=10)
        if r.status_code == 200:
            planets_raw = r.json()['Payload']['AllPlanetRasiSigns']
    except Exception as e:
        logger.error(f"Error calling planets API: {str(e)}")
        
    houses_raw = []
    try:
        r = requests.get(url_houses, headers=headers, timeout=10)
        if r.status_code == 200:
            houses_raw = r.json()['Payload']['AllHouseRasiSigns']
    except Exception as e:
        logger.error(f"Error calling houses API: {str(e)}")
        
    if not planets_raw or not houses_raw:
        logger.warning("VedaAstro API failed or returned empty payload. Falling back to deterministic simulation.")
        return calculate_kundali_chart_fallback(date_of_birth, time_of_birth)
        
    lagna_sign = "Aries"
    lagna_deg_str = "00° 00'"
    for h in houses_raw:
        if h['House'] == 'House1':
            val = h['AllHouseRasiSigns']
            lagna_sign, deg, minute, sec = parse_planet_value(val)
            lagna_deg_str = f"{deg:02d}° {minute:02d}'"
            break
            
    lagna_idx = ZODIAC_SIGNS.index(lagna_sign) if lagna_sign in ZODIAC_SIGNS else 0
    
    chart = {str(i): [] for i in range(1, 13)}
    chart["1"].append("Lagna")
    
    planetary_details = []
    planetary_details.append({
        "planet": "Ascendant (Lagna)",
        "sign": lagna_sign,
        "degree": lagna_deg_str,
        "house": 1
    })
    
    for p in planets_raw:
        planet_name = p['Planet']
        val = p['AllPlanetRasiSigns']
        p_sign, deg, minute, sec = parse_planet_value(val)
        
        p_sign_idx = ZODIAC_SIGNS.index(p_sign) if p_sign in ZODIAC_SIGNS else 0
        house_idx = ((p_sign_idx - lagna_idx) % 12) + 1
        
        chart[str(house_idx)].append(planet_name)
        
        planetary_details.append({
            "planet": planet_name,
            "sign": p_sign,
            "degree": f"{deg:02d}° {minute:02d}'",
            "house": house_idx
        })
        
    order_map = {"Ascendant (Lagna)": 0, "Sun": 1, "Moon": 2, "Mars": 3, "Mercury": 4, "Jupiter": 5, "Venus": 6, "Saturn": 7, "Rahu": 8, "Ketu": 9}
    planetary_details.sort(key=lambda x: order_map.get(x["planet"], 10))
    
    house_signs = {}
    for h in range(1, 13):
        house_signs[str(h)] = ((lagna_idx + h - 1) % 12) + 1
        
    return {
        "ascendant": lagna_sign,
        "chart": chart,
        "house_signs": house_signs,
        "planetary_details": planetary_details
    }

def calculate_kundali_chart_fallback(date_of_birth: str, time_of_birth: str):
    seed = get_deterministic_seed(f"{date_of_birth}_{time_of_birth}")
    local_rand = random.Random(seed)
    lagna_idx = local_rand.randint(0, 11)
    ascendant = ZODIAC_SIGNS[lagna_idx]
    chart = {str(i): [] for i in range(1, 13)}
    chart["1"].append("Lagna")
    planetary_details = []
    lagna_degree = local_rand.randint(0, 29)
    lagna_minute = local_rand.randint(0, 59)
    planetary_details.append({
        "planet": "Ascendant (Lagna)",
        "sign": ascendant,
        "degree": f"{lagna_degree:02d}° {lagna_minute:02d}'",
        "house": 1
    })
    for planet in PLANETS:
        house = local_rand.randint(1, 12)
        chart[str(house)].append(planet)
        sign_idx = (lagna_idx + house - 1) % 12
        planet_sign = ZODIAC_SIGNS[sign_idx]
        deg = local_rand.randint(0, 29)
        minute = local_rand.randint(0, 59)
        planetary_details.append({
            "planet": planet,
            "sign": planet_sign,
            "degree": f"{deg:02d}° {minute:02d}'",
            "house": house
        })
    rahu_house = local_rand.randint(1, 12)
    ketu_house = ((rahu_house + 5) % 12) + 1
    chart[str(rahu_house)].append("Rahu")
    chart[str(ketu_house)].append("Ketu")
    rahu_sign_idx = (lagna_idx + rahu_house - 1) % 12
    rahu_sign = ZODIAC_SIGNS[rahu_sign_idx]
    rahu_deg = local_rand.randint(0, 29)
    rahu_minute = local_rand.randint(0, 59)
    planetary_details.append({
        "planet": "Rahu",
        "sign": rahu_sign,
        "degree": f"{rahu_deg:02d}° {rahu_minute:02d}'",
        "house": rahu_house
    })
    ketu_sign_idx = (lagna_idx + ketu_house - 1) % 12
    ketu_sign = ZODIAC_SIGNS[ketu_sign_idx]
    planetary_details.append({
        "planet": "Ketu",
        "sign": ketu_sign,
        "degree": f"{rahu_deg:02d}° {rahu_minute:02d}'",
        "house": ketu_house
    })
    order_map = {"Ascendant (Lagna)": 0, "Sun": 1, "Moon": 2, "Mars": 3, "Mercury": 4, "Jupiter": 5, "Venus": 6, "Saturn": 7, "Rahu": 8, "Ketu": 9}
    planetary_details.sort(key=lambda x: order_map.get(x["planet"], 10))
    house_signs = {}
    for h in range(1, 13):
        house_signs[str(h)] = ((lagna_idx + h - 1) % 12) + 1
    return {
        "ascendant": ascendant,
        "chart": chart,
        "house_signs": house_signs,
        "planetary_details": planetary_details
    }

def calculate_milan_compatibility(boy_dob: str, boy_time: str, boy_place: str, girl_dob: str, girl_time: str, girl_place: str):
    boy_lat, boy_lon = geocode_location(boy_place)
    boy_offset = get_timezone_offset(boy_lat, boy_lon)
    boy_date_formatted = standardize_date(boy_dob)
    
    girl_lat, girl_lon = geocode_location(girl_place)
    girl_offset = get_timezone_offset(girl_lat, girl_lon)
    girl_date_formatted = standardize_date(girl_dob)
    
    url_boy = f"https://api.vedastro.org/api/Calculate/AllPlanetRasiSigns/Location/{boy_lon},{boy_lat}/Time/{boy_time}/{boy_date_formatted}/{boy_offset}"
    url_girl = f"https://api.vedastro.org/api/Calculate/AllPlanetRasiSigns/Location/{girl_lon},{girl_lat}/Time/{girl_time}/{girl_date_formatted}/{girl_offset}"
    headers = { 'x-api-key': 'FreeAPIUser' }
    
    boy_planets = []
    try:
        r = requests.get(url_boy, headers=headers, timeout=10)
        if r.status_code == 200:
            boy_planets = r.json()['Payload']['AllPlanetRasiSigns']
    except Exception as e:
        logger.error(f"Error calling boy planets API: {str(e)}")
        
    girl_planets = []
    try:
        r = requests.get(url_girl, headers=headers, timeout=10)
        if r.status_code == 200:
            girl_planets = r.json()['Payload']['AllPlanetRasiSigns']
    except Exception as e:
        logger.error(f"Error calling girl planets API: {str(e)}")
        
    if not boy_planets or not girl_planets:
        logger.warning("VedaAstro API failed for matchmaking. Falling back to deterministic simulation.")
        return calculate_milan_compatibility_fallback(boy_dob, boy_time, girl_dob, girl_time)
        
    boy_moon = next((p for p in boy_planets if p['Planet'] == 'Moon'), None)
    girl_moon = next((p for p in girl_planets if p['Planet'] == 'Moon'), None)
    
    if not boy_moon or not girl_moon:
        logger.warning("Moon position not found in API response. Falling back to deterministic simulation.")
        return calculate_milan_compatibility_fallback(boy_dob, boy_time, girl_dob, girl_time)
        
    boy_sign, boy_deg, boy_min, boy_sec = parse_planet_value(boy_moon['AllPlanetRasiSigns'])
    girl_sign, girl_deg, girl_min, girl_sec = parse_planet_value(girl_moon['AllPlanetRasiSigns'])
    
    boy_sign_idx = ZODIAC_SIGNS.index(boy_sign) if boy_sign in ZODIAC_SIGNS else 0
    girl_sign_idx = ZODIAC_SIGNS.index(girl_sign) if girl_sign in ZODIAC_SIGNS else 0
    
    boy_abs_lon = boy_sign_idx * 30 + boy_deg + (boy_min / 60.0)
    girl_abs_lon = girl_sign_idx * 30 + girl_deg + (girl_min / 60.0)
    
    boy_nak_idx = int(boy_abs_lon / 13.33333333) % 27
    girl_nak_idx = int(girl_abs_lon / 13.33333333) % 27
    
    boy_nak = NAKSHATRAS[boy_nak_idx]
    girl_nak = NAKSHATRAS[girl_nak_idx]
    
    gunas_list = []
    
    # 1. Varna
    varna_map = {3: [3, 7, 11], 2: [0, 4, 8], 1: [1, 5, 9], 0: [2, 6, 10]}
    v_boy = next(k for k, v in varna_map.items() if boy_sign_idx in v)
    v_girl = next(k for k, v in varna_map.items() if girl_sign_idx in v)
    varna_score = 1.0 if v_boy >= v_girl else 0.0
    gunas_list.append({
        "name": "Varna",
        "max_points": 1,
        "points_obtained": varna_score,
        "status": "Compatible" if varna_score == 1.0 else "Incompatible",
        "desc": "Spiritual/ego alignment and work styles."
    })

    # 2. Vashya
    def get_vashya(s_idx, d):
        if s_idx in [0, 1]: return 2
        if s_idx == 2: return 1
        if s_idx == 3: return 3
        if s_idx == 4: return 4
        if s_idx in [5, 6]: return 1
        if s_idx == 7: return 5
        if s_idx == 8: return 1 if d <= 15 else 2
        if s_idx == 9: return 2 if d <= 15 else 3
        if s_idx == 10: return 1
        if s_idx == 11: return 3
    
    v_b = get_vashya(boy_sign_idx, boy_deg)
    v_g = get_vashya(girl_sign_idx, girl_deg)
    if v_b == v_g: vashya_score = 2.0
    elif (v_b == 1 and v_g in [2, 3, 5]) or (v_g == 1 and v_b in [2, 3, 5]): vashya_score = 1.0
    elif (v_b == 2 and v_g == 3) or (v_g == 2 and v_b == 3): vashya_score = 1.0
    elif (v_b == 2 and v_g == 5) or (v_g == 2 and v_b == 5): vashya_score = 1.0
    elif (v_b == 3 and v_g == 5) or (v_g == 3 and v_b == 5): vashya_score = 1.0
    elif (v_b == 2 and v_g == 4) or (v_g == 2 and v_b == 4): vashya_score = 0.5
    else: vashya_score = 0.0
    
    gunas_list.append({
        "name": "Vashya",
        "max_points": 2,
        "points_obtained": vashya_score,
        "status": "Compatible" if vashya_score == 2.0 else ("Partial" if vashya_score > 0 else "Incompatible"),
        "desc": "Mutual control, dominance, and relationship dynamics."
    })

    # 3. Tara
    t1 = (boy_nak_idx - girl_nak_idx) % 9
    t2 = (girl_nak_idx - boy_nak_idx) % 9
    t1 = 9 if t1 == 0 else t1
    t2 = 9 if t2 == 0 else t2
    bad_tara = [3, 5, 7]
    if t1 not in bad_tara and t2 not in bad_tara: tara_score = 3.0
    elif t1 in bad_tara and t2 in bad_tara: tara_score = 0.0
    else: tara_score = 1.5
    
    gunas_list.append({
        "name": "Tara",
        "max_points": 3,
        "points_obtained": tara_score,
        "status": "Compatible" if tara_score == 3.0 else ("Partial" if tara_score == 1.5 else "Incompatible"),
        "desc": "Destiny, health, and mutual longevity."
    })

    # 4. Yoni
    yoni_map = {
        0: "Horse", 23: "Horse", 1: "Elephant", 26: "Elephant",
        2: "Sheep", 7: "Sheep", 3: "Serpent", 4: "Serpent",
        5: "Dog", 18: "Dog", 6: "Cat", 8: "Cat",
        9: "Rat", 10: "Rat", 11: "Cow", 25: "Cow",
        12: "Buffalo", 14: "Buffalo", 13: "Tiger", 15: "Tiger",
        16: "Deer", 17: "Deer", 19: "Monkey", 21: "Monkey",
        20: "Lion", 24: "Lion", 22: "Mongoose"
    }
    y_b = yoni_map[boy_nak_idx]
    y_g = yoni_map[girl_nak_idx]
    hostile = [
        ("Cow", "Tiger"), ("Elephant", "Lion"), ("Horse", "Buffalo"),
        ("Dog", "Deer"), ("Serpent", "Mongoose"), ("Cat", "Rat"), ("Sheep", "Monkey")
    ]
    is_hostile = False
    for pair in hostile:
        if (y_b == pair[0] and y_g == pair[1]) or (y_g == pair[0] and y_b == pair[1]):
            is_hostile = True
            break
    
    if y_b == y_g: yoni_score = 4.0
    elif is_hostile: yoni_score = 0.0
    else:
        friendly = [("Cow", "Buffalo"), ("Tiger", "Lion"), ("Horse", "Deer")]
        is_friendly = False
        for pair in friendly:
            if (y_b == pair[0] and y_g == pair[1]) or (y_g == pair[0] and y_b == pair[1]):
                is_friendly = True
                break
        yoni_score = 3.0 if is_friendly else 2.0
        
    gunas_list.append({
        "name": "Yoni",
        "max_points": 4,
        "points_obtained": yoni_score,
        "status": "Compatible" if yoni_score >= 3.0 else ("Partial" if yoni_score == 2.0 else "Incompatible"),
        "desc": "Physical intimacy, sexual compatibility, and mutual affection."
    })

    # 5. Maitri
    lords = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"]
    friendship = {
        "Sun": {"Moon": 2, "Mars": 2, "Jupiter": 2, "Mercury": 1, "Venus": 0, "Saturn": 0, "Sun": 2},
        "Moon": {"Sun": 2, "Mercury": 2, "Mars": 1, "Jupiter": 1, "Venus": 1, "Saturn": 1, "Moon": 2},
        "Mars": {"Sun": 2, "Moon": 2, "Jupiter": 2, "Venus": 1, "Saturn": 1, "Mercury": 0, "Mars": 2},
        "Mercury": {"Sun": 2, "Venus": 2, "Mars": 1, "Jupiter": 1, "Saturn": 1, "Moon": 0, "Mercury": 2},
        "Jupiter": {"Sun": 2, "Moon": 2, "Mars": 2, "Saturn": 1, "Mercury": 0, "Venus": 0, "Jupiter": 2},
        "Venus": {"Mercury": 2, "Saturn": 2, "Jupiter": 1, "Mars": 1, "Sun": 0, "Moon": 0, "Venus": 2},
        "Saturn": {"Venus": 2, "Mercury": 2, "Jupiter": 1, "Sun": 0, "Moon": 0, "Mars": 0, "Saturn": 2}
    }
    l_b = lords[boy_sign_idx]
    l_g = lords[girl_sign_idx]
    r_b = friendship[l_b].get(l_g, 1)
    r_g = friendship[l_g].get(l_b, 1)
    if r_b == 2 and r_g == 2: maitri_score = 5.0
    elif (r_b == 2 and r_g == 1) or (r_g == 2 and r_b == 1): maitri_score = 4.0
    elif r_b == 1 and r_g == 1: maitri_score = 3.0
    elif (r_b == 2 and r_g == 0) or (r_g == 2 and r_b == 0): maitri_score = 1.0
    elif (r_b == 1 and r_g == 0) or (r_g == 1 and r_b == 0): maitri_score = 0.5
    else: maitri_score = 0.0
    
    gunas_list.append({
        "name": "Maitri",
        "max_points": 5,
        "points_obtained": maitri_score,
        "status": "Compatible" if maitri_score >= 4.0 else ("Partial" if maitri_score > 0 else "Incompatible"),
        "desc": "Friendship, intellectual compatibility, and mutual respect."
    })

    # 6. Gana
    deva = [0, 4, 6, 7, 12, 14, 16, 21, 26]
    manushya = [1, 3, 5, 10, 11, 19, 20, 24, 25]
    rakshasa = [2, 8, 9, 13, 15, 17, 18, 22, 23]
    g_b = 1 if boy_nak_idx in deva else (2 if boy_nak_idx in manushya else 3)
    g_g = 1 if girl_nak_idx in deva else (2 if girl_nak_idx in manushya else 3)
    if g_b == g_g: gana_score = 6.0
    elif (g_b == 1 and g_g == 2) or (g_b == 2 and g_g == 1): gana_score = 5.0
    elif (g_b == 1 and g_g == 3): gana_score = 1.0
    else: gana_score = 0.0
    
    gunas_list.append({
        "name": "Gana",
        "max_points": 6,
        "points_obtained": gana_score,
        "status": "Compatible" if gana_score == 6.0 else ("Partial" if gana_score >= 1.0 else "Incompatible"),
        "desc": "Temperament, behavior, and spiritual levels."
    })

    # 7. Bhakoot
    diff = (boy_sign_idx - girl_sign_idx) % 12
    if diff in [0, 2, 3, 4, 8, 9, 10]: bhakoot_score = 7.0
    else: bhakoot_score = 0.0
    
    gunas_list.append({
        "name": "Bhakoot",
        "max_points": 7,
        "points_obtained": bhakoot_score,
        "status": "Compatible" if bhakoot_score == 7.0 else "Incompatible",
        "desc": "Emotional bonding, prosperity, and family growth."
    })

    # 8. Nadi
    n_adi = [0, 5, 6, 11, 12, 17, 18, 23, 24]
    n_madhya = [1, 4, 7, 10, 13, 16, 19, 22, 25]
    n_antya = [2, 3, 8, 9, 14, 15, 20, 21, 26]
    nad_b = 1 if boy_nak_idx in n_adi else (2 if boy_nak_idx in n_madhya else 3)
    nad_g = 1 if girl_nak_idx in n_adi else (2 if girl_nak_idx in n_madhya else 3)
    nadi_score = 8.0 if nad_b != nad_g else 0.0
    
    gunas_list.append({
        "name": "Nadi",
        "max_points": 8,
        "points_obtained": nadi_score,
        "status": "Compatible" if nadi_score == 8.0 else "Incompatible",
        "desc": "Genetic compatibility, progeny, and physiological match."
    })

    total_score = sum(g["points_obtained"] for g in gunas_list)
    
    if total_score >= 28:
        summary = f"Excellent compatibility ({total_score}/36)! The planetary coordinates show a perfect union in mental, emotional, and physical aspects. Highly recommended."
    elif total_score >= 18:
        summary = f"Good compatibility ({total_score}/36). The couple shares a strong emotional bond and good mutual understanding. Recommended for marriage after minor astrological adjustments if needed."
    else:
        if nadi_score == 0:
            summary = f"Fair compatibility ({total_score}/36). There is a presence of Nadi Dosha (genetic mismatch) which is causing a lower score. A detailed consultation with a priest is recommended to perform Nadi Dosha Shanti."
        else:
            summary = f"Fair compatibility ({total_score}/36). The chart shows moderate alignment in behavior and temperaments. Some adjustments and ritual remedies are suggested to smooth out relationship dynamics."

    return {
        "boy_info": { "moon_sign": boy_sign, "nakshatra": boy_nak },
        "girl_info": { "moon_sign": girl_sign, "nakshatra": girl_nak },
        "ashtakoot_score": total_score,
        "gunas": gunas_list,
        "milan_summary": summary
    }

def calculate_milan_compatibility_fallback(boy_dob: str, boy_time: str, girl_dob: str, girl_time: str):
    seed = get_deterministic_seed(f"{boy_dob}_{boy_time}_{girl_dob}_{girl_time}")
    local_rand = random.Random(seed)
    boy_sign = ZODIAC_SIGNS[local_rand.randint(0, 11)]
    boy_nak = NAKSHATRAS[local_rand.randint(0, 26)]
    girl_sign = ZODIAC_SIGNS[local_rand.randint(0, 11)]
    girl_nak = NAKSHATRAS[local_rand.randint(0, 26)]
    gunas_list = []
    total_score = 0.0
    for guna in GUNA_INFO:
        max_p = guna["max_points"]
        if max_p == 1:
            pts = float(local_rand.choice([0, 1]))
        elif max_p == 2:
            pts = float(local_rand.choice([0, 1, 1.5, 2]))
        elif max_p == 3:
            pts = float(local_rand.choice([0, 1, 1.5, 2, 3]))
        elif max_p == 4:
            pts = float(local_rand.choice([0, 1, 2, 3, 4]))
        elif max_p == 5:
            pts = float(local_rand.choice([0, 1, 2.5, 4, 5]))
        elif max_p == 6:
            pts = float(local_rand.choice([0, 1.5, 3, 5, 6]))
        elif max_p == 7:
            pts = float(local_rand.choice([0, 3.5, 7]))
        else: # max_points = 8
            pts = float(local_rand.choice([0, 8]))
        status = "Incompatible" if pts == 0 else ("Partial" if pts < max_p else "Compatible")
        total_score += pts
        gunas_list.append({
            "name": guna["name"],
            "max_points": max_p,
            "points_obtained": pts,
            "status": status,
            "desc": guna["desc"]
        })
    if total_score >= 28:
        summary = "Excellent compatibility! The planetary coordinates show a perfect union in mental, emotional, and physical aspects. Highly recommended."
    elif total_score >= 18:
        summary = "Good compatibility. The couple shares a strong emotional bond and good mutual understanding. Recommended for marriage after minor astrological adjustments if needed."
    else:
        nadi_pts = next(g["points_obtained"] for g in gunas_list if g["name"] == "Nadi")
        if nadi_pts == 0:
            summary = "Fair compatibility. There is a presence of Nadi Dosha (genetic mismatch) which is causing a lower score. A detailed consultation with a priest is recommended to perform Nadi Dosha Shanti."
        else:
            summary = "Fair compatibility. The chart shows moderate alignment in behavior and temperaments. Some adjustments and ritual remedies are suggested to smooth out relationship dynamics."
    return {
        "boy_info": { "moon_sign": boy_sign, "nakshatra": boy_nak },
        "girl_info": { "moon_sign": girl_sign, "nakshatra": girl_nak },
        "ashtakoot_score": total_score,
        "gunas": gunas_list,
        "milan_summary": summary
    }

class KundaliCalculateRequest(BaseModel):
    full_name: Optional[str] = None
    date_of_birth: str
    time_of_birth: str
    place_of_birth: str
    gender: str
    email: EmailStr
    phone: str

class KundaliMatchRequest(BaseModel):
    boy_name: str
    boy_dob: str
    boy_time: str
    boy_place: str
    girl_name: str
    girl_dob: str
    girl_time: str
    girl_place: str
    email: EmailStr
    phone: str

class KundaliPaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    request_id: str

@api_router.post("/kundali/calculate")
async def calculate_kundali(req: KundaliCalculateRequest):
    """Calculate and generate a detailed Kundali birth chart deterministically"""
    try:
        # Save request to db.kundali_requests directly as completed
        standardized_dob = standardize_date(req.date_of_birth)
        request_obj = KundaliRequest(
            full_name=req.full_name or "",
            date_of_birth=standardized_dob,
            time_of_birth=req.time_of_birth,
            place_of_birth=req.place_of_birth,
            gender=req.gender,
            email=req.email,
            phone=req.phone,
            payment_status="completed",
            razorpay_order_id="free_direct",
            razorpay_payment_id="free_direct"
        )
        doc = request_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.kundali_requests.insert_one(doc)

        chart_data = calculate_kundali_chart(req.date_of_birth, req.time_of_birth, req.place_of_birth)
        
        # Send confirmation email
        email_html = f"""
        <h2>Personal Kundali Chart Generated - Jassowala Dham</h2>
        <p>Jai Maa Kali, {req.full_name or 'Devotee'}!</p>
        <p>Your Kundali birth chart has been generated successfully.</p>
        <h3>Details:</h3>
        <ul>
            <li><strong>Birth Date:</strong> {standardized_dob}</li>
            <li><strong>Birth Time:</strong> {req.time_of_birth}</li>
            <li><strong>Birth Place:</strong> {req.place_of_birth}</li>
        </ul>
        <p>Pt. Abhishek Gaur Ji will prepare detailed manual interpretations and email them to you soon.</p>
        <p>Om Jai Maa Kali</p>
        """
        await send_email_async(req.email, "Kundali Generated - Jassowala Dham", email_html)

        return {
            "success": True,
            "data": chart_data
        }
    except Exception as e:
        logger.error(f"Failed to calculate Kundali chart: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to calculate Kundali chart")

@api_router.post("/kundali/match")
async def match_kundalis(req: KundaliMatchRequest):
    """Calculate Ashtakoot compatibility matching between two individuals"""
    try:
        # Save request to db.kundali_milan_requests directly as completed
        standardized_boy_dob = standardize_date(req.boy_dob)
        standardized_girl_dob = standardize_date(req.girl_dob)
        milan_obj = KundaliMilanRequest(
            boy_name=req.boy_name,
            boy_dob=standardized_boy_dob,
            boy_time=req.boy_time,
            boy_place=req.boy_place,
            girl_name=req.girl_name,
            girl_dob=standardized_girl_dob,
            girl_time=req.girl_time,
            girl_place=req.girl_place,
            email=req.email,
            phone=req.phone,
            payment_status="completed",
            razorpay_order_id="free_direct",
            razorpay_payment_id="free_direct"
        )
        doc = milan_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.kundali_milan_requests.insert_one(doc)

        milan_data = calculate_milan_compatibility(
            req.boy_dob, req.boy_time, req.boy_place,
            req.girl_dob, req.girl_time, req.girl_place
        )

        # Send confirmation email
        email_html = f"""
        <h2>Kundali Milan Compatibility Complete - Jassowala Dham</h2>
        <p>Jai Maa Kali!</p>
        <p>Your Kundali Milan (matchmaking) compatibility report has been generated successfully.</p>
        <h3>Details:</h3>
        <ul>
            <li><strong>Boy:</strong> {req.boy_name} (DOB: {standardized_boy_dob})</li>
            <li><strong>Girl:</strong> {req.girl_name} (DOB: {standardized_girl_dob})</li>
            <li><strong>Ashtakoot Score:</strong> {milan_data['ashtakoot_score']}/36</li>
        </ul>
        <p>Pt. Abhishek Gaur Ji will analyze the compatibility details manually and email a complete report to you soon.</p>
        <p>Om Jai Maa Kali</p>
        """
        await send_email_async(req.email, "Kundali Milan Generated - Jassowala Dham", email_html)

        return {
            "success": True,
            "data": milan_data
        }
    except Exception as e:
        logger.error(f"Failed to match Kundalis: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to perform matchmaking calculation")

@api_router.post("/kundali/create-order")
async def create_kundali_order(kundali: KundaliRequestCreate):
    """Create Razorpay order for Personal Kundali Assistance"""
    try:
        kundali.date_of_birth = standardize_date(kundali.date_of_birth)
        if is_razorpay_mocked():
            order_id = f"order_mock_{uuid.uuid4().hex[:14]}"
            kundali_obj = KundaliRequest(
                **kundali.model_dump(),
                payment_status="pending",
                razorpay_order_id=order_id
            )
            doc = kundali_obj.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.kundali_requests.insert_one(doc)
            return {
                "order_id": order_id,
                "amount": 1500 * 100,
                "currency": "INR",
                "request_id": kundali_obj.request_id,
                "key_id": "rzp_test_mock_key_id",
                "is_mock": True
            }

        # Create Razorpay order for ₹1,500
        order_data = {
            "amount": 1500 * 100,  # Convert to paise (150000 paise)
            "currency": "INR",
            "payment_capture": 1,
            "notes": {
                "service_name": "Personal Kundali Assistance",
                "devotee_name": kundali.full_name
            }
        }

        razorpay_order = razorpay_client.order.create(order_data)

        # Save request to database
        kundali_obj = KundaliRequest(
            **kundali.model_dump(),
            payment_status="pending",
            razorpay_order_id=razorpay_order["id"]
        )

        doc = kundali_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.kundali_requests.insert_one(doc)

        return {
            "order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "request_id": kundali_obj.request_id,
            "key_id": os.environ.get('RAZORPAY_KEY_ID'),
            "is_mock": False
        }
    except Exception as e:
        logger.error(f"Failed to create kundali order: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error creating kundali order")

@api_router.post("/kundali/verify-payment")
async def verify_kundali_payment(payment: KundaliPaymentVerification):
    """Verify Razorpay payment for Kundali request"""
    try:
        if is_razorpay_mocked():
            logger.info(f"Bypassing payment verification for mock order: {payment.razorpay_order_id}")
        elif payment.razorpay_order_id.startswith("order_mock_"):
            raise HTTPException(status_code=400, detail="Mock payment IDs are not allowed in production")
        else:
            # Verify payment signature
            params_dict = {
                'razorpay_order_id': payment.razorpay_order_id,
                'razorpay_payment_id': payment.razorpay_payment_id,
                'razorpay_signature': payment.razorpay_signature
            }
            razorpay_client.utility.verify_payment_signature(params_dict)

        # Update request status
        await db.kundali_requests.update_one(
            {"request_id": payment.request_id},
            {
                "$set": {
                    "payment_status": "completed",
                    "razorpay_payment_id": payment.razorpay_payment_id
                }
            }
        )

        # Get request details for email
        request_doc = await db.kundali_requests.find_one({"request_id": payment.request_id}, {"_id": 0})

        if request_doc:
            # Send confirmation email
            email_html = f"""
            <h2>Personal Kundali Assistance Confirmation - Jassowala Dham</h2>
            <p>Jai Maa Kali, {request_doc['full_name']}!</p>
            <p>We have received your payment for Personal Kundali Assistance. Pt. Abhishek Gaur Ji will prepare your detailed birth chart report.</p>
            <h3>Details:</h3>
            <ul>
                <li><strong>Birth Date:</strong> {request_doc['date_of_birth']}</li>
                <li><strong>Birth Time:</strong> {request_doc['time_of_birth']}</li>
                <li><strong>Birth Place:</strong> {request_doc['place_of_birth']}</li>
                <li><strong>Amount Paid:</strong> ₹1,500</li>
                <li><strong>Payment ID:</strong> {payment.razorpay_payment_id}</li>
            </ul>
            <p>You will receive your report and Pt. Abhishek Gaur Ji's analysis within 3-5 business days.</p>
            <p>Om Jai Maa Kali</p>
            """
            await send_email_async(request_doc['email'], "Kundali Assistance Payment Confirmed - Jassowala Dham", email_html)

        return {"status": "success", "message": "Payment verified successfully"}
    except Exception as e:
        logger.error(f"Kundali payment verification failed: {str(e)}")
        raise HTTPException(status_code=400, detail="Payment verification failed")


@api_router.post("/kundali/milan-create-order")
async def create_milan_order(milan: KundaliMilanRequestCreate):
    """Create Razorpay order for Kundali Milan Assistance"""
    try:
        milan.boy_dob = standardize_date(milan.boy_dob)
        milan.girl_dob = standardize_date(milan.girl_dob)
        if is_razorpay_mocked():
            order_id = f"order_mock_{uuid.uuid4().hex[:14]}"
            milan_obj = KundaliMilanRequest(
                **milan.model_dump(),
                payment_status="pending",
                razorpay_order_id=order_id
            )
            doc = milan_obj.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.kundali_milan_requests.insert_one(doc)
            return {
                "order_id": order_id,
                "amount": 1500 * 100,
                "currency": "INR",
                "request_id": milan_obj.request_id,
                "key_id": "rzp_test_mock_key_id",
                "is_mock": True
            }

        # Create Razorpay order for ₹1,500
        order_data = {
            "amount": 1500 * 100,  # Convert to paise
            "currency": "INR",
            "payment_capture": 1,
            "notes": {
                "service_name": "Kundali Milan Matchmaking",
                "boy_name": milan.boy_name,
                "girl_name": milan.girl_name
            }
        }

        razorpay_order = razorpay_client.order.create(order_data)

        # Save request to database
        milan_obj = KundaliMilanRequest(
            **milan.model_dump(),
            payment_status="pending",
            razorpay_order_id=razorpay_order["id"]
        )

        doc = milan_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.kundali_milan_requests.insert_one(doc)

        return {
            "order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "request_id": milan_obj.request_id,
            "key_id": os.environ.get('RAZORPAY_KEY_ID'),
            "is_mock": False
        }
    except Exception as e:
        logger.error(f"Failed to create milan order: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error creating matchmaking order")


@api_router.post("/kundali/milan-verify-payment")
async def verify_milan_payment(payment: KundaliPaymentVerification):
    """Verify Razorpay payment for Kundali Milan request"""
    try:
        if is_razorpay_mocked():
            logger.info(f"Bypassing payment verification for mock order: {payment.razorpay_order_id}")
        elif payment.razorpay_order_id.startswith("order_mock_"):
            raise HTTPException(status_code=400, detail="Mock payment IDs are not allowed in production")
        else:
            # Verify payment signature
            params_dict = {
                'razorpay_order_id': payment.razorpay_order_id,
                'razorpay_payment_id': payment.razorpay_payment_id,
                'razorpay_signature': payment.razorpay_signature
            }
            razorpay_client.utility.verify_payment_signature(params_dict)

        # Update request status
        await db.kundali_milan_requests.update_one(
            {"request_id": payment.request_id},
            {
                "$set": {
                    "payment_status": "completed",
                    "razorpay_payment_id": payment.razorpay_payment_id
                }
            }
        )

        # Get request details for email
        request_doc = await db.kundali_milan_requests.find_one({"request_id": payment.request_id}, {"_id": 0})

        if request_doc:
            # Send confirmation email
            email_html = f"""
            <h2>Kundali Milan Matchmaking Confirmation - Jassowala Dham</h2>
            <p>Jai Maa Kali!</p>
            <p>We have received your payment for Kundali Milan (matchmaking). Pt. Abhishek Gaur Ji will analyze the compatibility.</p>
            <h3>Details:</h3>
            <ul>
                <li><strong>Boy:</strong> {request_doc['boy_name']} (DOB: {request_doc['boy_dob']})</li>
                <li><strong>Girl:</strong> {request_doc['girl_name']} (DOB: {request_doc['girl_dob']})</li>
                <li><strong>Amount Paid:</strong> ₹1,500</li>
                <li><strong>Payment ID:</strong> {payment.razorpay_payment_id}</li>
            </ul>
            <p>You will receive the compatibility report and Pt. Abhishek Gaur Ji's analysis within 3-5 business days.</p>
            <p>Om Jai Maa Kali</p>
            """
            await send_email_async(request_doc['email'], "Kundali Milan Matchmaking Payment Confirmed - Jassowala Dham", email_html)

        return {"status": "success", "message": "Payment verified successfully"}
    except Exception as e:
        logger.error(f"Kundali Milan payment verification failed: {str(e)}")
        raise HTTPException(status_code=400, detail="Payment verification failed")


# ============ NEWSLETTER ============

@api_router.post("/newsletter/subscribe")
async def subscribe_newsletter(subscription: NewsletterSubscriptionCreate):
    """Subscribe to newsletter"""
    try:
        # Check if already subscribed
        existing = await db.newsletter_subscriptions.find_one({"email": subscription.email}, {"_id": 0})
        if existing:
            return {"status": "success", "message": "Already subscribed"}

        subscription_obj = NewsletterSubscription(**subscription.model_dump())
        doc = subscription_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.newsletter_subscriptions.insert_one(doc)

        # Send welcome email
        email_html = f"""
        <h2>Welcome to Jassowala Dham Newsletter</h2>
        <p>Jai Maa Kali!</p>
        <p>Thank you for subscribing to our newsletter. You will receive:</p>
        <ul>
            <li>Updates on upcoming events and festivals</li>
            <li>Spiritual teachings and wisdom</li>
            <li>Darshan schedules and special pujas</li>
        </ul>
        <p>Om Jai Maa Kali</p>
        """
        await send_email_async(subscription.email, "Welcome to Jassowala Dham Newsletter", email_html)

        return {"status": "success", "message": "Newsletter subscription successful"}
    except Exception as e:
        logger.error(f"Failed to subscribe newsletter: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error subscribing to newsletter")


# ============ PUJAS CATALOG (DB-backed + CRUD) ============

@api_router.get("/pujas")
async def get_pujas():
    """Get list of available pujas from MongoDB"""
    pujas = await db.pujas.find({}, {"_id": 0}).to_list(length=100)
    return {"pujas": pujas}


@api_router.post("/pujas")
async def create_puja(puja: PujaCreate, admin: dict = Depends(require_admin)):
    """Add a new puja to the catalog"""
    puja_doc = {
        "id": str(uuid.uuid4()),
        **puja.model_dump()
    }
    await db.pujas.insert_one(puja_doc)
    puja_doc.pop("_id", None)
    return {"status": "success", "puja": puja_doc}


@api_router.put("/pujas/{puja_id}")
async def update_puja(puja_id: str, puja: PujaUpdate, admin: dict = Depends(require_admin)):
    """Update an existing puja"""
    update_data = {k: v for k, v in puja.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await db.pujas.update_one({"id": puja_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Puja not found")

    updated = await db.pujas.find_one({"id": puja_id}, {"_id": 0})
    return {"status": "success", "puja": updated}


@api_router.delete("/pujas/{puja_id}")
async def delete_puja(puja_id: str, admin: dict = Depends(require_admin)):
    """Delete a puja from the catalog"""
    result = await db.pujas.delete_one({"id": puja_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Puja not found")
    return {"status": "success", "message": "Puja deleted"}


# ============ EVENTS (DB-backed + CRUD) ============

@api_router.get("/events")
async def get_events():
    """Get upcoming events from MongoDB"""
    events = await db.events.find({}, {"_id": 0}).to_list(length=100)
    return {"events": events}


@api_router.post("/events")
async def create_event(event: EventCreate, admin: dict = Depends(require_admin)):
    """Add a new event"""
    event_doc = {
        "id": str(uuid.uuid4()),
        **event.model_dump()
    }
    await db.events.insert_one(event_doc)
    event_doc.pop("_id", None)
    return {"status": "success", "event": event_doc}


@api_router.put("/events/{event_id}")
async def update_event(event_id: str, event: EventUpdate, admin: dict = Depends(require_admin)):
    """Update an existing event"""
    update_data = {k: v for k, v in event.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await db.events.update_one({"id": event_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")

    updated = await db.events.find_one({"id": event_id}, {"_id": 0})
    return {"status": "success", "event": updated}


@api_router.delete("/events/{event_id}")
async def delete_event(event_id: str, admin: dict = Depends(require_admin)):
    """Delete an event"""
    result = await db.events.delete_one({"id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"status": "success", "message": "Event deleted"}


# ============ EVENT REGISTRATION ============

@api_router.post("/events/{event_id}/register")
async def register_for_event(event_id: str, registration: EventRegistrationCreate):
    """Register for an event"""
    # Verify event exists
    event = await db.events.find_one({"id": event_id}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")

    reg_obj = EventRegistration(event_id=event_id, **registration.model_dump())
    doc = reg_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.event_registrations.insert_one(doc)

    # Send confirmation email
    email_html = f"""
    <h2>Event Registration Confirmation - Jassowala Dham</h2>
    <p>Jai Maa Kali, {registration.name}!</p>
    <p>You have been registered for <strong>{event.get('title', 'the event')}</strong>.</p>
    <h3>Details:</h3>
    <ul>
        <li><strong>Date:</strong> {event.get('date', 'TBD')}</li>
        <li><strong>Time:</strong> {event.get('time', 'TBD')}</li>
        <li><strong>Location:</strong> {event.get('location', 'TBD')}</li>
        <li><strong>Attendees:</strong> {registration.num_attendees}</li>
    </ul>
    <p>Om Jai Maa Kali</p>
    """
    await send_email_async(registration.email, f"Registration Confirmed: {event.get('title', 'Event')} - Jassowala Dham", email_html)

    doc.pop("_id", None)
    return {"status": "success", "message": "Registered successfully", "registration": doc}


@api_router.get("/events/{event_id}/registrations")
async def get_event_registrations(event_id: str):
    """Get all registrations for an event"""
    registrations = await db.event_registrations.find({"event_id": event_id}, {"_id": 0}).to_list(length=500)
    return {"registrations": registrations, "count": len(registrations)}


# ============ TESTIMONIALS (DB-backed + submission) ============

@api_router.get("/testimonials")
async def get_testimonials():
    """Get approved devotee testimonials from MongoDB"""
    testimonials = await db.testimonials.find({"status": "approved"}, {"_id": 0}).to_list(length=100)
    return {"testimonials": testimonials}


@api_router.post("/testimonials")
async def submit_testimonial(testimonial: TestimonialCreate):
    """Submit a new testimonial (pending moderation)"""
    doc = {
        "id": str(uuid.uuid4()),
        **testimonial.model_dump(),
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.testimonials.insert_one(doc)
    doc.pop("_id", None)
    return {"status": "success", "message": "Testimonial submitted for review", "testimonial": doc}


# ============ TEACHINGS / BLOG (DB-backed + single) ============

@api_router.get("/teachings")
async def get_teachings():
    """Get spiritual teachings and blog posts from MongoDB"""
    teachings = await db.teachings.find({}, {"_id": 0, "content": 0}).to_list(length=100)
    return {"teachings": teachings}


@api_router.get("/teachings/{teaching_id}")
async def get_teaching(teaching_id: str):
    """Get a single teaching by id (includes full content)"""
    teaching = await db.teachings.find_one({"id": teaching_id}, {"_id": 0})
    if not teaching:
        raise HTTPException(status_code=404, detail="Teaching not found")
    return {"teaching": teaching}


# ============ GALLERY ============

@api_router.get("/gallery")
async def get_gallery(category: Optional[str] = Query(None, description="Filter by category")):
    """Get all gallery items, optionally filtered by category"""
    query = {}
    if category:
        query["category"] = category
    items = await db.gallery.find(query, {"_id": 0}).to_list(length=200)
    return {"gallery": items}


@api_router.get("/gallery/categories")
async def get_gallery_categories():
    """Get list of available gallery categories"""
    categories = await db.gallery.distinct("category")
    return {"categories": categories}


@api_router.post("/gallery")
async def add_gallery_item(item: GalleryItemCreate, admin: dict = Depends(require_admin)):
    """Add a new gallery item"""
    gallery_obj = GalleryItem(**item.model_dump())
    doc = gallery_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.gallery.insert_one(doc)
    doc.pop("_id", None)
    return {"status": "success", "item": doc}


@api_router.delete("/gallery/{item_id}")
async def delete_gallery_item(item_id: str, admin: dict = Depends(require_admin)):
    """Delete a gallery item"""
    result = await db.gallery.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Gallery item not found")
    return {"status": "success", "message": "Gallery item deleted"}


@api_router.put("/gallery/{item_id}")
async def update_gallery_item(item_id: str, item: GalleryItemUpdate, admin: dict = Depends(require_admin)):
    """Update an existing gallery item"""
    update_data = {k: v for k, v in item.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    result = await db.gallery.update_one({"id": item_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Gallery item not found")

    updated = await db.gallery.find_one({"id": item_id}, {"_id": 0})
    return {"status": "success", "item": updated}


# ============ YOUTUBE VIDEOS ============

@api_router.get("/videos")
async def get_videos(category: Optional[str] = Query(None, description="Filter by category (darshan/teaching/event/bhajan)")):
    """Get all videos, optionally filtered by category"""
    query = {}
    if category:
        query["category"] = category
    videos = await db.videos.find(query, {"_id": 0}).to_list(length=200)
    return {"videos": videos}


@api_router.get("/videos/live")
async def get_live_video():
    """Get the current live stream video"""
    live = await db.videos.find_one({"is_live": True}, {"_id": 0})
    if not live:
        raise HTTPException(status_code=404, detail="No live stream currently available")
    return {"video": live}


@api_router.post("/videos")
async def add_video(video: YouTubeVideoCreate, admin: dict = Depends(require_admin)):
    """Add a new video"""
    video_obj = YouTubeVideo(**video.model_dump())
    doc = video_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.videos.insert_one(doc)
    doc.pop("_id", None)
    return {"status": "success", "video": doc}


@api_router.delete("/videos/{video_id}")
async def delete_video(video_id: str, admin: dict = Depends(require_admin)):
    """Delete a video"""
    result = await db.videos.delete_one({"id": video_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Video not found")
    return {"status": "success", "message": "Video deleted"}


@api_router.put("/videos/{video_id}")
async def update_video(video_id: str, video: YouTubeVideoUpdate, admin: dict = Depends(require_admin)):
    """Update an existing video"""
    update_data = {k: v for k, v in video.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    # If setting this video to live, disable all other live streams first
    if update_data.get("is_live") is True:
        await db.videos.update_many({"is_live": True}, {"$set": {"is_live": False}})

    result = await db.videos.update_one({"id": video_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Video not found")

    updated = await db.videos.find_one({"id": video_id}, {"_id": 0})
    return {"status": "success", "video": updated}


# ============ ADMIN – List form submissions ============

@api_router.get("/contacts")
async def list_contacts(admin: dict = Depends(require_admin)):
    """Admin: list all contact form submissions"""
    contacts = await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(length=500)
    return {"contacts": contacts, "count": len(contacts)}


@api_router.get("/seva/registrations")
async def list_seva_registrations(admin: dict = Depends(require_admin)):
    """Admin: list all seva registrations"""
    registrations = await db.seva_registrations.find({}, {"_id": 0}).sort("created_at", -1).to_list(length=500)
    return {"registrations": registrations, "count": len(registrations)}


@api_router.get("/puja/bookings")
async def list_puja_bookings(admin: dict = Depends(require_admin)):
    """Admin: list all puja bookings"""
    bookings = await db.puja_bookings.find({}, {"_id": 0}).sort("created_at", -1).to_list(length=500)
    return {"bookings": bookings, "count": len(bookings)}


@api_router.get("/donations/list")
async def list_donations(admin: dict = Depends(require_admin)):
    """Admin: list all donations"""
    donations = await db.donations.find({}, {"_id": 0}).sort("created_at", -1).to_list(length=500)
    return {"donations": donations, "count": len(donations)}


@api_router.get("/kundali/requests/list")
async def list_kundali_requests(admin: dict = Depends(require_admin)):
    """Admin: list all kundali requests (individual + milan)"""
    individual = await db.kundali_requests.find({}, {"_id": 0}).sort("created_at", -1).to_list(length=500)
    for ind in individual:
        ind['request_type'] = 'kundali'
    milan = await db.kundali_milan_requests.find({}, {"_id": 0}).sort("created_at", -1).to_list(length=500)
    for m in milan:
        m['request_type'] = 'milan'
    combined = individual + milan
    combined.sort(key=lambda x: x.get('created_at', ''), reverse=True)
    return {
        "requests": combined,
        "kundali_requests": individual,
        "milan_requests": milan,
        "total_count": len(combined)
    }


@api_router.get("/newsletter/subscribers")
async def list_newsletter_subscribers(admin: dict = Depends(require_admin)):
    """Admin: list all newsletter subscribers"""
    subscribers = await db.newsletter_subscriptions.find({}, {"_id": 0}).sort("created_at", -1).to_list(length=500)
    return {"subscribers": subscribers, "count": len(subscribers)}


# ============ HOME IMAGES ENDPOINTS ============

class HomeImagesUpdate(BaseModel):
    hero_bg: str
    about_guru: str
    seva_bg: str

@api_router.get("/settings/home-images")
async def get_home_images():
    """Get home images URLs from MongoDB"""
    doc = await db.home_images.find_one({}, {"_id": 0})
    if not doc:
        doc = {
            "hero_bg": "https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/6b19dddf20b891863fcd4fbbe41fe0be05d39c1314e0bf9b20d5b3c4327e459b.png",
            "about_guru": "https://images.unsplash.com/photo-1606298855672-3efb63017be8",
            "seva_bg": "https://static.prod-images.emergentagent.com/jobs/70e453a7-39dd-4246-814e-9436a488585f/images/d3a650fb492e8166a25e4417b8e448aae22f7888ba3f4354c6884247b955fadf.png"
        }
    return doc

@api_router.post("/settings/home-images")
async def update_home_images(settings: HomeImagesUpdate, admin: dict = Depends(require_admin)):
    """Update home images URLs in MongoDB"""
    doc = settings.model_dump()
    await db.home_images.replace_one({}, doc, upsert=True)
    return {"status": "success", "home_images": doc}


# ============ LOCATION SEARCH ENDPOINT ============

@api_router.get("/location/search")
async def search_location(query: str):
    """Search locations for birth place autocomplete using Nominatim"""
    if not query or len(query) < 2:
        return {"locations": []}
    
    url = f"https://nominatim.openstreetmap.org/search?q={urllib.parse.quote(query)}&format=json&limit=10&addressdetails=1"
    headers = { 'User-Agent': 'JassowalaDhamTempleWebsite/1.0 (contact@jassowala.org)' }
    try:
        r = requests.get(url, headers=headers, timeout=5)
        if r.status_code == 200:
            results = r.json()
            locations = []
            for item in results:
                addr = item.get("address", {})
                loc_name = item.get("name")
                state = addr.get("state")
                country = addr.get("country") or addr.get("country_code", "").upper()
                
                # Check for city/town/village/county/suburb/municipality
                city = addr.get("city") or addr.get("town") or addr.get("village") or addr.get("suburb") or addr.get("municipality") or addr.get("county")
                
                # Make a clean display name
                if city and state:
                    disp = f"{loc_name or city}, {state}, {country}"
                elif city:
                    disp = f"{loc_name or city}, {country}"
                else:
                    disp = item.get("display_name", "")
                    # clean display name a bit if too long
                    parts = [p.strip() for p in disp.split(",")]
                    if len(parts) > 4:
                        disp = ", ".join(parts[:2] + parts[-2:])
                    else:
                        disp = ", ".join(parts)
                
                locations.append({
                    "display_name": disp,
                    "lat": float(item.get("lat", 0)) if item.get("lat") else 0.0,
                    "lon": float(item.get("lon", 0)) if item.get("lon") else 0.0
                })
            
            # Deduplicate by display_name
            seen = set()
            dedup = []
            for loc in locations:
                if loc["display_name"] not in seen:
                    seen.add(loc["display_name"])
                    dedup.append(loc)
            return {"locations": dedup}
    except Exception as e:
        logger.error(f"Autocomplete search error for query {query}: {str(e)}")
    return {"locations": []}


# ============ PRODUCT ENDPOINTS ============

@api_router.get("/products")
async def get_products(category: Optional[str] = None):
    """Get all products from MongoDB, optionally filtered by category"""
    try:
        query = {}
        if category:
            query["category"] = category
        cursor = db.products.find(query)
        products = []
        async for doc in cursor:
            doc["id"] = doc.get("id", str(doc.get("_id")))
            if "_id" in doc:
                del doc["_id"]
            products.append(doc)
        return {"status": "success", "products": products}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error fetching products")

@api_router.post("/products")
async def create_product(product: ProductCreate, admin: dict = Depends(require_admin)):
    """Create a new product in MongoDB"""
    try:
        new_prod = {
            "id": str(uuid.uuid4()),
            "name": product.name,
            "description": product.description,
            "price": product.price,
            "category": product.category,
            "image_url": product.image_url,
            "rating": 4.5,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.products.insert_one(new_prod)
        if "_id" in new_prod:
            del new_prod["_id"]
        return {"status": "success", "product": new_prod}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error creating product")

@api_router.put("/products/{product_id}")
async def update_product(product_id: str, product: ProductUpdate, admin: dict = Depends(require_admin)):
    """Update an existing product in MongoDB"""
    try:
        update_data = {k: v for k, v in product.model_dump().items() if v is not None}
        if not update_data:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        result = await db.products.update_one({"id": product_id}, {"$set": update_data})
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Product not found")
        
        updated_doc = await db.products.find_one({"id": product_id})
        if "_id" in updated_doc:
            del updated_doc["_id"]
        return {"status": "success", "product": updated_doc}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error updating product")

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin: dict = Depends(require_admin)):
    """Delete a product from MongoDB"""
    try:
        result = await db.products.delete_one({"id": product_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Product not found")
        return {"status": "success", "message": "Product deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error deleting product")


# ============ SHOP CHECKOUT ENDPOINTS ============

@api_router.post("/shop/create-order")
async def create_shop_order(order: ShopOrderCreate):
    """Create Razorpay order for shop checkout"""
    try:
        # Validate items and calculate total price server-side to prevent price manipulation
        total_calculated_amount = 0.0
        for item in order.items:
            product_doc = await db.products.find_one({"id": item.id})
            if not product_doc:
                raise HTTPException(status_code=400, detail=f"Product with ID {item.id} not found")
            
            authentic_price = float(product_doc.get("price", 0.0))
            item.price = authentic_price
            total_calculated_amount += authentic_price * item.quantity
        
        order.amount = total_calculated_amount

        if is_razorpay_mocked():
            order_id = f"order_mock_{uuid.uuid4().hex[:14]}"
            new_order = {
                "order_id": str(uuid.uuid4()),
                "razorpay_order_id": order_id,
                "name": order.name,
                "email": order.email,
                "phone": order.phone,
                "address": order.address,
                "city": order.city,
                "state": order.state,
                "pincode": order.pincode,
                "items": [item.model_dump() for item in order.items],
                "amount": order.amount,
                "status": "pending",
                "created_at": datetime.now(timezone.utc)
            }
            await db.shop_orders.insert_one(new_order)
            return {
                "status": "success",
                "order_id": order_id,
                "amount": int(order.amount * 100),
                "currency": "INR",
                "is_mock": True
            }
        
        # Create Razorpay order
        order_data = {
            "amount": int(order.amount * 100),
            "currency": "INR",
            "receipt": f"rcpt_{uuid.uuid4().hex[:10]}"
        }
        razorpay_order = razorpay_client.order.create(order_data)
        
        new_order = {
            "order_id": str(uuid.uuid4()),
            "razorpay_order_id": razorpay_order["id"],
            "name": order.name,
            "email": order.email,
            "phone": order.phone,
            "address": order.address,
            "city": order.city,
            "state": order.state,
            "pincode": order.pincode,
            "items": [item.model_dump() for item in order.items],
            "amount": order.amount,
            "status": "pending",
            "created_at": datetime.now(timezone.utc)
        }
        await db.shop_orders.insert_one(new_order)
        
        return {
            "status": "success",
            "order_id": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "is_mock": False
        }
    except Exception as e:
        logger.error(f"Failed to create shop order: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error creating shop order")

@api_router.post("/shop/verify-payment")
async def verify_shop_payment(payment: ShopPaymentVerify):
    """Verify Razorpay payment for shop checkout"""
    try:
        if is_razorpay_mocked():
            logger.info(f"Bypassing payment verification for mock shop order: {payment.razorpay_order_id}")
            # Update order status to paid
            await db.shop_orders.update_one(
                {"razorpay_order_id": payment.razorpay_order_id},
                {"$set": {"status": "paid", "payment_id": payment.razorpay_payment_id, "updated_at": datetime.now(timezone.utc)}}
            )
            return {"status": "success", "message": "Payment verified successfully (mock)"}
        elif payment.razorpay_order_id.startswith("order_mock_"):
            raise HTTPException(status_code=400, detail="Mock payment IDs are not allowed in production")
        
        # Verify signature
        params_dict = {
            'razorpay_order_id': payment.razorpay_order_id,
            'razorpay_payment_id': payment.razorpay_payment_id,
            'razorpay_signature': payment.razorpay_signature
        }
        razorpay_client.utility.verify_payment_signature(params_dict)
        
        # Update order status to paid
        result = await db.shop_orders.update_one(
            {"razorpay_order_id": payment.razorpay_order_id},
            {"$set": {"status": "paid", "payment_id": payment.razorpay_payment_id, "updated_at": datetime.now(timezone.utc)}}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Shop order not found")
            
        return {"status": "success", "message": "Payment verified successfully"}
    except razorpay.errors.SignatureVerificationError:
        logger.error("Signature verification failed for shop payment")
        await db.shop_orders.update_one(
            {"razorpay_order_id": payment.razorpay_order_id},
            {"$set": {"status": "failed", "updated_at": datetime.now(timezone.utc)}}
        )
        raise HTTPException(status_code=400, detail="Invalid signature")
    except Exception as e:
        logger.error(f"Error verifying shop payment: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ===================== REGISTER ROUTER & MIDDLEWARE =====================

# Include the router in the main app
app.include_router(api_router)

# Custom middleware for security headers
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    
    # Strict Content Security Policy allowing required external scripts/assets (Razorpay, Fonts, YouTube)
    csp_value = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: https://*.jdmagicbox.com https://img.youtube.com https://*.fbcdn.net https://images.unsplash.com; "
        "frame-src 'self' https://*.youtube.com https://api.razorpay.com https://checkout.razorpay.com; "
        "connect-src 'self' https://api.razorpay.com https://nominatim.openstreetmap.org"
    )
    response.headers["Content-Security-Policy"] = csp_value
    return response

# Hardened CORS configuration
cors_origins_raw = os.environ.get('CORS_ORIGINS', '')
if cors_origins_raw:
    cors_origins = cors_origins_raw.split(',')
else:
    # Safe default for local development
    cors_origins = ["http://localhost:3000", "http://127.0.0.1:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()