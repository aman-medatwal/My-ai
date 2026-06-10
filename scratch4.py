from gradio_client import Client, handle_file
import time

try:
    print("Generating Image with FLUX...")
    client = Client("black-forest-labs/FLUX.1-schnell")
    res = client.predict(prompt="A cinematic red Ferrari racing", seed=0, randomize_seed=True, width=1024, height=1024, num_inference_steps=4, api_name="/infer")
    img_path = res[0]
    print(f"Image generated: {img_path}")
    
    print("\nGenerating Video with SVD...")
    client2 = Client("multimodalart/stable-video-diffusion")
    res2 = client2.predict(image=handle_file(img_path), motion_bucket_id=127, fps_id=6, version="svd_xt", cond_aug=0.02, decoding_t=3, api_name="/video")
    print(f"Video generated: {res2}")
except Exception as e:
    print(f"Failed: {e}")
