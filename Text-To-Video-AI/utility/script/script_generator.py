import json
import re
from utility.config import get_config


def clean_markdown(text):
    """Remove markdown formatting from text to prevent TTS issues."""
    # Remove bold formatting (**text**)
    text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)
    
    # Remove italic formatting (*text* or _text_)
    text = re.sub(r'\*(.*?)\*', r'\1', text)
    text = re.sub(r'_(.*?)_', r'\1', text)
    
    # Remove code formatting (`text` or ```text```)
    text = re.sub(r'`(.*?)`', r'\1', text)
    text = re.sub(r'```.*?```', '', text, flags=re.DOTALL)
    
    # Remove headers (# text)
    text = re.sub(r'^#+\s+', '', text, flags=re.MULTILINE)
    
    # Remove links [text](url) -> text
    text = re.sub(r'\[(.*?)\]\(.*?\)', r'\1', text)
    
    # Clean up extra whitespace
    text = re.sub(r'\s+', ' ', text)
    
    return text.strip()


def generate_script(topic):
    config = get_config()
    client = config.get_llm_client()
    model = config.get_llm_model()
    provider = config.get_llm_provider()
    
    prompt = (
        """You are a seasoned content writer for a YouTube Shorts channel, specializing in facts videos. 
        Your facts shorts are concise, each lasting less than 50 seconds (approximately 140 words). 
        They are incredibly engaging and original. When a user requests a specific type of facts short, you will create it.

        For instance, if the user asks for:
        Weird facts
        You would produce content like this:

        Weird facts you don't know: BANANAS ARE BERRIES BUT STRAWBERRIES ARENT. A SINGLE CLOUD CAN WEIGH OVER A MILLION POUNDS. OCTOPUSES HAVE THREE HEARTS AND BLUE BLOOD.

        You are now tasked with creating the best short script based on the user's requested type of 'facts'.

        Keep it brief, highly interesting, and unique. Put everything in a single continuous paragraph without bullet points or line breaks.

        Strictly output the script in a JSON format like below, and only provide a parsable JSON object with the key 'script'.

        # Output
        {"script": "Here is the script in one line ..."}
        """
    )
    
    if provider == 'gemini':
        content = _call_gemini(client, topic, prompt)
    else:
        content = _call_openai_groq(client, model, topic, prompt)
    
    try:
        text = content
        for prefix in ['content:', 'content =', 'content: ', 'content=']:
            if text.startswith(prefix):
                text = text[len(prefix):].strip()
                break
        
        # Try to find complete JSON object or array
        json_start = text.find('{')
        json_end = text.rfind('}')
        
        if json_start == -1 or json_end == -1:
            raise ValueError("No valid JSON found in response")
        
        script_text = text[json_start:json_end+1]
        
        # JAD SE KHATAM KIYA ERROR: Bad control characters aur newlines ko yahan clean kiya
        script_text = re.sub(r'\n', ' ', script_text)
        script_text = re.sub(r'\r', ' ', script_text)
        script_text = re.sub(r'\t', ' ', script_text)
        
        script = json.loads(script_text, strict=False)["script"]
        script = clean_markdown(script)
        return script
    except Exception as e:
        print(f"Error parsing JSON: {e}")
        # BACKUP PLAN: Agar fir bhi JSON fail ho toh poora text hi return kar do taaki video rukey nahi
        try:
            return clean_markdown(text)
        except:
            raise e


def _call_openai_groq(client, model, topic, prompt):
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": prompt},
            {"role": "user", "content": topic}
        ]
    )
    return response.choices[0].message.content


def _call_gemini(client, topic, prompt):
    response = client.generate_content(
        contents=[
            {"role": "user", "parts": [{"text": f"{prompt}\n\nTopic: {topic}"}]}
        ],
        generation_config={
            {"temperature": 0.7,
            "top_p": 0.8,
            "max_output_tokens": 8192}
        }
    )
    text = response.text
    
    if text.startswith('```json'):
        text = text[7:]
    if text.startswith('```'):
        text = text[3:]
    if text.endswith('```'):
        text = text[:-3]
    
    return text.strip()