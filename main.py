from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import requests

app = FastAPI()

# ================= CORS =================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================= MEMORY =================
chat_history = []
resume_data = ""
job_description = ""

# ================= SET RESUME =================
@app.post("/set-resume")
async def set_resume(req: Request):
    global resume_data
    data = await req.json()
    resume_data = data.get("resume", "")
    return {"status": "resume updated"}

# ================= SET JOB =================
@app.post("/set-job")
async def set_job(req: Request):
    global job_description
    data = await req.json()
    job_description = data.get("job", "")
    return {"status": "job updated"}

# ================= ROOT =================
@app.get("/")
def home():
    return {"message": "🚀 Backend running"}

# ================= ASK =================
@app.post("/ask")
async def ask(req: Request):
    global chat_history

    data = await req.json()
    question = data.get("text", "")

    q_lower = question.lower()

    # ===== MODE DETECTION =====
    if any(x in q_lower for x in ["code", "function", "algorithm"]):
        mode = "coding"
    elif any(x in q_lower for x in ["company", "why do you want"]):
        mode = "company"
    elif any(x in q_lower for x in ["yourself", "strength", "weakness"]):
        mode = "hr"
    else:
        mode = "general"

    history_text = "\n".join(chat_history[-4:])

    prompt = f"""
You are an expert AI interview assistant.

Resume:
{resume_data}

Job:
{job_description}

Conversation:
{history_text}

Mode: {mode}

Rules:
- No generic phrases
- 4–6 lines max
- Be natural and confident
- HR → first person
- Coding → code + explanation
- Company → align with job
- General → simple + example

Question: {question}

Answer:
"""

    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "llama3",
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.7,
                    "num_predict": 200
                }
            }
        )

        result = response.json()
        answer = result.get("response", "").strip()
        answer = " ".join(answer.split())

        chat_history.append(f"User: {question}")
        chat_history.append(f"AI: {answer}")

        return {"answer": answer}

    except Exception as e:
        return {"answer": f"❌ Error: {str(e)}"}