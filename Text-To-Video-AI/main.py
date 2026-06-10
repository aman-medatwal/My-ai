from fastapi import FastAPI, BackgroundTasks, HTTPException
from pydantic import BaseModel
import uvicorn
import asyncio
from utility.video.pipeline import run_production_pipeline
import os
import sys
import subprocess
import uuid

app = FastAPI(title="Gemini-Like Text-to-Video AI Service")

# Mock database to store job statuses (since we aren't using Redis in python directly)
jobs = {}

class VideoRequest(BaseModel):
    prompt: str
    job_id: str

class VideoResponse(BaseModel):
    message: str
    job_id: str

def process_video_task(job_id: str, prompt: str):
    jobs[job_id] = {"status": "processing", "progress": 10, "message": "Starting AI Service..."}
    try:
        # Step 1-10 Pipeline (Currently mapped to the free pipeline or replicate if credits exist)
        # Local LTX-Video crashes with 0xC0000005 on this PC due to no GPU
        output_path = run_production_pipeline(prompt, job_id, jobs)
        
        if output_path and os.path.exists(output_path):
            jobs[job_id] = {"status": "completed", "progress": 100, "message": "Video generated successfully", "url": f"/videos/{job_id}.mp4"}
        else:
            jobs[job_id] = {"status": "failed", "progress": 0, "message": "Pipeline failed to return output."}
    except Exception as e:
        jobs[job_id] = {"status": "failed", "progress": 0, "message": str(e)}

@app.post("/api/generate", response_model=VideoResponse)
async def generate_video(request: VideoRequest, background_tasks: BackgroundTasks):
    job_id = request.job_id
    jobs[job_id] = {"status": "queued", "progress": 0, "message": "Queued in FastAPI"}
    
    # Run the heavy AI pipeline in the background so the HTTP request doesn't timeout
    background_tasks.add_task(process_video_task, job_id, request.prompt)
    
    return {"message": "Job submitted to AI Service", "job_id": job_id}

@app.get("/api/status/{job_id}")
async def get_status(job_id: str):
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Job not found")
    return jobs[job_id]

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AI Video Service"}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
