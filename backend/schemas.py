
from typing import Literal
from pydantic import BaseModel, Field, EmailStr, field_validator


class Register(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Literal["candidate", "recruiter"] = "candidate"

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Name cannot be empty")

        return value

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value):
        return value.strip().lower()

    @field_validator("password")
    @classmethod
    def validate_password(cls, value):
        if not any(c.isupper() for c in value):
            raise ValueError("Password must contain an uppercase letter")

        if not any(c.islower() for c in value):
            raise ValueError("Password must contain a lowercase letter")

        if not any(c.isdigit() for c in value):
            raise ValueError("Password must contain a number")

        if not any(not c.isalnum() and not c.isspace() for c in value):
            raise ValueError("Password must contain a special character")

        return value


class Login(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value):
        return value.strip().lower()


class Job(BaseModel):
    title: str = Field(min_length=1)
    company: str = Field(min_length=1)
    location: str
    description: str
    skills: str

    @field_validator("title", "company")
    @classmethod
    def require_label(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("A nonblank value is required")
        return value


class Skills(BaseModel):
    skills: str = Field(max_length=4000)


class Status(BaseModel):
    status: str
    interview: str = ""
