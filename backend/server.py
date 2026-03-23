from fastapi import FastAPI, APIRouter, HTTPException, Depends, File, UploadFile, Query, Header, Response
from fastapi.security import HTTPBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import requests
import base64
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Storage configuration
STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
APP_NAME = "ai-character-agent"
storage_key = None

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'ai-character-agent-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24 * 7

app = FastAPI(title="AI Character Agent API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class CharacterCreate(BaseModel):
    name: str
    description: Optional[str] = None
    reference_images: List[str] = []
    tags: List[str] = []

class CharacterUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    reference_images: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    is_archived: Optional[bool] = None

class CharacterResponse(BaseModel):
    character_id: str
    user_id: str
    name: str
    description: Optional[str] = None
    reference_images: List[str] = []
    tags: List[str] = []
    is_archived: bool = False
    created_at: str
    updated_at: str

class ImageGenerationRequest(BaseModel):
    prompt: str
    model: str = "gpt-image-1"
    provider: str = "openai"
    character_id: Optional[str] = None
    reference_image: Optional[str] = None
    use_own_key: bool = False

class VideoGenerationRequest(BaseModel):
    prompt: str
    model: str = "sora-2"
    provider: str = "openai"
    character_id: Optional[str] = None
    reference_image: Optional[str] = None
    reference_video: Optional[str] = None
    duration: int = 4
    size: str = "1280x720"
    use_own_key: bool = False

class TextGenerationRequest(BaseModel):
    prompt: str
    model: str = "gpt-5.2"
    provider: str = "openai"
    system_message: Optional[str] = "You are a helpful AI assistant."

class GenerationResponse(BaseModel):
    generation_id: str
    type: str
    status: str
    result_url: Optional[str] = None
    result_base64: Optional[str] = None
    prompt: str
    model: str
    provider: str
    created_at: str

class APIKeyUpdate(BaseModel):
    openai_key: Optional[str] = None
    anthropic_key: Optional[str] = None
    gemini_key: Optional[str] = None
    seedance_key: Optional[str] = None

class UserSettings(BaseModel):
    theme: str = "dark"
    default_image_model: str = "gpt-image-1"
    default_video_model: str = "sora-2"
    default_text_model: str = "gpt-5.2"

# ==================== STORAGE HELPERS ====================

def init_storage():
    global storage_key
    if storage_key:
        return storage_key
    emergent_key = os.environ.get("EMERGENT_LLM_KEY")
    if not emergent_key:
        logger.warning("EMERGENT_LLM_KEY not set, storage will not work")
        return None
    try:
        resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": emergent_key}, timeout=30)
        resp.raise_for_status()
        storage_key = resp.json()["storage_key"]
        logger.info("Storage initialized successfully")
        return storage_key
    except Exception as e:
        logger.error(f"Storage init failed: {e}")
        return None

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not available")
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str) -> tuple:
    key = init_storage()
    if not key:
        raise HTTPException(status_code=500, detail="Storage not available")
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_jwt_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS),
        "iat": datetime.now(timezone.utc)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(
    authorization: str = Header(None),
    auth: str = Query(None)
) -> dict:
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
    elif auth:
        token = auth
    
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_user_api_key(user_id: str, provider: str, use_own_key: bool = False) -> str:
    """Get API key - user's own key if use_own_key is True, otherwise platform key"""
    if use_own_key:
        settings = await db.user_settings.find_one({"user_id": user_id}, {"_id": 0})
        if settings:
            key_map = {
                "openai": settings.get("openai_key"),
                "anthropic": settings.get("anthropic_key"),
                "gemini": settings.get("gemini_key"),
                "seedance": settings.get("seedance_key")
            }
            if key_map.get(provider):
                return key_map[provider]
        # If user wants to use own key but doesn't have one, raise error
        raise HTTPException(status_code=400, detail=f"No {provider} API key configured. Please add it in Settings.")
    
    # Use platform key
    return os.environ.get("EMERGENT_LLM_KEY")

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    
    user_doc = {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password_hash": hash_password(user_data.password),
        "picture": None,
        "created_at": now,
        "updated_at": now
    }
    await db.users.insert_one(user_doc)
    
    # Initialize default settings
    await db.user_settings.insert_one({
        "user_id": user_id,
        "theme": "dark",
        "default_image_model": "gpt-image-1",
        "default_video_model": "sora-2",
        "default_text_model": "gpt-5.2",
        "created_at": now
    })
    
    token = create_jwt_token(user_id, user_data.email)
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            user_id=user_id,
            email=user_data.email,
            name=user_data.name,
            picture=None,
            created_at=now
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt_token(user["user_id"], user["email"])
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            user_id=user["user_id"],
            email=user["email"],
            name=user["name"],
            picture=user.get("picture"),
            created_at=user["created_at"]
        )
    )

@api_router.post("/auth/google/callback")
async def google_callback(session_id: str = Query(...)):
    """Exchange Google OAuth session_id for user data and JWT token"""
    try:
        resp = requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id},
            timeout=30
        )
        resp.raise_for_status()
        google_data = resp.json()
    except Exception as e:
        logger.error(f"Google auth failed: {e}")
        raise HTTPException(status_code=401, detail="Google authentication failed")
    
    email = google_data.get("email")
    if not email:
        raise HTTPException(status_code=401, detail="No email from Google")
    
    now = datetime.now(timezone.utc).isoformat()
    user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if user:
        # Update existing user
        await db.users.update_one(
            {"email": email},
            {"$set": {
                "name": google_data.get("name", user.get("name")),
                "picture": google_data.get("picture"),
                "updated_at": now
            }}
        )
        user = await db.users.find_one({"email": email}, {"_id": 0})
    else:
        # Create new user
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        user = {
            "user_id": user_id,
            "email": email,
            "name": google_data.get("name", "User"),
            "picture": google_data.get("picture"),
            "password_hash": None,
            "created_at": now,
            "updated_at": now
        }
        await db.users.insert_one(user)
        
        # Initialize default settings
        await db.user_settings.insert_one({
            "user_id": user_id,
            "theme": "dark",
            "default_image_model": "gpt-image-1",
            "default_video_model": "sora-2",
            "default_text_model": "gpt-5.2",
            "created_at": now
        })
    
    token = create_jwt_token(user["user_id"], email)
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            user_id=user["user_id"],
            email=user["email"],
            name=user["name"],
            picture=user.get("picture"),
            created_at=user["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        user_id=current_user["user_id"],
        email=current_user["email"],
        name=current_user["name"],
        picture=current_user.get("picture"),
        created_at=current_user["created_at"]
    )

# ==================== CHARACTER ROUTES ====================

@api_router.post("/characters", response_model=CharacterResponse)
async def create_character(data: CharacterCreate, current_user: dict = Depends(get_current_user)):
    character_id = f"char_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    
    character = {
        "character_id": character_id,
        "user_id": current_user["user_id"],
        "name": data.name,
        "description": data.description,
        "reference_images": data.reference_images,
        "tags": data.tags,
        "is_archived": False,
        "created_at": now,
        "updated_at": now
    }
    await db.characters.insert_one(character)
    
    return CharacterResponse(**{k: v for k, v in character.items() if k != "_id"})

@api_router.get("/characters", response_model=List[CharacterResponse])
async def list_characters(
    archived: bool = False,
    current_user: dict = Depends(get_current_user)
):
    query = {"user_id": current_user["user_id"], "is_archived": archived}
    characters = await db.characters.find(query, {"_id": 0}).to_list(100)
    return [CharacterResponse(**c) for c in characters]

@api_router.get("/characters/{character_id}", response_model=CharacterResponse)
async def get_character(character_id: str, current_user: dict = Depends(get_current_user)):
    character = await db.characters.find_one(
        {"character_id": character_id, "user_id": current_user["user_id"]},
        {"_id": 0}
    )
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    return CharacterResponse(**character)

@api_router.patch("/characters/{character_id}", response_model=CharacterResponse)
async def update_character(
    character_id: str,
    data: CharacterUpdate,
    current_user: dict = Depends(get_current_user)
):
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.characters.update_one(
        {"character_id": character_id, "user_id": current_user["user_id"]},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Character not found")
    
    character = await db.characters.find_one(
        {"character_id": character_id},
        {"_id": 0}
    )
    return CharacterResponse(**character)

@api_router.delete("/characters/{character_id}")
async def delete_character(character_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.characters.delete_one(
        {"character_id": character_id, "user_id": current_user["user_id"]}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Character not found")
    return {"message": "Character deleted"}

# ==================== GENERATION ROUTES ====================

@api_router.post("/generate/image", response_model=GenerationResponse)
async def generate_image(data: ImageGenerationRequest, current_user: dict = Depends(get_current_user)):
    generation_id = f"gen_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    
    api_key = await get_user_api_key(current_user["user_id"], data.provider, data.use_own_key)
    if not api_key:
        raise HTTPException(status_code=400, detail="No API key available")
    
    generation_doc = {
        "generation_id": generation_id,
        "user_id": current_user["user_id"],
        "type": "image",
        "status": "processing",
        "prompt": data.prompt,
        "model": data.model,
        "provider": data.provider,
        "character_id": data.character_id,
        "result_url": None,
        "result_base64": None,
        "created_at": now
    }
    await db.generations.insert_one(generation_doc)
    
    try:
        if data.provider == "openai" or data.model == "gpt-image-1":
            from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration
            image_gen = OpenAIImageGeneration(api_key=api_key)
            images = await image_gen.generate_images(
                prompt=data.prompt,
                model=data.model,
                number_of_images=1
            )
            if images and len(images) > 0:
                image_base64 = base64.b64encode(images[0]).decode('utf-8')
                
                # Save to storage
                path = f"{APP_NAME}/images/{current_user['user_id']}/{generation_id}.png"
                put_object(path, images[0], "image/png")
                
                await db.generations.update_one(
                    {"generation_id": generation_id},
                    {"$set": {"status": "completed", "result_url": path, "result_base64": image_base64}}
                )
                
                return GenerationResponse(
                    generation_id=generation_id,
                    type="image",
                    status="completed",
                    result_url=path,
                    result_base64=image_base64,
                    prompt=data.prompt,
                    model=data.model,
                    provider=data.provider,
                    created_at=now
                )
        
        elif data.provider == "gemini" or data.model == "gemini-3-pro-image-preview":
            from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
            
            chat = LlmChat(api_key=api_key, session_id=generation_id, system_message="You are an image generation assistant")
            chat.with_model("gemini", "gemini-3-pro-image-preview").with_params(modalities=["image", "text"])
            
            if data.reference_image:
                msg = UserMessage(text=data.prompt, file_contents=[ImageContent(data.reference_image)])
            else:
                msg = UserMessage(text=data.prompt)
            
            text, images = await chat.send_message_multimodal_response(msg)
            
            if images and len(images) > 0:
                image_bytes = base64.b64decode(images[0]['data'])
                image_base64 = images[0]['data']
                
                path = f"{APP_NAME}/images/{current_user['user_id']}/{generation_id}.png"
                put_object(path, image_bytes, "image/png")
                
                await db.generations.update_one(
                    {"generation_id": generation_id},
                    {"$set": {"status": "completed", "result_url": path, "result_base64": image_base64}}
                )
                
                return GenerationResponse(
                    generation_id=generation_id,
                    type="image",
                    status="completed",
                    result_url=path,
                    result_base64=image_base64,
                    prompt=data.prompt,
                    model=data.model,
                    provider=data.provider,
                    created_at=now
                )
        
        raise HTTPException(status_code=400, detail="Image generation failed")
        
    except Exception as e:
        logger.error(f"Image generation error: {e}")
        await db.generations.update_one(
            {"generation_id": generation_id},
            {"$set": {"status": "failed", "error": str(e)}}
        )
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@api_router.post("/generate/video", response_model=GenerationResponse)
async def generate_video(data: VideoGenerationRequest, current_user: dict = Depends(get_current_user)):
    generation_id = f"gen_{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    
    api_key = await get_user_api_key(current_user["user_id"], data.provider, data.use_own_key)
    if not api_key:
        raise HTTPException(status_code=400, detail="No API key available")
    
    generation_doc = {
        "generation_id": generation_id,
        "user_id": current_user["user_id"],
        "type": "video",
        "status": "processing",
        "prompt": data.prompt,
        "model": data.model,
        "provider": data.provider,
        "character_id": data.character_id,
        "result_url": None,
        "created_at": now
    }
    await db.generations.insert_one(generation_doc)
    
    try:
        if data.provider == "openai" or data.model in ["sora-2", "sora-2-pro"]:
            from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration
            
            video_gen = OpenAIVideoGeneration(api_key=api_key)
            video_bytes = video_gen.text_to_video(
                prompt=data.prompt,
                model=data.model,
                size=data.size,
                duration=data.duration,
                max_wait_time=600
            )
            
            if video_bytes:
                path = f"{APP_NAME}/videos/{current_user['user_id']}/{generation_id}.mp4"
                put_object(path, video_bytes, "video/mp4")
                
                await db.generations.update_one(
                    {"generation_id": generation_id},
                    {"$set": {"status": "completed", "result_url": path}}
                )
                
                return GenerationResponse(
                    generation_id=generation_id,
                    type="video",
                    status="completed",
                    result_url=path,
                    prompt=data.prompt,
                    model=data.model,
                    provider=data.provider,
                    created_at=now
                )
        
        elif data.provider == "seedance" or data.model == "seedance-2.0":
            # Seedance 2.0 integration via APIYI
            seedance_key = await get_user_api_key(current_user["user_id"], "seedance")
            if not seedance_key:
                raise HTTPException(status_code=400, detail="Seedance API key required")
            
            # Note: This is a placeholder - actual Seedance API integration would go here
            # For now, we'll mark it as pending since Seedance requires separate API access
            await db.generations.update_one(
                {"generation_id": generation_id},
                {"$set": {"status": "pending", "message": "Seedance 2.0 requires separate API key configuration"}}
            )
            
            return GenerationResponse(
                generation_id=generation_id,
                type="video",
                status="pending",
                prompt=data.prompt,
                model=data.model,
                provider=data.provider,
                created_at=now
            )
        
        raise HTTPException(status_code=400, detail="Video generation failed")
        
    except Exception as e:
        logger.error(f"Video generation error: {e}")
        await db.generations.update_one(
            {"generation_id": generation_id},
            {"$set": {"status": "failed", "error": str(e)}}
        )
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@api_router.post("/generate/text")
async def generate_text(data: TextGenerationRequest, current_user: dict = Depends(get_current_user)):
    api_key = await get_user_api_key(current_user["user_id"], data.provider)
    if not api_key:
        raise HTTPException(status_code=400, detail="No API key available")
    
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        
        session_id = f"text_{uuid.uuid4().hex[:8]}"
        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=data.system_message
        )
        
        model_map = {
            "openai": {"gpt-5.2": "gpt-5.2", "gpt-4o": "gpt-4o"},
            "anthropic": {"claude-sonnet-4.5": "claude-sonnet-4-5-20250929"},
            "gemini": {"gemini-3-flash": "gemini-3-flash-preview"}
        }
        
        provider_model = model_map.get(data.provider, {}).get(data.model)
        if provider_model:
            chat.with_model(data.provider, provider_model)
        
        response = await chat.send_message(UserMessage(text=data.prompt))
        
        return {"text": response, "model": data.model, "provider": data.provider}
        
    except Exception as e:
        logger.error(f"Text generation error: {e}")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

# ==================== LIBRARY ROUTES ====================

@api_router.get("/library", response_model=List[GenerationResponse])
async def get_library(
    type: Optional[str] = None,
    status: str = "completed",
    limit: int = 50,
    current_user: dict = Depends(get_current_user)
):
    query = {"user_id": current_user["user_id"], "status": status}
    if type:
        query["type"] = type
    
    generations = await db.generations.find(query, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return [GenerationResponse(**g) for g in generations]

@api_router.get("/library/{generation_id}", response_model=GenerationResponse)
async def get_generation(generation_id: str, current_user: dict = Depends(get_current_user)):
    generation = await db.generations.find_one(
        {"generation_id": generation_id, "user_id": current_user["user_id"]},
        {"_id": 0}
    )
    if not generation:
        raise HTTPException(status_code=404, detail="Generation not found")
    return GenerationResponse(**generation)

@api_router.delete("/library/{generation_id}")
async def delete_generation(generation_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.generations.delete_one(
        {"generation_id": generation_id, "user_id": current_user["user_id"]}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Generation not found")
    return {"message": "Generation deleted"}

# ==================== SETTINGS ROUTES ====================

@api_router.get("/settings")
async def get_settings(current_user: dict = Depends(get_current_user)):
    settings = await db.user_settings.find_one(
        {"user_id": current_user["user_id"]},
        {"_id": 0, "openai_key": 0, "anthropic_key": 0, "gemini_key": 0, "seedance_key": 0}
    )
    if not settings:
        settings = {
            "user_id": current_user["user_id"],
            "theme": "dark",
            "default_image_model": "gpt-image-1",
            "default_video_model": "sora-2",
            "default_text_model": "gpt-5.2"
        }
    
    # Check which keys are configured
    full_settings = await db.user_settings.find_one({"user_id": current_user["user_id"]}, {"_id": 0})
    settings["has_openai_key"] = bool(full_settings and full_settings.get("openai_key"))
    settings["has_anthropic_key"] = bool(full_settings and full_settings.get("anthropic_key"))
    settings["has_gemini_key"] = bool(full_settings and full_settings.get("gemini_key"))
    settings["has_seedance_key"] = bool(full_settings and full_settings.get("seedance_key"))
    
    return settings

@api_router.patch("/settings")
async def update_settings(data: dict, current_user: dict = Depends(get_current_user)):
    allowed_fields = ["theme", "default_image_model", "default_video_model", "default_text_model"]
    update_data = {k: v for k, v in data.items() if k in allowed_fields}
    
    if update_data:
        await db.user_settings.update_one(
            {"user_id": current_user["user_id"]},
            {"$set": update_data},
            upsert=True
        )
    
    return await get_settings(current_user)

@api_router.post("/settings/api-keys")
async def update_api_keys(data: APIKeyUpdate, current_user: dict = Depends(get_current_user)):
    update_data = {}
    if data.openai_key is not None:
        update_data["openai_key"] = data.openai_key if data.openai_key else None
    if data.anthropic_key is not None:
        update_data["anthropic_key"] = data.anthropic_key if data.anthropic_key else None
    if data.gemini_key is not None:
        update_data["gemini_key"] = data.gemini_key if data.gemini_key else None
    if data.seedance_key is not None:
        update_data["seedance_key"] = data.seedance_key if data.seedance_key else None
    
    if update_data:
        await db.user_settings.update_one(
            {"user_id": current_user["user_id"]},
            {"$set": update_data},
            upsert=True
        )
    
    return {"message": "API keys updated"}

# ==================== FILE ROUTES ====================

@api_router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    ext = file.filename.split(".")[-1] if "." in file.filename else "bin"
    file_id = f"file_{uuid.uuid4().hex[:12]}"
    path = f"{APP_NAME}/uploads/{current_user['user_id']}/{file_id}.{ext}"
    
    data = await file.read()
    content_type = file.content_type or "application/octet-stream"
    
    result = put_object(path, data, content_type)
    
    file_doc = {
        "file_id": file_id,
        "user_id": current_user["user_id"],
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": content_type,
        "size": result["size"],
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.files.insert_one(file_doc)
    
    return {
        "file_id": file_id,
        "path": result["path"],
        "size": result["size"],
        "content_type": content_type
    }

@api_router.get("/files/{path:path}")
async def download_file(
    path: str,
    authorization: str = Header(None),
    auth: str = Query(None)
):
    # Verify auth
    await get_current_user(authorization, auth)
    
    record = await db.files.find_one({"storage_path": path, "is_deleted": False}, {"_id": 0})
    if not record:
        # Try generations
        record = await db.generations.find_one({"result_url": path}, {"_id": 0})
    
    data, content_type = get_object(path)
    return Response(content=data, media_type=content_type)

# ==================== STATS ROUTES ====================

@api_router.get("/stats")
async def get_stats(current_user: dict = Depends(get_current_user)):
    user_id = current_user["user_id"]
    
    total_images = await db.generations.count_documents({"user_id": user_id, "type": "image", "status": "completed"})
    total_videos = await db.generations.count_documents({"user_id": user_id, "type": "video", "status": "completed"})
    total_characters = await db.characters.count_documents({"user_id": user_id, "is_archived": False})
    
    recent = await db.generations.find(
        {"user_id": user_id, "status": "completed"},
        {"_id": 0}
    ).sort("created_at", -1).to_list(5)
    
    return {
        "total_images": total_images,
        "total_videos": total_videos,
        "total_characters": total_characters,
        "recent_generations": recent
    }

# ==================== HEALTH CHECK ====================

@api_router.get("/")
async def root():
    return {"message": "AI Character Agent API", "status": "ok"}

@api_router.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    try:
        init_storage()
    except Exception as e:
        logger.error(f"Storage init failed on startup: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
