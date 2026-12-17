import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.api.core.config import settings
from src.api.auth.router import router as auth_router
from src.api.resume.router import router as resume_router

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FE_URL.rstrip("/")],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.include_router(auth_router)
app.include_router(resume_router)


@app.get("/")
async def root():
    return {"message": "Welcome to CareerPilot API", "status": "running",}

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "careerpilot-backend",
    }

# main uvicorn
if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=9000, reload=True)