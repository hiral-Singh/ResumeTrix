from typing import List

import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer


MODEL_NAME = "all-MiniLM-L6-v2"
CHUNK_SIZE_WORDS = 300

app = FastAPI(title="ResumeTrik Semantic Similarity Service")
model = SentenceTransformer(MODEL_NAME)


class SimilarityRequest(BaseModel):
    resumeText: str = Field(..., min_length=1)
    jobDescription: str = Field(..., min_length=1)


class SimilarityResponse(BaseModel):
    score: int
    rawScore: float
    method: str
    model: str


@app.get("/health")
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "model": MODEL_NAME,
    }


@app.post("/similarity", response_model=SimilarityResponse)
def calculate_similarity(payload: SimilarityRequest) -> SimilarityResponse:
    resume_text = payload.resumeText.strip()
    job_description = payload.jobDescription.strip()

    if not resume_text:
        raise HTTPException(status_code=400, detail="resumeText is required.")

    if not job_description:
        raise HTTPException(status_code=400, detail="jobDescription is required.")

    resume_embedding = embed_document(resume_text)
    job_description_embedding = embed_document(job_description)
    raw_score = cosine_similarity(resume_embedding, job_description_embedding)
    bounded_raw_score = max(0.0, min(1.0, raw_score))

    return SimilarityResponse(
        score=round(bounded_raw_score * 100),
        rawScore=bounded_raw_score,
        method="Sentence Transformer cosine similarity",
        model=MODEL_NAME,
    )


def chunk_text(text: str) -> List[str]:
    words = text.split()

    if not words:
        return []

    return [
        " ".join(words[index : index + CHUNK_SIZE_WORDS])
        for index in range(0, len(words), CHUNK_SIZE_WORDS)
    ]


def embed_document(text: str) -> np.ndarray:
    chunks = chunk_text(text)

    if not chunks:
        raise HTTPException(status_code=400, detail="Text must contain words.")

    chunk_embeddings = model.encode(chunks, convert_to_numpy=True)
    return np.mean(chunk_embeddings, axis=0)


def cosine_similarity(first_embedding: np.ndarray, second_embedding: np.ndarray) -> float:
    first_norm = np.linalg.norm(first_embedding)
    second_norm = np.linalg.norm(second_embedding)

    if first_norm == 0 or second_norm == 0:
        return 0.0

    return float(np.dot(first_embedding, second_embedding) / (first_norm * second_norm))
