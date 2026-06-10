from gradio_client import Client
import time

try:
    print("Testing FLUX...")
    client = Client("black-forest-labs/FLUX.1-schnell")
    res = client.predict(prompt="A cinematic red Ferrari racing", seed=0, randomize_seed=True, width=1024, height=1024, num_inference_steps=4, api_name="/infer")
    print("Success:", res)
except Exception as e:
    print("FLUX Failed:", e)
    
try:
    print("\nTesting SVD...")
    client2 = Client("multimodalart/stable-video-diffusion")
    res2 = client2.predict(image=file(res[0]), motion_bucket_id=127, fps_id=6, version="svd_xt", cond_aug=0.02, decoding_t=3, api_name="/video")
    print("Success:", res2)
except Exception as e:
    print("SVD Failed:", e)
