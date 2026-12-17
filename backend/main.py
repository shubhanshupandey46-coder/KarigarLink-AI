import os
import json
import base64

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from google import genai

from pricing import router as pricing_router
from matching import router as matching_router
from cluster import router as cluster_router
from catalog import router as catalog_router
from database import initialize_database


# --------------------------------------------------
# ENVIRONMENT AND GEMINI
# --------------------------------------------------

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY environment variable is missing. "
        "Set it in backend/.env for local development or in your "
        "hosting provider's environment settings for deployment."
    )

client = genai.Client(api_key=GEMINI_API_KEY)


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="KarigarLink AI",
    description="From Craft to Contract.",
    version="0.5.0",
)

app.include_router(pricing_router)
app.include_router(matching_router)
app.include_router(cluster_router)
app.include_router(catalog_router)


@app.on_event("startup")
def initialize_catalog():
    initialize_database()


# --------------------------------------------------
# CORS
# --------------------------------------------------

# Keep local development origins and add the deployed frontend origin.
# On Render, set FRONTEND_ORIGIN to the exact public frontend URL,
# for example: https://karigarlink-ai.onrender.com
frontend_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_ORIGIN", "").split(",")
    if origin.strip()
]

allowed_origins = list(dict.fromkeys([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    *frontend_origins,
]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "status": "online",
        "service": "KarigarLink AI",
        "version": "0.5.0",
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "features": [
            "AI Product Catalog",
            "Voice Transcription",
            "Fair Pricing",
            "Buyer RFQ Matching",
            "Cluster Fulfilment",
            "Persistent Artisan Catalog",
        ],
    }


# --------------------------------------------------
# VOICE TRANSCRIPTION
# --------------------------------------------------

async def transcribe_audio(audio: UploadFile) -> str:
    audio_bytes = await audio.read()

    if not audio_bytes:
        return ""

    mime_type = audio.content_type or "audio/webm"
    mime_type = mime_type.split(";")[0].strip()

    audio_b64 = base64.b64encode(
        audio_bytes
    ).decode("utf-8")

    try:
        interaction = client.interactions.create(
            model="gemini-3.5-transcribe",
            input=[
                {
                    "type": "text",
                    "text": (
                        "Transcribe the speaker's words accurately. "
                        "Preserve the original language and meaning. "
                        "The speaker may use Hindi, English, Hinglish "
                        "or another Indian language. "
                        "Do not invent information. "
                        "Return only the transcription."
                    ),
                },
                {
                    "type": "audio",
                    "data": audio_b64,
                    "mime_type": mime_type,
                },
            ],
        )

        return (
            interaction.output_text or ""
        ).strip()

    except Exception as error:
        print(
            "TRANSCRIPTION ERROR:",
            repr(error),
        )

        raise HTTPException(
            status_code=502,
            detail=(
                "Voice transcription failed. "
                "Please try recording again."
            ),
        )


# --------------------------------------------------
# AI PRODUCT ANALYSIS
# --------------------------------------------------

@app.post("/api/analyze-product")
async def analyze_product(
    image: UploadFile = File(...),
    voice_text: str = Form(""),
    audio: UploadFile | None = File(None),
):
    try:
        image_bytes = await image.read()

        if not image_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded image is empty.",
            )

        image_mime_type = (
            image.content_type or "image/jpeg"
        ).split(";")[0].strip()

        image_b64 = base64.b64encode(
            image_bytes
        ).decode("utf-8")

        # Use supplied text unless audio is provided.
        transcript = voice_text.strip()

        if audio is not None:
            print(
                "Voice recording received. Transcribing..."
            )

            transcript = await transcribe_audio(
                audio
            )

            print(
                "TRANSCRIPT:",
                transcript,
            )

        if not transcript:
            transcript = (
                "No voice description was provided."
            )

        # ------------------------------------------
        # AI CATALOG PROMPT
        # ------------------------------------------

        prompt = f"""
You are KarigarLink AI, an AI business assistant
for Indian artisans and craft producers.

You are given:

1. A photograph of an artisan's product.
2. The artisan's spoken description,
   converted into text.

ARTISAN'S DESCRIPTION:

{transcript}

Your task is to generate a structured B2B
product catalog record.

IMPORTANT EVIDENCE RULES:

- Separate clearly visible details from
  uncertain or inferred information.

- Never claim a specific traditional craft
  name unless supported by the photograph
  or artisan description.

- Never claim a specific material unless
  stated by the artisan or clearly visible.

- Never invent dimensions, weight,
  certifications, food safety, production
  time, production capacity, MOQ or prices.

- Do not infer geographic origin from
  appearance alone.

- If information is uncertain, include
  it in missing_information.

- Use professional but simple B2B language.

- Avoid exaggerated marketing claims.

- Target buyers must be plausible business
  categories, not claims of actual demand.

PRODUCT NAME:

Create a concise name based on the image
and artisan description.

CATEGORY:

Select a useful broad category, such as
Home Decor, Tableware, Fashion & Accessories,
Gifts & Lifestyle, Furniture, Textiles,
Art & Collectibles or Utility Products.

CRAFT TYPE:

Use a specific craft name only when supported.
Otherwise use a cautious description.

DESCRIPTION:

Write 2-4 sentences suitable for a B2B catalog.

KEY FEATURES:

List only supported product characteristics.

PRODUCTION TIME:

Include a time estimate only if the artisan
explicitly provided it.

Otherwise return "Not provided".

TARGET BUYERS:

Suggest plausible B2B buyer categories.

MISSING INFORMATION:

List important details that the artisan
must confirm before publishing.

Return ONLY valid JSON matching
the required structure.
"""

        # ------------------------------------------
        # STRUCTURED RESPONSE SCHEMA
        # ------------------------------------------

        schema = {
            "type": "object",
            "properties": {
                "product_name": {
                    "type": "string"
                },
                "category": {
                    "type": "string"
                },
                "craft_type": {
                    "type": "string"
                },
                "materials": {
                    "type": "array",
                    "items": {
                        "type": "string"
                    },
                },
                "description": {
                    "type": "string"
                },
                "key_features": {
                    "type": "array",
                    "items": {
                        "type": "string"
                    },
                },
                "estimated_production_time": {
                    "type": "string"
                },
                "target_buyers": {
                    "type": "array",
                    "items": {
                        "type": "string"
                    },
                },
                "missing_information": {
                    "type": "array",
                    "items": {
                        "type": "string"
                    },
                },
            },
            "required": [
                "product_name",
                "category",
                "craft_type",
                "materials",
                "description",
                "key_features",
                "estimated_production_time",
                "target_buyers",
                "missing_information",
            ],
        }

        # ------------------------------------------
        # GEMINI IMAGE ANALYSIS
        # ------------------------------------------

        interaction = client.interactions.create(
            model="gemini-3.5-flash-lite",
            input=[
                {
                    "type": "text",
                    "text": prompt,
                },
                {
                    "type": "image",
                    "data": image_b64,
                    "mime_type": image_mime_type,
                },
            ],
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": schema,
            },
        )

        result = json.loads(
            interaction.output_text
        )

        return {
            "status": "success",
            "transcript": transcript,
            "data": result,
        }

    except HTTPException:
        raise

    except json.JSONDecodeError as error:
        print(
            "JSON ERROR:",
            repr(error),
        )

        raise HTTPException(
            status_code=502,
            detail=(
                "AI returned an invalid product "
                "structure. Please retry."
            ),
        )

    except Exception as error:
        print(
            "AI ANALYSIS ERROR:",
            repr(error),
        )

        error_message = str(error)

        if (
            "503" in error_message
            or "service_unavailable" in error_message.lower()
        ):
            raise HTTPException(
                status_code=503,
                detail=(
                    "Gemini is temporarily overloaded. "
                    "Please try again shortly."
                ),
            )

        raise HTTPException(
            status_code=502,
            detail=(
                "AI product analysis failed. "
                "Please try again."
            ),
        ) 