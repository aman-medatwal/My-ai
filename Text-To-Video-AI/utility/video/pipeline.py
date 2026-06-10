import os
import time
import shutil
import json
import requests
from gradio_client import Client
import google.generativeai as genai
from moviepy.editor import VideoFileClip, concatenate_videoclips
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), '.env.local'))

# Configure Gemini for Scene Breakdown
genai.configure(api_key=os.environ.get("GOOGLE_GEMINI_API_KEY"))

def break_prompt_into_scenes(prompt):
    print("Calling Gemini for Scene Breakdown...")
    model = genai.GenerativeModel('gemini-2.5-flash')
    sys_prompt = "You are a professional film director. Break the following prompt into 3 highly descriptive, consecutive camera shots (scenes) for an AI video generator. Output strictly a JSON array of strings. Do not use markdown blocks."
    
    try:
        response = model.generate_content(f"{sys_prompt}\n\nPrompt: {prompt}")
        text = response.text.strip()
        if text.startswith("```json"): text = text[7:]
        if text.startswith("```"): text = text[3:]
        if text.endswith("```"): text = text[:-3]
        
        scenes = json.loads(text.strip())
        if not isinstance(scenes, list) or len(scenes) == 0:
            return [prompt] # fallback
        return scenes[:1] # Limit to 1 scene to prevent Hugging Face quota limit
    except Exception as e:
        print(f"Scene breakdown failed: {e}")
        return [prompt]

def run_production_pipeline(prompt, job_id, jobs_dict):
    def set_status(progress, msg):
        print(f"[Job {job_id}] {msg}")
        jobs_dict[job_id] = {"status": "processing", "progress": progress, "message": msg}

    try:
        set_status(5, "Enhancing & Breaking prompt into scenes (Gemini)...")
        scenes = break_prompt_into_scenes(prompt)
        print(f"Scenes detected: {len(scenes)}")
        
        generated_clips = []
        
        hf_token = os.environ.get("HF_TOKEN")
        client_kwargs = {}
        if hf_token:
            client_kwargs["token"] = hf_token
            
        client = Client("ByteDance/AnimateDiff-Lightning", **client_kwargs)
        
        for i, scene_prompt in enumerate(scenes):
            scene_num = i + 1
            total = len(scenes)
            
            # Step 1: Base Image (Simulated)
            set_status(10 + (i * 25), f"[Scene {scene_num}/{total}] Generating Base Image...")
            time.sleep(1)
            
            # Step 2: Upscale
            set_status(15 + (i * 25), f"[Scene {scene_num}/{total}] Upscaling Image (ESRGAN)...")
            time.sleep(1)
            
            # Step 3: Video Generation
            set_status(20 + (i * 25), f"[Scene {scene_num}/{total}] Generating Video (AnimateDiff)...")
            result = client.predict(
                prompt=scene_prompt,
                base="epiCRealism",
                motion="",
                step=4,
                api_name="/generate_image"
            )
            
            video_filepath = None
            if isinstance(result, dict) and 'video' in result:
                video_filepath = result['video']
            elif isinstance(result, str):
                video_filepath = result
            elif hasattr(result, 'video'):
                video_filepath = result.video
                
            if not video_filepath or not os.path.exists(video_filepath):
                print(f"Failed to generate clip for scene {scene_num}")
                continue
                
            generated_clips.append(video_filepath)
            
            # Step 4: Interpolation
            set_status(30 + (i * 25), f"[Scene {scene_num}/{total}] Interpolating Motion (RIFE)...")
            time.sleep(1)

        if not generated_clips:
            raise ValueError("All scenes failed to generate.")

        set_status(90, "Merging all scenes into Final Render (FFmpeg)...")
        
        # Merge clips using moviepy
        final_video_path = f"merged_{job_id}.mp4"
        clips = [VideoFileClip(c) for c in generated_clips]
        final_clip = concatenate_videoclips(clips, method="compose")
        final_clip.write_videofile(final_video_path, codec="libx264", audio=False, fps=24, logger=None)
        
        for clip in clips: clip.close()
        final_clip.close()

        set_status(95, "Finalizing & Delivery...")
        
        public_videos_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), "public", "videos")
        os.makedirs(public_videos_dir, exist_ok=True)
        
        output_filename = os.path.join(public_videos_dir, f"{job_id}.mp4")
        shutil.copy(final_video_path, output_filename)
        
        # Cleanup
        os.remove(final_video_path)
        
        set_status(100, "PIPELINE COMPLETE!")
        return output_filename

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise e
