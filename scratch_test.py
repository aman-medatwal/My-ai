from gradio_client import Client
import time

def test_space(name, func):
    print(f"Testing {name}...")
    try:
        start = time.time()
        res = func()
        print(f"✅ Success in {time.time() - start:.2f}s: {res}")
    except Exception as e:
        print(f"❌ Failed: {e}")

# 1. SDXL Lightning (Image Generation)
def test_image():
    client = Client("ByteDance/SDXL-Lightning")
    return client.predict(
        prompt="A cinematic red Ferrari racing through Tokyo streets at night",
        ckpt="4-Step",
        api_name="/generate_image"
    )

# 2. Stable Video Diffusion (Image to Video)
def test_video(image_path):
    client = Client("multimodalart/stable-video-diffusion")
    return client.predict(
        image=file(image_path),
        motion_bucket_id=127,
        fps_id=6,
        version="svd_xt",
        cond_aug=0.02,
        decoding_t=3,
        api_name="/video"
    )

test_space("SDXL-Lightning", test_image)
