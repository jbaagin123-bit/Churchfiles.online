from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import uuid
from enum import Enum

# Enums
class ProductStatus(str, Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ARCHIVED = "archived"

class AccessType(str, Enum):
    PUBLIC = "public"
    PAID = "paid"
    MEMBERS_ONLY = "members_only"

class MembershipPlan(str, Enum):
    MONTHLY = "monthly"
    ANNUAL = "annual"

class OrderStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    FAILED = "failed"
    REFUNDED = "refunded"
    EXPIRED = "expired"

class PaymentStatus(str, Enum):
    INITIATED = "initiated"
    PENDING = "pending"
    PAID = "paid"
    FAILED = "failed"
    EXPIRED = "expired"
    REFUNDED = "refunded"

# User Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str = Field(default_factory=lambda: f"user_{uuid.uuid4().hex[:12]}")
    email: str
    name: str
    picture: Optional[str] = None
    is_admin: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Category Models
class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    category_id: str = Field(default_factory=lambda: f"cat_{uuid.uuid4().hex[:8]}")
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    order: int = 0

# File Models
class FileVersion(BaseModel):
    version: int = 1
    file_url: str
    file_name: str
    file_size: int
    uploaded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DigitalFile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    file_id: str = Field(default_factory=lambda: f"file_{uuid.uuid4().hex[:12]}")
    file_name: str
    file_url: str
    file_size: int
    file_type: str  # pdf, mp3, docx, etc.
    current_version: int = 1
    versions: List[FileVersion] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Product Models
class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    product_id: str = Field(default_factory=lambda: f"prod_{uuid.uuid4().hex[:12]}")
    name: str
    slug: str
    description: str
    who_is_for: Optional[str] = None
    what_you_receive: Optional[str] = None
    scripture_references: Optional[List[str]] = []
    price: float  # In PHP
    compare_price: Optional[float] = None  # Original price for showing discount
    category_id: str
    tags: List[str] = []  # Topic, Bible Book, Occasion
    file_formats: List[str] = []  # pdf, mp3, docx, etc.
    file_ids: List[str] = []  # References to DigitalFile
    thumbnail_url: Optional[str] = None
    status: ProductStatus = ProductStatus.DRAFT
    access_type: AccessType = AccessType.PAID
    download_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    slug: str
    description: str
    who_is_for: Optional[str] = None
    what_you_receive: Optional[str] = None
    scripture_references: Optional[List[str]] = []
    price: float
    compare_price: Optional[float] = None
    category_id: str
    tags: List[str] = []
    file_formats: List[str] = []
    file_ids: List[str] = []
    thumbnail_url: Optional[str] = None
    status: ProductStatus = ProductStatus.DRAFT
    access_type: AccessType = AccessType.PAID

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    who_is_for: Optional[str] = None
    what_you_receive: Optional[str] = None
    scripture_references: Optional[List[str]] = None
    price: Optional[float] = None
    compare_price: Optional[float] = None
    category_id: Optional[str] = None
    tags: Optional[List[str]] = None
    file_formats: Optional[List[str]] = None
    file_ids: Optional[List[str]] = None
    thumbnail_url: Optional[str] = None
    status: Optional[ProductStatus] = None
    access_type: Optional[AccessType] = None

# Bundle Models
class Bundle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    bundle_id: str = Field(default_factory=lambda: f"bundle_{uuid.uuid4().hex[:12]}")
    name: str
    slug: str
    description: str
    product_ids: List[str]
    original_price: float  # Sum of individual products
    bundle_price: float  # Discounted price
    savings: float  # Amount saved
    thumbnail_url: Optional[str] = None
    status: ProductStatus = ProductStatus.DRAFT
    access_type: AccessType = AccessType.PAID
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BundleCreate(BaseModel):
    name: str
    slug: str
    description: str
    product_ids: List[str]
    bundle_price: float
    thumbnail_url: Optional[str] = None
    status: ProductStatus = ProductStatus.DRAFT
    access_type: AccessType = AccessType.PAID

# Membership Models
class Membership(BaseModel):
    model_config = ConfigDict(extra="ignore")
    membership_id: str = Field(default_factory=lambda: f"mem_{uuid.uuid4().hex[:12]}")
    name: str
    description: str
    plan_type: MembershipPlan
    price: float  # Monthly or annual price
    features: List[str] = []
    is_active: bool = True
    stripe_price_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MembershipCreate(BaseModel):
    name: str
    description: str
    plan_type: MembershipPlan
    price: float
    features: List[str] = []
    is_active: bool = True

class UserMembership(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_membership_id: str = Field(default_factory=lambda: f"umem_{uuid.uuid4().hex[:12]}")
    user_id: str
    membership_id: str
    status: str = "active"  # active, cancelled, expired
    start_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    end_date: datetime
    stripe_subscription_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Order Models
class OrderItem(BaseModel):
    item_type: str  # product, bundle, membership
    item_id: str
    item_name: str
    price: float
    quantity: int = 1

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    order_id: str = Field(default_factory=lambda: f"order_{uuid.uuid4().hex[:12]}")
    user_id: Optional[str] = None
    user_email: str
    items: List[OrderItem]
    subtotal: float
    total: float
    currency: str = "PHP"
    status: OrderStatus = OrderStatus.PENDING
    stripe_session_id: Optional[str] = None
    stripe_payment_intent_id: Optional[str] = None
    download_token: Optional[str] = None
    download_expires_at: Optional[datetime] = None
    download_count: int = 0
    max_downloads: int = 5
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    user_email: str
    items: List[OrderItem]

# Payment Transaction Models
class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    transaction_id: str = Field(default_factory=lambda: f"txn_{uuid.uuid4().hex[:12]}")
    order_id: str
    user_id: Optional[str] = None
    user_email: str
    amount: float
    currency: str = "PHP"
    stripe_session_id: str
    stripe_payment_intent_id: Optional[str] = None
    payment_status: PaymentStatus = PaymentStatus.INITIATED
    metadata: Dict[str, Any] = {}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Download Access Models
class DownloadAccess(BaseModel):
    model_config = ConfigDict(extra="ignore")
    access_id: str = Field(default_factory=lambda: f"dl_{uuid.uuid4().hex[:12]}")
    user_id: Optional[str] = None
    user_email: str
    order_id: str
    file_ids: List[str]
    download_token: str = Field(default_factory=lambda: str(uuid.uuid4()))
    expires_at: datetime
    download_count: int = 0
    max_downloads: int = 5
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Bulk Upload Models
class BulkUploadJob(BaseModel):
    model_config = ConfigDict(extra="ignore")
    job_id: str = Field(default_factory=lambda: f"job_{uuid.uuid4().hex[:12]}")
    admin_user_id: str
    total_files: int
    processed_files: int = 0
    failed_files: int = 0
    status: str = "processing"  # processing, completed, failed
    category_id: Optional[str] = None
    default_tags: List[str] = []
    default_price: Optional[float] = None
    created_products: List[str] = []
    errors: List[Dict[str, Any]] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None

# Cart Models (for session-based cart)
class CartItem(BaseModel):
    item_type: str  # product, bundle
    item_id: str
    quantity: int = 1

class Cart(BaseModel):
    model_config = ConfigDict(extra="ignore")
    cart_id: str = Field(default_factory=lambda: f"cart_{uuid.uuid4().hex[:12]}")
    session_id: Optional[str] = None
    user_id: Optional[str] = None
    items: List[CartItem] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
