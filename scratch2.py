from gradio_client import Client
import time

try:
    print("Testing SD3...")
    client = Client("stabilityai/stable-diffusion-3.5-large")
    res = client.predict(prompt="A cinematic red Ferrari racing through Tokyo streets at night", negative_prompt="", seed=0, randomize_seed=True, width=1024, height=1024, guidance_scale=4.5, num_inference_steps=40, api_name="/infer")
    print("Success:", res)
except Exception as e:
    print("SD3 Failed:", e)
