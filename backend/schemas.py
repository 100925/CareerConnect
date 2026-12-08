
from pydantic import BaseModel, Field


class Register(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=3, max_length=200)
    password: str = Field(min_length=8, max_length=128)
    role: str = "candidate"


class Login(BaseModel):
    email: str
    password: str


class Job(BaseModel):
    title: str = Field(min_length=1)
    company: str = Field(min_length=1)
    location: str
    description: str
    skills: str


class Skills(BaseModel):
    skills: str = Field(max_length=4000)


class Status(BaseModel):
    status: str
    interview: str = ""
