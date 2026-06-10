import argparse
from utility.video.pipeline import run_production_pipeline
import sys

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate a High Quality Cinematic Video from a prompt.")
    parser.add_argument("topic", type=str, help="The topic or prompt for the video")

    args = parser.parse_args()
    prompt = args.topic
    
    if not prompt:
        print("Please provide a prompt!")
        sys.exit(1)

    print(f"Executing Multi-Step Production Pipeline for: {prompt}")
    
    output_file = run_production_pipeline(prompt)
    
    if output_file:
        print(f"Successfully generated video: {output_file}")
        sys.exit(0)
    else:
        print("Failed to generate cinematic video.")
        sys.exit(1)
