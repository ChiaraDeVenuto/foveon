from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import train, analysis, progress

app = FastAPI(title="Foveon - Speed Reading Trainer")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(train.router)
app.include_router(analysis.router)
app.include_router(progress.router)


@app.get("/api/health")
async def health():
    return {"status": "ok", "app": "Foveon"}
