import uvicorn
from fastapi import FastAPI
from app.core.config import settings
from app.auth.router import router as auth_router

app = FastAPI(
    title=settings.APP_NAME,
    debug=settings.DEBUG,
)
app.include_router(auth_router)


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