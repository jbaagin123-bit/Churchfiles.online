from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Request, Response, Depends
from fastapi.responses import FileResponse, StreamingResponse, JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import aiofiles
import zipfile
import shutil
import json
import httpx

from models import (
    User, UserSession, Category, CategoryCreate, DigitalFile, FileVersion,
    Product, ProductCreate, ProductUpdate, ProductStatus, AccessType,
    Bundle, BundleCreate, Membership, MembershipCreate, MembershipPlan,
    UserMembership, Order, OrderCreate, OrderItem, OrderStatus,
    PaymentTransaction, PaymentStatus, DownloadAccess, BulkUploadJob,
    Cart, CartItem
)

from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Configuration
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'jbaagin123@gmail.com')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY', '')
DEFAULT_CURRENCY = os.environ.get('DEFAULT_CURRENCY', 'PHP')
SITE_NAME = os.environ.get('SITE_NAME', 'ChurchFiles.Online')

# File paths
UPLOAD_DIR = ROOT_DIR / 'uploads'
PROTECTED_DIR = ROOT_DIR / 'protected_files'
UPLOAD_DIR.mkdir(exist_ok=True)
PROTECTED_DIR.mkdir(exist_ok=True)

# Create the main app
app = FastAPI(title="ChurchFiles.Online API", version="1.0.0")

# Create routers
api_router = APIRouter(prefix="/api")
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])
products_router = APIRouter(prefix="/products", tags=["Products"])
bundles_router = APIRouter(prefix="/bundles", tags=["Bundles"])
categories_router = APIRouter(prefix="/categories", tags=["Categories"])
orders_router = APIRouter(prefix="/orders", tags=["Orders"])
memberships_router = APIRouter(prefix="/memberships", tags=["Memberships"])
files_router = APIRouter(prefix="/files", tags=["Files"])
admin_router = APIRouter(prefix="/admin", tags=["Admin"])
payments_router = APIRouter(prefix="/payments", tags=["Payments"])
cart_router = APIRouter(prefix="/cart", tags=["Cart"])

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== HELPER FUNCTIONS ====================

async def get_current_user(request: Request) -> Optional[User]:
    """Get current user from session token"""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header[7:]
    
    if not session_token:
        return None
    
    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token},
        {"_id": 0}
    )
    
    if not session_doc:
        return None
    
    # Check expiry
    expires_at = session_doc.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        return None
    
    return User(**user_doc)

async def require_auth(request: Request) -> User:
    """Require authenticated user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required")
    return user

async def require_admin(request: Request) -> User:
    """Require admin user"""
    user = await require_auth(request)
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

def serialize_datetime(obj):
    """Serialize datetime objects for MongoDB"""
    if isinstance(obj, datetime):
        return obj.isoformat()
    return obj

def serialize_doc(doc: dict) -> dict:
    """Serialize document for MongoDB storage"""
    return {k: serialize_datetime(v) for k, v in doc.items()}

# ==================== ROOT ENDPOINTS ====================

@api_router.get("/")
async def root():
    return {"message": "ChurchFiles.Online API", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# ==================== AUTH ENDPOINTS ====================

@auth_router.post("/session")
async def create_session(request: Request, response: Response):
    """Exchange session_id for session_token after Google OAuth"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth to get user data
    async with httpx.AsyncClient() as client:
        auth_response = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if auth_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        user_data = auth_response.json()
    
    email = user_data.get("email")
    name = user_data.get("name")
    picture = user_data.get("picture")
    session_token = user_data.get("session_token")
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user data
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": name,
                "picture": picture,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        is_admin = email.lower() == ADMIN_EMAIL.lower()
        
        new_user = User(
            user_id=user_id,
            email=email,
            name=name,
            picture=picture,
            is_admin=is_admin
        )
        await db.users.insert_one(serialize_doc(new_user.model_dump()))
    
    # Create session
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    session = UserSession(
        user_id=user_id,
        session_token=session_token,
        expires_at=expires_at
    )
    await db.user_sessions.insert_one(serialize_doc(session.model_dump()))
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60  # 7 days
    )
    
    # Get updated user
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    
    return {"user": user_doc, "message": "Session created successfully"}

@auth_router.get("/me")
async def get_current_user_info(request: Request):
    """Get current authenticated user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user.model_dump()

@auth_router.post("/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

# ==================== CATEGORIES ENDPOINTS ====================

@categories_router.get("")
async def list_categories():
    """List all categories"""
    categories = await db.categories.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    return {"categories": categories}

@categories_router.get("/{category_id}")
async def get_category(category_id: str):
    """Get single category"""
    category = await db.categories.find_one({"category_id": category_id}, {"_id": 0})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category

@categories_router.post("")
async def create_category(category: CategoryCreate, request: Request):
    """Create category (admin only)"""
    await require_admin(request)
    
    cat = Category(**category.model_dump())
    await db.categories.insert_one(serialize_doc(cat.model_dump()))
    return cat.model_dump()

@categories_router.put("/{category_id}")
async def update_category(category_id: str, category: CategoryCreate, request: Request):
    """Update category (admin only)"""
    await require_admin(request)
    
    result = await db.categories.update_one(
        {"category_id": category_id},
        {"$set": category.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    
    return await get_category(category_id)

@categories_router.delete("/{category_id}")
async def delete_category(category_id: str, request: Request):
    """Delete category (admin only)"""
    await require_admin(request)
    
    result = await db.categories.delete_one({"category_id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    
    return {"message": "Category deleted"}

# ==================== PRODUCTS ENDPOINTS ====================

@products_router.get("")
async def list_products(
    category_id: Optional[str] = None,
    status: Optional[str] = None,
    access_type: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 50,
    skip: int = 0
):
    """List products with filtering"""
    query = {}
    
    if category_id:
        query["category_id"] = category_id
    if status:
        query["status"] = status
    else:
        query["status"] = ProductStatus.PUBLISHED.value  # Default to published
    if access_type:
        query["access_type"] = access_type
    if tag:
        query["tags"] = {"$in": [tag]}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    total = await db.products.count_documents(query)
    products = await db.products.find(query, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    
    return {"products": products, "total": total, "limit": limit, "skip": skip}

@products_router.get("/featured")
async def get_featured_products():
    """Get featured/latest products"""
    products = await db.products.find(
        {"status": ProductStatus.PUBLISHED.value},
        {"_id": 0}
    ).sort("created_at", -1).limit(8).to_list(8)
    return {"products": products}

@products_router.get("/{product_id}")
async def get_product(product_id: str):
    """Get single product"""
    product = await db.products.find_one({"product_id": product_id}, {"_id": 0})
    if not product:
        # Try by slug
        product = await db.products.find_one({"slug": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@products_router.post("")
async def create_product(product: ProductCreate, request: Request):
    """Create product (admin only)"""
    await require_admin(request)
    
    prod = Product(**product.model_dump())
    await db.products.insert_one(serialize_doc(prod.model_dump()))
    return prod.model_dump()

@products_router.put("/{product_id}")
async def update_product(product_id: str, product: ProductUpdate, request: Request):
    """Update product (admin only)"""
    await require_admin(request)
    
    update_data = {k: v for k, v in product.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.products.update_one(
        {"product_id": product_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return await get_product(product_id)

@products_router.delete("/{product_id}")
async def delete_product(product_id: str, request: Request):
    """Delete product (admin only)"""
    await require_admin(request)
    
    result = await db.products.delete_one({"product_id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return {"message": "Product deleted"}

@products_router.post("/bulk-publish")
async def bulk_publish_products(request: Request):
    """Publish multiple products (admin only)"""
    await require_admin(request)
    
    body = await request.json()
    product_ids = body.get("product_ids", [])
    
    result = await db.products.update_many(
        {"product_id": {"$in": product_ids}},
        {"$set": {"status": ProductStatus.PUBLISHED.value, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": f"Published {result.modified_count} products"}

# ==================== BUNDLES ENDPOINTS ====================

@bundles_router.get("")
async def list_bundles(status: Optional[str] = None):
    """List all bundles"""
    query = {}
    if status:
        query["status"] = status
    else:
        query["status"] = ProductStatus.PUBLISHED.value
    
    bundles = await db.bundles.find(query, {"_id": 0}).to_list(100)
    return {"bundles": bundles}

@bundles_router.get("/{bundle_id}")
async def get_bundle(bundle_id: str):
    """Get single bundle with products"""
    bundle = await db.bundles.find_one({"bundle_id": bundle_id}, {"_id": 0})
    if not bundle:
        bundle = await db.bundles.find_one({"slug": bundle_id}, {"_id": 0})
    if not bundle:
        raise HTTPException(status_code=404, detail="Bundle not found")
    
    # Get included products
    products = await db.products.find(
        {"product_id": {"$in": bundle.get("product_ids", [])}},
        {"_id": 0}
    ).to_list(100)
    
    bundle["products"] = products
    return bundle

@bundles_router.post("")
async def create_bundle(bundle: BundleCreate, request: Request):
    """Create bundle (admin only)"""
    await require_admin(request)
    
    # Calculate original price from products
    products = await db.products.find(
        {"product_id": {"$in": bundle.product_ids}},
        {"_id": 0}
    ).to_list(100)
    
    original_price = sum(p.get("price", 0) for p in products)
    savings = original_price - bundle.bundle_price
    
    bundle_obj = Bundle(
        **bundle.model_dump(),
        original_price=original_price,
        savings=savings
    )
    
    await db.bundles.insert_one(serialize_doc(bundle_obj.model_dump()))
    return bundle_obj.model_dump()

@bundles_router.put("/{bundle_id}")
async def update_bundle(bundle_id: str, bundle: BundleCreate, request: Request):
    """Update bundle (admin only)"""
    await require_admin(request)
    
    # Recalculate prices
    products = await db.products.find(
        {"product_id": {"$in": bundle.product_ids}},
        {"_id": 0}
    ).to_list(100)
    
    original_price = sum(p.get("price", 0) for p in products)
    savings = original_price - bundle.bundle_price
    
    update_data = bundle.model_dump()
    update_data["original_price"] = original_price
    update_data["savings"] = savings
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.bundles.update_one(
        {"bundle_id": bundle_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Bundle not found")
    
    return await get_bundle(bundle_id)

@bundles_router.delete("/{bundle_id}")
async def delete_bundle(bundle_id: str, request: Request):
    """Delete bundle (admin only)"""
    await require_admin(request)
    
    result = await db.bundles.delete_one({"bundle_id": bundle_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Bundle not found")
    
    return {"message": "Bundle deleted"}

# ==================== FILES ENDPOINTS ====================

@files_router.post("/upload")
async def upload_file(request: Request, file: UploadFile = File(...)):
    """Upload a single file (admin only)"""
    await require_admin(request)
    
    # Generate unique filename
    file_ext = Path(file.filename).suffix.lower()
    file_id = f"file_{uuid.uuid4().hex[:12]}"
    stored_filename = f"{file_id}{file_ext}"
    file_path = PROTECTED_DIR / stored_filename
    
    # Save file
    async with aiofiles.open(file_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    file_size = len(content)
    file_type = file_ext.lstrip('.')
    
    # Create file record
    digital_file = DigitalFile(
        file_id=file_id,
        file_name=file.filename,
        file_url=f"/api/files/download/{file_id}",
        file_size=file_size,
        file_type=file_type,
        versions=[FileVersion(
            version=1,
            file_url=f"/api/files/download/{file_id}",
            file_name=file.filename,
            file_size=file_size
        ).model_dump()]
    )
    
    await db.files.insert_one(serialize_doc(digital_file.model_dump()))
    
    return digital_file.model_dump()

@files_router.post("/upload-multiple")
async def upload_multiple_files(request: Request, files: List[UploadFile] = File(...)):
    """Upload multiple files (admin only)"""
    await require_admin(request)
    
    uploaded_files = []
    
    for file in files:
        file_ext = Path(file.filename).suffix.lower()
        file_id = f"file_{uuid.uuid4().hex[:12]}"
        stored_filename = f"{file_id}{file_ext}"
        file_path = PROTECTED_DIR / stored_filename
        
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        file_size = len(content)
        file_type = file_ext.lstrip('.')
        
        digital_file = DigitalFile(
            file_id=file_id,
            file_name=file.filename,
            file_url=f"/api/files/download/{file_id}",
            file_size=file_size,
            file_type=file_type,
            versions=[FileVersion(
                version=1,
                file_url=f"/api/files/download/{file_id}",
                file_name=file.filename,
                file_size=file_size
            ).model_dump()]
        )
        
        await db.files.insert_one(serialize_doc(digital_file.model_dump()))
        uploaded_files.append(digital_file.model_dump())
    
    return {"files": uploaded_files, "count": len(uploaded_files)}

@files_router.post("/upload-zip")
async def upload_zip(request: Request, file: UploadFile = File(...)):
    """Upload and extract ZIP file (admin only)"""
    await require_admin(request)
    
    if not file.filename.endswith('.zip'):
        raise HTTPException(status_code=400, detail="File must be a ZIP archive")
    
    # Save ZIP file temporarily
    temp_zip = UPLOAD_DIR / f"temp_{uuid.uuid4().hex}.zip"
    async with aiofiles.open(temp_zip, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    extracted_files = []
    
    try:
        # Extract ZIP
        extract_dir = UPLOAD_DIR / f"extract_{uuid.uuid4().hex}"
        extract_dir.mkdir(exist_ok=True)
        
        with zipfile.ZipFile(temp_zip, 'r') as zip_ref:
            zip_ref.extractall(extract_dir)
        
        # Process extracted files
        for root, dirs, files in os.walk(extract_dir):
            for filename in files:
                if filename.startswith('.') or filename.startswith('__'):
                    continue
                
                file_path = Path(root) / filename
                file_ext = file_path.suffix.lower()
                file_id = f"file_{uuid.uuid4().hex[:12]}"
                stored_filename = f"{file_id}{file_ext}"
                dest_path = PROTECTED_DIR / stored_filename
                
                # Copy file
                shutil.copy2(file_path, dest_path)
                file_size = dest_path.stat().st_size
                file_type = file_ext.lstrip('.')
                
                digital_file = DigitalFile(
                    file_id=file_id,
                    file_name=filename,
                    file_url=f"/api/files/download/{file_id}",
                    file_size=file_size,
                    file_type=file_type,
                    versions=[FileVersion(
                        version=1,
                        file_url=f"/api/files/download/{file_id}",
                        file_name=filename,
                        file_size=file_size
                    ).model_dump()]
                )
                
                await db.files.insert_one(serialize_doc(digital_file.model_dump()))
                extracted_files.append(digital_file.model_dump())
        
        # Cleanup
        shutil.rmtree(extract_dir)
    finally:
        temp_zip.unlink(missing_ok=True)
    
    return {"files": extracted_files, "count": len(extracted_files)}

@files_router.put("/{file_id}/replace")
async def replace_file(file_id: str, request: Request, file: UploadFile = File(...)):
    """Replace file with new version (admin only)"""
    await require_admin(request)
    
    existing = await db.files.find_one({"file_id": file_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="File not found")
    
    # Save new file
    file_ext = Path(file.filename).suffix.lower()
    new_version = existing.get("current_version", 1) + 1
    stored_filename = f"{file_id}_v{new_version}{file_ext}"
    file_path = PROTECTED_DIR / stored_filename
    
    async with aiofiles.open(file_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    file_size = len(content)
    
    # Add new version
    new_version_obj = FileVersion(
        version=new_version,
        file_url=f"/api/files/download/{file_id}",
        file_name=file.filename,
        file_size=file_size
    )
    
    await db.files.update_one(
        {"file_id": file_id},
        {
            "$set": {
                "current_version": new_version,
                "file_name": file.filename,
                "file_size": file_size,
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            "$push": {"versions": new_version_obj.model_dump()}
        }
    )
    
    return await db.files.find_one({"file_id": file_id}, {"_id": 0})

@files_router.get("/download/{file_id}")
async def download_file(file_id: str, token: Optional[str] = None, request: Request = None):
    """Download file (requires valid download token or purchase)"""
    # Get file info
    file_doc = await db.files.find_one({"file_id": file_id}, {"_id": 0})
    if not file_doc:
        raise HTTPException(status_code=404, detail="File not found")
    
    # Check access
    has_access = False
    
    # Check download token
    if token:
        access = await db.download_access.find_one({
            "download_token": token,
            "file_ids": file_id
        }, {"_id": 0})
        
        if access:
            expires_at = access.get("expires_at")
            if isinstance(expires_at, str):
                expires_at = datetime.fromisoformat(expires_at)
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            
            if expires_at > datetime.now(timezone.utc):
                if access.get("download_count", 0) < access.get("max_downloads", 5):
                    has_access = True
                    # Increment download count
                    await db.download_access.update_one(
                        {"download_token": token},
                        {"$inc": {"download_count": 1}}
                    )
    
    # Check if user is admin
    if not has_access and request:
        user = await get_current_user(request)
        if user and user.is_admin:
            has_access = True
    
    if not has_access:
        raise HTTPException(status_code=403, detail="Access denied. Purchase required.")
    
    # Find the actual file
    current_version = file_doc.get("current_version", 1)
    file_ext = Path(file_doc.get("file_name", "")).suffix.lower()
    
    # Try versioned filename first
    file_path = PROTECTED_DIR / f"{file_id}_v{current_version}{file_ext}"
    if not file_path.exists():
        # Try original filename
        file_path = PROTECTED_DIR / f"{file_id}{file_ext}"
    
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found on server")
    
    # Increment product download count
    await db.products.update_many(
        {"file_ids": file_id},
        {"$inc": {"download_count": 1}}
    )
    
    return FileResponse(
        path=file_path,
        filename=file_doc.get("file_name", f"download{file_ext}"),
        media_type="application/octet-stream"
    )

@files_router.get("")
async def list_files(request: Request, limit: int = 50, skip: int = 0):
    """List all files (admin only)"""
    await require_admin(request)
    
    total = await db.files.count_documents({})
    files = await db.files.find({}, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    
    return {"files": files, "total": total}

# ==================== MEMBERSHIPS ENDPOINTS ====================

@memberships_router.get("")
async def list_memberships():
    """List all active membership plans"""
    memberships = await db.memberships.find({"is_active": True}, {"_id": 0}).to_list(10)
    return {"memberships": memberships}

@memberships_router.get("/{membership_id}")
async def get_membership(membership_id: str):
    """Get single membership plan"""
    membership = await db.memberships.find_one({"membership_id": membership_id}, {"_id": 0})
    if not membership:
        raise HTTPException(status_code=404, detail="Membership not found")
    return membership

@memberships_router.post("")
async def create_membership(membership: MembershipCreate, request: Request):
    """Create membership plan (admin only)"""
    await require_admin(request)
    
    mem = Membership(**membership.model_dump())
    await db.memberships.insert_one(serialize_doc(mem.model_dump()))
    return mem.model_dump()

@memberships_router.put("/{membership_id}")
async def update_membership(membership_id: str, membership: MembershipCreate, request: Request):
    """Update membership plan (admin only)"""
    await require_admin(request)
    
    result = await db.memberships.update_one(
        {"membership_id": membership_id},
        {"$set": membership.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Membership not found")
    
    return await get_membership(membership_id)

@memberships_router.get("/user/status")
async def get_user_membership_status(request: Request):
    """Get current user's membership status"""
    user = await require_auth(request)
    
    active_membership = await db.user_memberships.find_one({
        "user_id": user.user_id,
        "status": "active"
    }, {"_id": 0})
    
    if not active_membership:
        return {"has_membership": False, "membership": None}
    
    # Check if expired
    end_date = active_membership.get("end_date")
    if isinstance(end_date, str):
        end_date = datetime.fromisoformat(end_date)
    if end_date.tzinfo is None:
        end_date = end_date.replace(tzinfo=timezone.utc)
    
    if end_date < datetime.now(timezone.utc):
        await db.user_memberships.update_one(
            {"user_membership_id": active_membership["user_membership_id"]},
            {"$set": {"status": "expired"}}
        )
        return {"has_membership": False, "membership": None}
    
    # Get membership details
    membership = await db.memberships.find_one(
        {"membership_id": active_membership["membership_id"]},
        {"_id": 0}
    )
    
    return {
        "has_membership": True,
        "membership": membership,
        "user_membership": active_membership
    }

# Continue in next part...
