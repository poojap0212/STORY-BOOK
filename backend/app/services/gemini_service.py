import google.generativeai as genai
import os
from ..models import AgeGroup

genai.configure(api_key=os.getenv("GEMINI_API_KEY", ""))

model = genai.GenerativeModel("gemma-3-27b-it")

AGE_INSTRUCTIONS = {
    AgeGroup.child: """
- Use very simple, fun language (age 4-10)
- Short sentences, lots of action and adventure
- Include talking animals, magical creatures, or fairy tale elements
- Happy, positive ending always
- Use vivid sound words (Boom! Whoosh! Zap!)
- Keep total length around 300-500 words
""",
    AgeGroup.teen: """
- Use engaging, modern language (age 11-17)
- Include relatable themes: friendship, adventure, mystery, self-discovery
- Can include mild conflict and challenges with resolution
- Use some humor and wit
- Keep total length around 500-800 words
""",
    AgeGroup.adult: """
- Use rich, sophisticated language
- Can explore complex themes: love, loss, redemption, discovery
- Build tension and atmosphere
- Include nuanced characters with depth
- Keep total length around 800-1200 words
""",
}


def generate_story(prompt: str = None, age_group: AgeGroup = AgeGroup.adult, genre: str = None, audio_bytes: bytes = None, language: str = "English") -> dict:
    genre_instruction = f"Genre: {genre}." if genre else ""
    age_instruction = AGE_INSTRUCTIONS.get(age_group, AGE_INSTRUCTIONS[AgeGroup.adult])

    system_prompt = f"""You are a world-class storyteller who crafts magical, engaging stories for every age group.

{genre_instruction}

Age Group: {age_group.value}
{age_instruction}

Language: {language}
IMPORTANT: You must write the entire story and the title in {language}.

Rules:
1. Always generate a captivating TITLE first on its own line in format: TITLE: <your title in {language}>
2. Then write the full story in {language}
3. Make it immersive, vivid, and emotionally engaging
4. Match the language complexity exactly to the age group
5. Do not include any explanations or meta-text, only the title line and the story
"""

    content_parts = [system_prompt]
    
    if audio_bytes:
        content_parts.append({
            "mime_type": "audio/webm",
            "data": audio_bytes
        })
    
    if prompt:
        content_parts.append(f"User's story idea: {prompt}")
    elif audio_bytes:
        content_parts.append("Please listen to the attached audio for the story idea and generate the story accordingly.")
    else:
        raise ValueError("Either prompt or audio_bytes must be provided.")

    response = model.generate_content(content_parts)
    raw_text = response.text.strip()

    # Parse title and content
    lines = raw_text.split("\n")
    title = "Untitled Story"
    content_lines = []
    
    title_labels = ["TITLE:", "Title:", "शीर्षक:", "शीर्षक", "विषय:"]

    for line in lines:
        stripped = line.strip()
        found_title = False
        for label in title_labels:
            if stripped.startswith(label):
                title = stripped.replace(label, "").strip()
                found_title = True
                break
        
        if not found_title:
            content_lines.append(line)

    content = "\n".join(content_lines).strip()

    return {
        "title": title,
        "content": content,
    }
